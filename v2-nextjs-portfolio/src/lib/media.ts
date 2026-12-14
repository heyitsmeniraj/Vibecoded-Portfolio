const VIDEO_EXTENSIONS = /\.(mp4|webm|mov|m4v|ogg)$/i;

export function isVideoSrc(src: string): boolean {
  if (!src) return false;
  const cleanPath = src.split(/[?#]/)[0].trim();
  return VIDEO_EXTENSIONS.test(cleanPath);
}
