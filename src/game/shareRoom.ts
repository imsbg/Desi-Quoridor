/**
 * Utilities for generating and sharing Desi Quoridor online room invite links.
 */

export function buildRoomInviteUrl(roomCode: string, origin?: string, pathname?: string): string {
  const baseOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const basePath =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/en');
  const trimmed = basePath.replace(/\/+$/, '') || '/';
  const normalizedPath =
    trimmed === '/' ? '/en' : trimmed.toLowerCase() === '/desi-quoridor' ? `${trimmed}/en` : trimmed;
  return `${baseOrigin}${normalizedPath}?room=${encodeURIComponent(roomCode)}`;
}

export function buildShareText(
  template: string,
  roomCode: string,
  boardName: string
): string {
  return template.replace('{code}', roomCode).replace('{board}', boardName);
}

export function buildWhatsAppShareUrl(message: string, inviteUrl: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${message} ${inviteUrl}`)}`;
}

export async function shareOrCopyRoomInvite(params: {
  title: string;
  text: string;
  url: string;
}): Promise<'shared' | 'copied'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
        url: params.url,
      });
      return 'shared';
    } catch {
      // Fall through to clipboard copy if user dismissed share sheet or iframe blocks Web Share
    }
  }

  try {
    await navigator.clipboard?.writeText(`${params.text} ${params.url}`);
  } catch {
    // ignore clipboard restrictions
  }
  return 'copied';
}
