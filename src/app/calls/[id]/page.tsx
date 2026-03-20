import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CallDetailView } from '@/components/calls/call-detail-view'
import { getCallWithAnalysis } from '@/lib/data/call-detail'

type PageProps = {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const data = await getCallWithAnalysis(id)
  if (!data) {
    return { title: 'Call not found · CallIQ' }
  }
  return {
    title: `${data.call.file_name} · CallIQ`,
    description: 'Call details and AI analysis',
  }
}

export default async function CallDetailPage({ params }: PageProps) {
  const { id } = await params
  const data = await getCallWithAnalysis(id)

  if (!data) {
    notFound()
  }

  return (
    <div className="min-h-full flex-1 bg-[#0A0A0A] font-sans text-zinc-100">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(59,130,246,0.12),transparent)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <CallDetailView call={data.call} analysis={data.analysis} />
      </div>
    </div>
  )
}
