'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useDropzone, type FileRejection } from 'react-dropzone'
import { toast } from 'sonner'
import { UploadWorkflowBanner } from '@/components/upload/upload-workflow-banner'
import { ArrowLeft, FileAudio, Loader2, Sparkles, Upload } from 'lucide-react'

const MAX_BYTES = 25 * 1024 * 1024

const ACCEPT = {
  'audio/mpeg': ['.mp3'],
  'audio/mp4': ['.m4a'],
  'audio/x-m4a': ['.m4a'],
  'audio/wav': ['.wav'],
  'video/mp4': ['.mp4'],
} as const

type Phase = 'idle' | 'uploading' | 'transcribing' | 'analyzing'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

function statusLabel(phase: Phase): string {
  switch (phase) {
    case 'uploading':
      return 'Uploading...'
    case 'transcribing':
      return 'Transcribing...'
    case 'analyzing':
      return 'Analyzing...'
    default:
      return ''
  }
}

function uploadWithProgress(
  file: File,
  onProgress: (pct: number) => void,
  onUploadBytesSent?: () => void,
): Promise<{ id: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/transcribe')
    xhr.responseType = 'json'

    xhr.upload.addEventListener('load', () => {
      onUploadBytesSent?.()
    })

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const body = xhr.response as {
          call_id?: string
          error?: string
        }
        if (body?.call_id) {
          resolve({ id: body.call_id })
          return
        }
        reject(new Error(body?.error ?? 'Invalid response'))
        return
      }
      try {
        const body = xhr.response as { error?: string }
        reject(new Error(body?.error ?? `Request failed (${xhr.status})`))
      } catch {
        reject(new Error(`Request failed (${xhr.status})`))
      }
    }

    xhr.onerror = () => reject(new Error('Network error'))
    xhr.onabort = () => reject(new Error('Aborted'))

    const fd = new FormData()
    fd.append('file', file)
    xhr.send(fd)
  })
}

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isWorking, setIsWorking] = useState(false)
  const transcribingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  )

  const clearTranscribingTimer = () => {
    if (transcribingTimerRef.current) {
      clearTimeout(transcribingTimerRef.current)
      transcribingTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => clearTranscribingTimer()
  }, [])

  useEffect(() => {
    if (phase !== 'transcribing') {
      clearTranscribingTimer()
      return
    }
    transcribingTimerRef.current = setTimeout(() => {
      setPhase('analyzing')
    }, 5000)
    return () => clearTranscribingTimer()
  }, [phase])

  const runUpload = useCallback(
    async (f: File) => {
      setIsWorking(true)
      setPhase('uploading')
      setUploadProgress(0)
      try {
        const { id } = await uploadWithProgress(
          f,
          (pct) => {
            setUploadProgress(pct)
          },
          () => {
            setPhase('transcribing')
            setUploadProgress(100)
          },
        )
        toast.success('Call processed successfully')
        router.push(`/calls/${id}`)
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Something went wrong'
        toast.error(message)
        setPhase('idle')
        setUploadProgress(0)
      } finally {
        setIsWorking(false)
      }
    },
    [router],
  )

  const onDrop = useCallback(
    (accepted: File[]) => {
      const f = accepted[0]
      if (!f) return
      setFile(f)
      void runUpload(f)
    },
    [runUpload],
  )

  const onDropRejected = useCallback((fileRejections: FileRejection[]) => {
    const first = fileRejections[0]
    if (!first) return
    const code = first.errors[0]?.code
    if (code === 'file-too-large') {
      toast.error('File is too large (max 25MB)')
    } else if (code === 'file-invalid-type') {
      toast.error('Use .mp3, .mp4, .wav, or .m4a only')
    } else {
      toast.error('Could not accept this file')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept: ACCEPT,
    maxSize: MAX_BYTES,
    maxFiles: 1,
    disabled: isWorking,
    multiple: false,
  })

  const showBar = phase === 'uploading' || phase === 'transcribing' || phase === 'analyzing'
  const barIndeterminate =
    phase === 'transcribing' || phase === 'analyzing'

  return (
    <div className="relative min-h-full flex-1 overflow-hidden bg-gradient-to-br from-violet-50 via-white to-cyan-50 dark:from-zinc-950 dark:via-zinc-950 dark:to-violet-950/40">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.18),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.12),transparent)]"
        aria-hidden
      />

      <div className="relative mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 py-10 sm:px-6 lg:max-w-4xl lg:py-16">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-400"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back
        </Link>

        <UploadWorkflowBanner />

        <div className="mb-2 flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-violet-600/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
            <Sparkles className="size-5" aria-hidden />
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Upload a call
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Drag in audio — we transcribe and analyze it for you.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-zinc-200/80 bg-white/80 p-1 shadow-xl shadow-violet-500/5 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80">
          <div
            {...getRootProps()}
            className={[
              'group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 transition',
              isDragActive
                ? 'border-violet-500 bg-violet-50/80 dark:border-violet-400 dark:bg-violet-950/40'
                : 'border-zinc-300 hover:border-violet-400 hover:bg-violet-50/30 dark:border-zinc-600 dark:hover:border-violet-500 dark:hover:bg-violet-950/20',
              isWorking ? 'pointer-events-none opacity-60' : '',
            ].join(' ')}
          >
            <input {...getInputProps()} />
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25">
              {isWorking ? (
                <Loader2 className="size-7 animate-spin" aria-hidden />
              ) : (
                <Upload className="size-7" aria-hidden />
              )}
            </div>
            <p className="text-center text-base font-medium text-zinc-800 dark:text-zinc-100">
              {isDragActive
                ? 'Drop your file here'
                : 'Drag & drop or click to browse'}
            </p>
            <p className="mt-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
              MP3, MP4, WAV, or M4A · max {formatBytes(MAX_BYTES)}
            </p>
          </div>

          {file && (
            <div className="border-t border-zinc-100 p-5 dark:border-zinc-800">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                  <FileAudio className="size-5 text-violet-600 dark:text-violet-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {file.name}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {formatBytes(file.size)}
                  </p>
                </div>
              </div>

              {showBar && (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      {(phase === 'uploading' || phase === 'transcribing' || phase === 'analyzing') && (
                        <Loader2 className="size-3.5 animate-spin text-violet-600" />
                      )}
                      {statusLabel(phase)}
                    </span>
                    {!barIndeterminate && (
                      <span className="tabular-nums text-zinc-500">
                        {uploadProgress}%
                      </span>
                    )}
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className={[
                        'h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300 ease-out',
                        barIndeterminate
                          ? 'animate-pulse'
                          : '',
                      ].join(' ')}
                      style={
                        barIndeterminate
                          ? { width: '100%', opacity: 0.85 }
                          : { width: `${uploadProgress}%` }
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
          Audio is sent securely to be transcribed and analyzed. By uploading, you
          confirm you have the right to process this recording.
        </p>
      </div>
    </div>
  )
}
