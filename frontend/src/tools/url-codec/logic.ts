export type UrlMode = 'component' | 'full';
export type CodecResult = { ok: true; output: string } | { ok: false; message: string };

export function encodeUrl(text: string, mode: UrlMode = 'component'): CodecResult {
  try {
    return { ok: true, output: mode === 'component' ? encodeURIComponent(text) : encodeURI(text) };
  } catch {
    return { ok: false, message: 'The text contains an invalid character (for example a lone surrogate) and cannot be encoded.' };
  }
}

export function decodeUrl(text: string, mode: UrlMode = 'component', plusAsSpace = false): CodecResult {
  try {
    const prepared = plusAsSpace ? text.replace(/\+/g, ' ') : text;
    return { ok: true, output: mode === 'component' ? decodeURIComponent(prepared) : decodeURI(prepared) };
  } catch {
    return { ok: false, message: 'The text contains an invalid % sequence and cannot be decoded.' };
  }
}
