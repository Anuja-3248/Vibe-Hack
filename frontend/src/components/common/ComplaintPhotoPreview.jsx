import { ImageOff, Maximize2, RefreshCw, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createSignedComplaintPhotoUrl } from '../../services/complaintService'
import { LoadingSpinner } from './LoadingSpinner'

/**
 * Displays an authorized complaint photo from private Supabase Storage
 * using a short-lived signed URL, with expired-link refresh, error fallback, and lightbox zoom.
 */
export function ComplaintPhotoPreview({ photoPath, alt = 'Complaint attachment' }) {
  const [photoState, setPhotoState] = useState({
    resolvedPath: null,
    signedUrl: '',
    error: '',
  })
  const [imageBroken, setImageBroken] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    if (!photoPath) return undefined
    let cancelled = false

    createSignedComplaintPhotoUrl(photoPath, 300)
      .then((signedUrl) => {
        if (!cancelled) {
          setPhotoState({ resolvedPath: photoPath, signedUrl, error: '' })
          setImageBroken(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPhotoState({
            resolvedPath: photoPath,
            signedUrl: '',
            error:
              err?.message ||
              'Complaint photograph is unavailable or you do not have permission to view it.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [photoPath])

  const handleRefreshUrl = useCallback(async () => {
    if (!photoPath) return
    setPhotoState({ resolvedPath: null, signedUrl: '', error: '' })
    setImageBroken(false)
    try {
      const signedUrl = await createSignedComplaintPhotoUrl(photoPath, 300)
      setPhotoState({ resolvedPath: photoPath, signedUrl, error: '' })
    } catch (err) {
      setPhotoState({
        resolvedPath: photoPath,
        signedUrl: '',
        error:
          err?.message ||
          'Complaint photograph is unavailable or you do not have permission to view it.',
      })
    }
  }, [photoPath])

  useEffect(() => {
    if (!lightboxOpen) return undefined
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false)
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [lightboxOpen])

  if (!photoPath) return null

  const loading = photoState.resolvedPath !== photoPath
  const signedUrl =
    photoState.resolvedPath === photoPath ? photoState.signedUrl : ''
  const loadError =
    photoState.resolvedPath === photoPath ? photoState.error : ''

  if (loading) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
        <LoadingSpinner label="Loading authorized photograph..." size="sm" />
      </div>
    )
  }

  if (loadError || imageBroken || !signedUrl) {
    return (
      <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-7 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-2xs">
          <ImageOff className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#0F172A]">
            {imageBroken
              ? 'Photo preview link expired or could not be loaded'
              : 'Photograph unavailable'}
          </p>
          <p className="text-[11px] text-slate-500">
            {loadError || 'Refresh to request a new secure short-lived image URL.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefreshUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0D9488] hover:text-[#0D9488]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh Photo
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="group relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
        <img
          src={signedUrl}
          alt={alt}
          onError={() => setImageBroken(true)}
          className="h-52 w-full cursor-pointer object-cover transition-transform duration-200 group-hover:scale-[1.01]"
          onClick={() => setLightboxOpen(true)}
        />
        <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-white px-3.5 py-2">
          <span className="text-[11px] font-medium text-slate-500">
            Private storage · Temporary signed preview
          </span>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Preview Full Size
          </button>
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-[#0F172A]/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0F172A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo preview"
              className="absolute top-3 right-3 z-10 rounded-lg bg-[#0F172A]/80 p-2 text-white hover:bg-[#1E293B]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={signedUrl}
              alt={alt}
              onError={() => {
                setLightboxOpen(false)
                setImageBroken(true)
              }}
              className="max-h-[85vh] w-auto max-w-full object-contain"
            />
          </div>
        </div>
      )}
    </>
  )
}
