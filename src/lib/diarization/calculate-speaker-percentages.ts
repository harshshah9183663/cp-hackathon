/**
 * Pure math from diarized utterances (start/end in milliseconds).
 * Convention: speaker "A" = Agent, "B" = Customer (AssemblyAI default labels).
 * Other speakers are counted as Customer unless only one speaker exists (then 100% Agent).
 */

export type DiarizedUtterance = {
  start: number
  end: number
  speaker: string
}

export type SpeakerRatioResult = {
  /** Sum of utterance durations used for percentages (seconds) */
  totalDurationSeconds: number
  agentTimeSeconds: number
  customerTimeSeconds: number
  agentPercent: number
  customerPercent: number
}

/** Result of {@link calculateSpeakerTime} — durations in milliseconds (matches API utterances). */
export type SpeakerTimeResult = {
  agentTime: number
  customerTime: number
  totalTime: number
  agentPercent: number
  customerPercent: number
}

function utteranceDurationMs(u: DiarizedUtterance): number {
  return Math.max(0, u.end - u.start)
}

function normalizeSpeakerId(raw: string): string {
  const s = raw.trim()
  if (!s) return '?'
  const letter = s.match(/([A-Za-z])$/)?.[1]?.toUpperCase()
  if (letter) return letter
  if (/^\d+$/.test(s)) {
    const n = parseInt(s, 10)
    if (n >= 0 && n < 26) return String.fromCharCode(65 + n)
  }
  return s
}

/**
 * Aggregate speaking time from diarized utterances (start/end in ms).
 * Speaker **A** = Agent, **B** = Customer (AssemblyAI labels).
 * Single-speaker calls: 100% Agent.
 */
export function calculateSpeakerTime(
  utterances: DiarizedUtterance[],
): SpeakerTimeResult {
  if (!utterances.length) {
    return {
      agentTime: 0,
      customerTime: 0,
      totalTime: 0,
      agentPercent: 0,
      customerPercent: 0,
    }
  }

  const normalized = utterances.map((u) => ({
    ...u,
    speaker: normalizeSpeakerId(u.speaker),
  }))

  const labels = [...new Set(normalized.map((u) => u.speaker))].sort()

  let agentMs = 0
  let customerMs = 0

  if (labels.length === 1) {
    for (const u of normalized) {
      agentMs += utteranceDurationMs(u)
    }
  } else {
    for (const u of normalized) {
      const ms = utteranceDurationMs(u)
      if (u.speaker === 'A') {
        agentMs += ms
      } else {
        customerMs += ms
      }
    }
  }

  const totalMs = agentMs + customerMs

  if (totalMs <= 0) {
    return {
      agentTime: 0,
      customerTime: 0,
      totalTime: 0,
      agentPercent: 0,
      customerPercent: 0,
    }
  }

  const agentPercent = Math.round((agentMs / totalMs) * 1000) / 10
  const customerPercent = Math.round((customerMs / totalMs) * 1000) / 10

  return {
    agentTime: agentMs,
    customerTime: customerMs,
    totalTime: totalMs,
    agentPercent,
    customerPercent,
  }
}

/**
 * Same as {@link calculateSpeakerTime} but exposes durations in whole seconds for DB columns.
 */
export function calculateSpeakerPercentages(
  utterances: DiarizedUtterance[],
): SpeakerRatioResult {
  const t = calculateSpeakerTime(utterances)
  const totalMs = t.totalTime
  const agentMs = t.agentTime
  const customerMs = t.customerTime

  return {
    totalDurationSeconds: Math.round(totalMs / 1000),
    agentTimeSeconds: Math.round(agentMs / 1000),
    customerTimeSeconds: Math.round(customerMs / 1000),
    agentPercent: t.agentPercent,
    customerPercent: t.customerPercent,
  }
}
