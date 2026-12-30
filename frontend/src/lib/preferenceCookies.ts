const ONE_YEAR = 60 * 60 * 24 * 365;

export function readPreferenceCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  let cookieString: string;
  try {
    cookieString = document.cookie;
  } catch {
    return null;
  }
  const entry = cookieString.split(';').map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(prefix));
  if (!entry) return null;
  try {
    return decodeURIComponent(entry.slice(prefix.length));
  } catch {
    return null;
  }
}

export function writePreferenceCookie(name: string, value: string): boolean {
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax${secure}`;
    return readPreferenceCookie(name) === value;
  } catch {
    return false;
  }
}

export function removePreferenceCookie(name: string): boolean {
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    return readPreferenceCookie(name) === null;
  } catch {
    return false;
  }
}
