import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { HttpError } from '../middleware/errors.js';
import type { MessageStore } from '../lib/messageStore.js';

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'Name is too long.'),
  email: z.string().trim().email('Enter a valid email address.').max(200),
  message: z.string().trim().min(10, 'Write at least 10 characters.').max(2000, 'Message is too long.'),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(200).optional().default(''),
});

export function contactRouter(store: MessageStore | null, opts: { limit?: number } = {}): Router {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: opts.limit ?? 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: { code: 'rate_limited', message: 'Too many messages. Please try again later.' } },
  });

  router.post('/contact', limiter, async (req, res, next) => {
    try {
      const body = contactSchema.parse(req.body);
      if (body.website !== '') {
        // A bot filled the honeypot. Pretend it worked so it does not retry.
        res.status(201).json({ ok: true });
        return;
      }
      if (!store) throw new HttpError(503, 'contact_not_configured', 'The contact form is not available right now.');
      await store.save({ name: body.name, email: body.email, message: body.message });
      res.status(201).json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
  return router;
}
