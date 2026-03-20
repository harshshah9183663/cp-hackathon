import type { SupabaseClient } from '@supabase/supabase-js'

const BUCKET = 'audio-files'

export function safeStorageFileName(fileName: string): string {
  const base = fileName.split(/[/\\]/).pop() || 'recording'
  return base.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 120)
}

/**
 * Upload raw audio bytes to Supabase Storage and return the public URL.
 */
export async function uploadCallAudioToStorage(
  supabase: SupabaseClient,
  callId: string,
  buffer: Buffer,
  fileName: string,
  contentType: string,
): Promise<{ publicUrl: string } | null> {
  const path = `${callId}/${safeStorageFileName(fileName)}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, {
      contentType: contentType || 'application/octet-stream',
      upsert: true,
    })

  if (uploadError) {
    console.error('Storage upload failed:', uploadError)
    return null
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  if (!data?.publicUrl) {
    return null
  }

  return { publicUrl: data.publicUrl }
}

/** Extract object path within bucket from Supabase public object URL */
export function audioFilesPathFromPublicUrl(url: string): string | null {
  try {
    const u = new URL(url)
    const m = u.pathname.match(/\/object\/public\/audio-files\/(.+)/)
    return m ? decodeURIComponent(m[1]) : null
  } catch {
    return null
  }
}
