import { parseBuffer } from 'music-metadata'

function mimeFromFileName(fileName: string): string {
  const ext = fileName.slice(fileName.lastIndexOf('.')).toLowerCase()
  switch (ext) {
    case '.mp3':
      return 'audio/mpeg'
    case '.wav':
      return 'audio/wav'
    case '.m4a':
      return 'audio/mp4'
    case '.mp4':
      return 'video/mp4'
    default:
      return 'application/octet-stream'
  }
}

/**
 * Best-effort duration in whole seconds from audio bytes.
 * `duration: true` scans the full buffer when needed (required for many MP3/MP4/M4A files).
 */
export async function getAudioDurationSeconds(
  buffer: Buffer,
  fileName: string,
): Promise<number | null> {
  try {
    const metadata = await parseBuffer(
      new Uint8Array(buffer),
      {
        path: fileName,
        mimeType: mimeFromFileName(fileName),
        size: buffer.length,
      },
      { duration: true },
    )
    const d = metadata.format.duration
    if (d == null || !Number.isFinite(d) || d < 0) {
      return null
    }
    return Math.max(0, Math.round(d))
  } catch (e) {
    console.warn('Could not parse audio duration:', e)
    return null
  }
}
