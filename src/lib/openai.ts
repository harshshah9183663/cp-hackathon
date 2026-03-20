import OpenAI from 'openai'

function getApiKey(): string {
  const key = process.env.OPENAI_API_KEY
  if (!key) {
    throw new Error('Missing OPENAI_API_KEY')
  }
  return key
}

export const openai = new OpenAI({
  apiKey: getApiKey(),
})
