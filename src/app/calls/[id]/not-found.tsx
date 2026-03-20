import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function CallNotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-[#0A0A0A] px-4 py-20 text-center">
      <h1 className="bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] bg-clip-text text-2xl font-bold text-transparent">
        Call not found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-zinc-500">
        This call may have been removed or the link is invalid.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to Dashboard
      </Link>
    </div>
  )
}
