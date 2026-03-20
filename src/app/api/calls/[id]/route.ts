import { NextResponse, type NextRequest } from 'next/server'
import { audioFilesPathFromPublicUrl } from '@/lib/storage-audio'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params

    const supabase = createServiceRoleSupabaseClient()

    const { data: existing } = await supabase
      .from('calls')
      .select('id, audio_url')
      .eq('id', id)
      .maybeSingle()

    if (!existing) {
      return NextResponse.json({ error: 'Call not found' }, { status: 404 })
    }

    const storagePath = existing.audio_url
      ? audioFilesPathFromPublicUrl(existing.audio_url)
      : null
    if (storagePath) {
      const { error: storageErr } = await supabase.storage
        .from('audio-files')
        .remove([storagePath])
      if (storageErr) {
        console.warn('Storage delete:', storageErr)
      }
    }

    const { error: analysisErr } = await supabase
      .from('call_analysis')
      .delete()
      .eq('call_id', id)

    if (analysisErr) {
      console.error(analysisErr)
      return NextResponse.json(
        { error: 'Could not delete analysis records' },
        { status: 500 },
      )
    }

    const { error: callErr } = await supabase.from('calls').delete().eq('id', id)

    if (callErr) {
      console.error(callErr)
      return NextResponse.json(
        { error: 'Could not delete call' },
        { status: 500 },
      )
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error(e)
    const message = e instanceof Error ? e.message : 'Delete failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
