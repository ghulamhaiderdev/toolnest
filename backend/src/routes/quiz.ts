import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { HttpError } from '../middleware/errors.js';

const requestSchema = z.object({
  topic: z.string().trim().min(2).max(120),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  questionCount: z.union([z.literal(5), z.literal(10)]),
  language: z.enum(['English', 'Urdu']),
});
const questionSchema = z.object({
  question: z.string().trim().min(8).max(400),
  options: z.array(z.string().trim().min(1).max(160)).length(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(8).max(500),
});

function extractModelText(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const steps = (payload as { steps?: unknown }).steps;
  if (!Array.isArray(steps)) return '';
  return steps.flatMap((step) => {
    if (!step || typeof step !== 'object') return [];
    const item = step as { type?: unknown; content?: unknown };
    if (item.type !== 'model_output' || !Array.isArray(item.content)) return [];
    return item.content.flatMap((part) => part && typeof part === 'object' && (part as { type?: unknown }).type === 'text' && typeof (part as { text?: unknown }).text === 'string' ? [(part as { text: string }).text] : []);
  }).join('\n').trim();
}

export function quizRouter(apiKey?: string): Router {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { code: 'quiz_rate_limited', message: 'Quiz generation is limited to 5 requests per hour from this network. Try the sample quiz or come back later.' } },
  });

  router.get('/quiz/availability', (_req, res) => res.json({ geminiEnabled: Boolean(apiKey) }));

  router.post('/quiz/generate', limiter, async (req, res, next) => {
    try {
      if (!apiKey) throw new HttpError(503, 'gemini_not_configured', 'Gemini quiz generation is not configured on this server. You can still play the sample quiz.');
      const { topic, difficulty, questionCount, language } = requestSchema.parse(req.body);
      const response = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          model: 'gemini-3.1-flash-lite',
          input: `Create exactly ${questionCount} multiple-choice quiz questions about: ${topic}\nDifficulty: ${difficulty}\nLanguage: ${language}\nEach question must have exactly four distinct options and one unambiguous correct answer. Keep the quiz suitable for a general audience. Do not include dangerous instructions or personalized advice. Ensure the answerIndex is zero-based and matches the correct option. Explanations should be brief and factual.`,
          system_instruction: 'You create clear, accurate educational quizzes. Return only the requested structured data. Avoid trick questions and ambiguous wording.',
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                questions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: { type: 'string' },
                      options: { type: 'array', items: { type: 'string' } },
                      answerIndex: { type: 'integer' },
                      explanation: { type: 'string' },
                    },
                    required: ['question', 'options', 'answerIndex', 'explanation'],
                  },
                },
              },
              required: ['questions'],
            },
          },
          generation_config: { max_output_tokens: questionCount === 10 ? 2400 : 1400 },
          store: false,
        }),
        signal: AbortSignal.timeout(35_000),
      });
      if (!response.ok) {
        if (response.status === 429) throw new HttpError(429, 'gemini_rate_limited', 'Gemini is busy or its project rate limit was reached. Please try later.');
        if (response.status === 401 || response.status === 403) throw new HttpError(502, 'gemini_auth_error', 'Gemini rejected the server API key. Check the backend configuration.');
        throw new HttpError(502, 'gemini_unavailable', 'Gemini could not generate the quiz right now. Please try again later.');
      }
      const upstream: unknown = await response.json();
      const outputText = extractModelText(upstream);
      if (!outputText) throw new HttpError(502, 'gemini_empty_response', 'Gemini returned no quiz. Please try a different topic.');
      let decoded: unknown;
      try { decoded = JSON.parse(outputText); }
      catch { throw new HttpError(502, 'gemini_invalid_response', 'Gemini returned a quiz in an unexpected format. Please try again.'); }
      const result = z.object({ questions: z.array(questionSchema).length(questionCount) }).safeParse(decoded);
      if (!result.success) throw new HttpError(502, 'gemini_invalid_quiz', 'Gemini did not return the expected number of valid questions. Please try again.');
      res.json({ questions: result.data.questions });
    } catch (err) {
      if (err instanceof Error && err.name === 'TimeoutError') return next(new HttpError(504, 'gemini_timeout', 'Quiz generation took too long. Please try again.'));
      next(err);
    }
  });
  return router;
}
