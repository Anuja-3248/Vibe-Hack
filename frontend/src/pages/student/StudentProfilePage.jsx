import { GraduationCap, Mail, Phone, ShieldCheck, User } from 'lucide-react'
import { useState } from 'react'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { FormInput } from '../../components/common/FormInput'
import {
  formatAuthError,
  getInitials,
  useAuth,
} from '../../context/authContextObject'
import { SAMPLE_STUDENT_PROFILE } from '../../data/studentSampleData'
import { DashboardLayout } from '../../layouts/DashboardLayout'

/**
 * Student Profile page connected to Supabase public.profiles for permitted self-updates.
 */
export function StudentProfilePage() {
  const { profile, user, updateOwnProfile } = useAuth()
  const [fullNameDraft, setFullNameDraft] = useState(null)
  const [departmentDraft, setDepartmentDraft] = useState(null)
  const [phone, setPhone] = useState(SAMPLE_STUDENT_PROFILE.phone)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const fullName = fullNameDraft ?? profile?.full_name ?? SAMPLE_STUDENT_PROFILE.fullName
  const department =
    departmentDraft ?? profile?.department ?? SAMPLE_STUDENT_PROFILE.department

  const displayEmail = profile?.email || user?.email || SAMPLE_STUDENT_PROFILE.email
  const displayInitials = getInitials(fullName, displayEmail)
  const displayId = profile?.id ? `${profile.id.slice(0, 8)}…` : SAMPLE_STUDENT_PROFILE.id

  const validate = () => {
    const errors = {}
    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.'
    }
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setSaveSuccess('')

    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError('Please correct the highlighted fields before saving.')
      return
    }

    setIsSaving(true)
    try {
      await updateOwnProfile({ fullName, department })
      setFullNameDraft(null)
      setDepartmentDraft(null)
      setSaveSuccess('Your profile details have been updated.')
    } catch (error) {
      setFormError(formatAuthError(error, 'Could not update your profile.'))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Student Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review your registered campus identity and manage permitted contact
            details.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Identity Summary Card */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] lg:col-span-4">
            <div className="flex flex-col items-center text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0F172A] text-2xl font-bold text-white ring-4 ring-teal-50">
                {displayInitials}
              </span>
              <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
                {fullName || 'Campus Student'}
              </h2>
              <p className="text-xs text-slate-500">{displayEmail}</p>

              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0D9488] capitalize">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {profile?.role || 'student'} Account
              </span>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Account ID</span>
                <span className="font-semibold text-[#0F172A]">
                  {displayId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Academic Year</span>
                <span className="font-semibold text-[#0F172A]">
                  {SAMPLE_STUDENT_PROFILE.year}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Department</span>
                <span className="truncate font-semibold text-[#0F172A]">
                  {department || 'Not set'}
                </span>
              </div>
            </div>
          </div>

          {/* Editable Details Form */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] sm:p-8 lg:col-span-8">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {formError && <AlertBanner variant="error" message={formError} />}
              {saveSuccess && (
                <AlertBanner
                  variant="success"
                  title="Profile saved"
                  message={saveSuccess}
                />
              )}

              <FormInput
                id="profile-full-name"
                label="Full Name"
                icon={User}
                value={fullName}
                onChange={(e) => {
                  setFullNameDraft(e.target.value)
                  if (fieldErrors.fullName) {
                    setFieldErrors((prev) => ({ ...prev, fullName: '' }))
                  }
                }}
                required
                error={fieldErrors.fullName}
                disabled={isSaving}
              />

              <FormInput
                id="profile-email"
                label="Campus Email"
                type="email"
                icon={Mail}
                value={displayEmail}
                onChange={() => {}}
                disabled
                helperText="Registered email and role are managed through campus authentication."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormInput
                  id="profile-department"
                  label="Department"
                  icon={GraduationCap}
                  value={department}
                  onChange={(e) => {
                    setDepartmentDraft(e.target.value)
                    if (fieldErrors.department) {
                      setFieldErrors((prev) => ({ ...prev, department: '' }))
                    }
                  }}
                  error={fieldErrors.department}
                  disabled={isSaving}
                />

                <FormInput
                  id="profile-phone"
                  label="Phone Number"
                  type="tel"
                  icon={Phone}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
                <Button type="submit" loading={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
