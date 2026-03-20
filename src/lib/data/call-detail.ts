import type { Call, CallAnalysis } from '@/types'
import { createServiceRoleSupabaseClient } from '@/lib/supabase'

export type CallWithAnalysis = {
  call: Call
  analysis: CallAnalysis | null
}

export async function getCallWithAnalysis(
  id: string,
): Promise<CallWithAnalysis | null> {
  try {
    const supabase = createServiceRoleSupabaseClient()

    const { data: call, error: callError } = await supabase
      .from('calls')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (callError || !call) {
      return null
    }

    const { data: analysisRows, error: analysisError } = await supabase
      .from('call_analysis')
      .select('*')
      .eq('call_id', id)
      .order('created_at', { ascending: false })
      .limit(1)

    if (analysisError) {
      console.error(analysisError)
    }

    const analysis = (analysisRows?.[0] as CallAnalysis | undefined) ?? null

    return {
      call: call as Call,
      analysis,
    }
  } catch (e) {
    console.error(e)
    return null
  }
}
