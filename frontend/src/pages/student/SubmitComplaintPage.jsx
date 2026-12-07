import { ArrowLeft, ImagePlus, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { FormInput } from '../../components/common/FormInput'
import { useAuth } from '../../context/authContextObject'
import {
  CAMPUS_BUILDINGS,
  COMPLAINT_CATEGORIES,
} from '../../data/studentSampleData'
import { DashboardLayout } from '../../layouts/DashboardLayout'
import { createStudentIssue, formatDbError } from '../../services/complaintService'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_BYTES = 5 * 1024 * 1024

/**
 * Student Submit Complaint interface connected to Supabase `public.issues`.
 */
export function SubmitComplaintPage() {
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [building, setBuilding] = useState('')
  const [roomNumber, setRoomNumber] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submittedIssue, setSubmittedIssue] = useState(null)
  const [hadSkippedPhoto, setHadSkippedPhoto] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fileInputRef = useRef(null)
  const inFlightRef = useRef(false)

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl)
      }
    }
  }, [photoPreviewUrl])

  const clearError = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }))
    }
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        photo: 'Please select a JPG, PNG, or WEBP image.',
      }))
      return
    }

    if (file.size > MAX_FILE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        photo: 'Image size must be 5 MB or smaller.',
      }))
      return
    }

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl)
    }

    setPhotoFile(file)
    setPhotoPreviewUrl(URL.createObjectURL(file))
    clearError('photo')
  }

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl)
    }
    setPhotoFile(null)
    setPhotoPreviewUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    clearError('photo')
  }

  const validate = () => {
    const errors = {}
    if (!title.trim()) {
      errors.title = 'Complaint title is required.'
    } else if (title.trim().length < 5) {
      errors.title = 'Title must be at least 5 characters.'
    }

    if (!description.trim()) {
      errors.description = 'Detailed description is required.'
    } else if (description.trim().length < 15) {
      errors.description = 'Please provide at least 15 characters describing the issue.'
    }

    if (!category) {
      errors.category = 'Please select a complaint category.'
    }

    if (!building) {
      errors.building = 'Please select the campus building.'
    }

    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (inFlightRef.current || isSubmitting) return

    setFormError('')
    setSubmittedIssue(null)
    setHadSkippedPhoto(false)

    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError('Please fix the highlighted fields before submitting.')
      return
    }

    inFlightRef.current = true
    setIsSubmitting(true)
    const attachedPhoto = Boolean(photoFile)

    try {
      const created = await createStudentIssue({
        studentId: user?.id,
        title,
        description,
        category,
        building,
        room: roomNumber,
      })

      setSubmittedIssue(created)
      setHadSkippedPhoto(attachedPhoto)
      setTitle('')
      setDescription('')
      setCategory('')
      setBuilding('')
      setRoomNumber('')
      handleRemovePhoto()
    } catch (error) {
      setFormError(
        formatDbError(error, 'Failed to submit complaint. Please try again.'),
      )
    } finally {
      inFlightRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/student/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Dashboard
            </Link>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A]">
              Submit a Campus Complaint
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Provide accurate location and issue details so maintenance teams can
              respond quickly.
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Complaint Form */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] sm:p-8 lg:col-span-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {formError && <AlertBanner variant="error" message={formError} />}
              {submittedIssue && (
                <div className="space-y-2">
                  <AlertBanner
                    variant="success"
                    title={`Complaint ${submittedIssue.displayId} submitted`}
                    message={`Your issue "${submittedIssue.title}" has been saved with status "${submittedIssue.status}".${
                      hadSkippedPhoto
                        ? ' Note: photo storage upload will be enabled in the next phase.'
                        : ''
                    }`}
                  />
                  <div className="flex flex-wrap gap-3 pl-1">
                    <Link
                      to={`/student/complaints?id=${submittedIssue.id}`}
                      className="text-xs font-semibold text-[#0D9488] hover:underline"
                    >
                      View Complaint Details →
                    </Link>
                    <Link
                      to="/student/complaints"
                      className="text-xs font-semibold text-slate-600 hover:underline"
                    >
                      Go to My Complaints
                    </Link>
                  </div>
                </div>
              )}

              <FormInput
                id="complaint-title"
                label="Complaint Title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  clearError('title')
                }}
                placeholder="e.g. Ceiling fan not working in C-204"
                required
                error={fieldErrors.title}
                disabled={isSubmitting}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="complaint-description"
                    className="block text-sm font-medium text-[#0F172A]"
                  >
                    Description
                    <span className="ml-1 text-[#DC2626]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <span className="text-xs text-slate-400">
                    {description.trim().length} chars
                  </span>
                </div>
                <textarea
                  id="complaint-description"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value)
                    clearError('description')
                  }}
                  placeholder="Describe what happened, how long it has been an issue, and any safety concerns..."
                  required
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.description)}
                  className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                    fieldErrors.description
                      ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100'
                      : 'border-[#E2E8F0] focus:border-[#0D9488] focus:ring-teal-100'
                  } disabled:bg-slate-50`}
                />
                {fieldErrors.description && (
                  <p className="text-xs font-medium text-[#DC2626]" role="alert">
                    {fieldErrors.description}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="complaint-category"
                    className="block text-sm font-medium text-[#0F172A]"
                  >
                    Category
                    <span className="ml-1 text-[#DC2626]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id="complaint-category"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value)
                      clearError('category')
                    }}
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.category)}
                    className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.category
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100'
                        : 'border-[#E2E8F0] focus:border-[#0D9488] focus:ring-teal-100'
                    } disabled:bg-slate-50`}
                  >
                    <option value="">Select category</option>
                    {COMPLAINT_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.category && (
                    <p className="text-xs font-medium text-[#DC2626]" role="alert">
                      {fieldErrors.category}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="complaint-building"
                    className="block text-sm font-medium text-[#0F172A]"
                  >
                    Building
                    <span className="ml-1 text-[#DC2626]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id="complaint-building"
                    value={building}
                    onChange={(e) => {
                      setBuilding(e.target.value)
                      clearError('building')
                    }}
                    required
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.building)}
                    className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.building
                        ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-100'
                        : 'border-[#E2E8F0] focus:border-[#0D9488] focus:ring-teal-100'
                    } disabled:bg-slate-50`}
                  >
                    <option value="">Select building</option>
                    {CAMPUS_BUILDINGS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.building && (
                    <p className="text-xs font-medium text-[#DC2626]" role="alert">
                      {fieldErrors.building}
                    </p>
                  )}
                </div>
              </div>

              <FormInput
                id="complaint-room"
                label="Room Number (Optional)"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. C-204 or 1st Floor Corridor"
                helperText="Include a room or landmark if applicable."
                disabled={isSubmitting}
              />

              {/* Optional Photo Upload (preview only; Storage integration scheduled next phase) */}
              <div className="space-y-2">
                <label
                  htmlFor="complaint-photo"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Photograph (Optional)
                </label>

                {!photoPreviewUrl ? (
                  <label
                    htmlFor="complaint-photo"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-7 text-center transition-colors hover:border-[#0D9488] hover:bg-teal-50/30"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0D9488] shadow-xs">
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-3 text-sm font-semibold text-[#0F172A]">
                      Click to attach an issue photograph
                    </span>
                    <span className="mt-1 text-xs text-slate-500">
                      JPG, PNG, or WEBP up to 5 MB (photo storage upload activates in the next phase)
                    </span>
                    <input
                      ref={fileInputRef}
                      id="complaint-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      disabled={isSubmitting}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={photoPreviewUrl}
                        alt="Selected complaint attachment preview"
                        className="h-16 w-20 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">
                          {photoFile?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {photoFile ? `${(photoFile.size / 1024).toFixed(1)} KB` : ''} · Preview only (upload coming next phase)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-50 sm:self-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                )}

                {fieldErrors.photo && (
                  <p className="text-xs font-medium text-[#DC2626]" role="alert">
                    {fieldErrors.photo}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:justify-end">
                <Link
                  to="/student/dashboard"
                  className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
                >
                  Cancel
                </Link>
                <Button type="submit" loading={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
                </Button>
              </div>
            </form>
          </div>

          {/* Right Context Panel */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-[#BAE6FD]/80 bg-gradient-to-br from-[#EFF6FF] via-[#F0FDFA] to-[#E0F2FE] p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                <Sparkles className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                AI Triage Assistance
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Your complaint saves directly to CAMPORA&apos;s campus database.
                Once Gemini AI integration is enabled, submissions will also
                generate:
              </p>
              <ul className="mt-3 space-y-2 text-xs font-medium text-[#0F172A]">
                <li className="rounded-lg bg-white/85 px-3 py-2">
                  • Short issue summary for administrators
                </li>
                <li className="rounded-lg bg-white/85 px-3 py-2">
                  • Suggested urgency level (High / Medium / Low)
                </li>
                <li className="rounded-lg bg-white/85 px-3 py-2">
                  • Recommended maintenance department
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Tips for faster resolution
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
                <li>1. Mention exact classroom, lab, or corridor landmarks.</li>
                <li>2. Note if an electrical or water issue poses an immediate hazard.</li>
                <li>3. Provide clear details about when the issue started.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  )
}
