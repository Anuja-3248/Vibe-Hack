import { Building2, Mail, Phone, ShieldCheck, User, Wrench } from 'lucide-react'
import { useState } from 'react'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { FormInput } from '../../components/common/FormInput'
import { getInitials, useAuth } from '../../context/authContextObject'
import { useStaffSample } from '../../context/staffSampleContextObject'

/**
 * Maintenance Staff Profile page showing authenticated staff identity.
 */
export function StaffProfilePage() {
  const { profile, user } = useAuth()
  const { staffProfile } = useStaffSample()
  const [phone, setPhone] = useState(staffProfile.phone)
  const [availability, setAvailability] = useState(staffProfile.availability)
  const [saveNotice, setSaveNotice] = useState('')

  const displayName = profile?.full_name || staffProfile.fullName
  const displayEmail = profile?.email || user?.email || staffProfile.email
  const displayDepartment = profile?.department || staffProfile.department
  const displayInitials = getInitials(displayName, displayEmail)
  const displayId = profile?.id ? `${profile.id.slice(0, 8)}…` : staffProfile.id

  const handleSave = (event) => {
    event.preventDefault()
    setSaveNotice(
      'Profile details validated in UI preview. Updating staff availability and contact details in Supabase will be connected in the backend phase.',
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Staff Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your department assignment, specialization, and contact
          preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0F172A] text-2xl font-bold text-white ring-4 ring-teal-50">
              {displayInitials}
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
              {displayName}
            </h2>
            <p className="text-xs text-slate-500">{displayEmail}</p>

            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0D9488] capitalize">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {profile?.role || staffProfile.role}
            </span>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Staff ID</span>
              <span className="font-semibold text-[#0F172A]">
                {displayId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Department</span>
              <span className="truncate font-semibold text-[#0F172A]">
                {displayDepartment}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Status</span>
              <span className="font-semibold text-[#0D9488]">{availability}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] sm:p-8 lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-5">
            {saveNotice && (
              <AlertBanner
                variant="info"
                title="Profile persistence not yet connected"
                message={saveNotice}
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="staff-profile-name"
                label="Full Name"
                icon={User}
                value={displayName}
                onChange={() => {}}
                disabled
              />
              <FormInput
                id="staff-profile-email"
                label="Campus Email"
                icon={Mail}
                value={displayEmail}
                onChange={() => {}}
                disabled
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="staff-profile-dept"
                label="Department"
                icon={Building2}
                value={displayDepartment}
                onChange={() => {}}
                disabled
              />
              <FormInput
                id="staff-profile-spec"
                label="Specialization"
                icon={Wrench}
                value={staffProfile.specialization}
                onChange={() => {}}
                disabled
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="staff-profile-phone"
                label="Contact Phone"
                type="tel"
                icon={Phone}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="staff-availability"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Duty Availability
                </label>
                <select
                  id="staff-availability"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-teal-100"
                >
                  <option value="Available">Available</option>
                  <option value="On Field Repair">On Field Repair</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
              <Button type="submit">Save Preferences</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
