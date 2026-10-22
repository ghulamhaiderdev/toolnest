export type Base64Result = { ok: true; output: string } | { ok: false; message: string };

function bytesToBinary(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return binary;
}

export function encodeBase64(text: string, urlSafe = false): Base64Result {
  try {
    const bytes = new TextEncoder().encode(text);
    let out = btoa(bytesToBinary(bytes));
    if (urlSafe) out = out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return { ok: true, output: out };
  } catch {
    return { ok: false, message: 'Could not encode this text.' };
  }
}

export function decodeBase64(input: string): Base64Result {
  const compact = input.replace(/\s+/g, '');
  if (compact === '') return { ok: true, output: '' };
  // Accept both the standard and the URL-safe alphabet.
  const normalized = compact.replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
    return { ok: false, message: 'This is not valid Base64. It may only contain letters, numbers, + / (or - _) and = padding.' };
  }
  const unpadded = normalized.replace(/=+$/, '');
  if (unpadded.length % 4 === 1) {
    return { ok: false, message: 'This Base64 text has an invalid length.' };
  }
  const padded = unpadded + '='.repeat((4 - (unpadded.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, output: text };
  } catch {
    return { ok: false, message: 'The decoded bytes are not valid UTF-8 text. They may be binary data such as an image.' };
  }
}
