import { Building2, Mail, ShieldCheck, Sparkles, User } from 'lucide-react'
import { useState } from 'react'
import { AlertBanner } from '../../components/common/AlertBanner'
import { Button } from '../../components/common/Button'
import { FormInput } from '../../components/common/FormInput'
import { useAuth } from '../../context/authContextObject'
import {
  ADMIN_DEPARTMENTS,
  SAMPLE_ADMIN_PROFILE,
} from '../../data/adminSampleData'

/**
 * Admin Settings page (UI preferences & authenticated admin identity display).
 */
export function AdminSettingsPage() {
  const { profile, user } = useAuth()
  const [adminName, setAdminName] = useState(
    () => profile?.full_name || SAMPLE_ADMIN_PROFILE.fullName,
  )
  const [advisoryAiEnabled, setAdvisoryAiEnabled] = useState(true)
  const [requireAdminConfirmation, setRequireAdminConfirmation] =
    useState(true)
  const [saveNotice, setSaveNotice] = useState('')

  const handleSave = (event) => {
    event.preventDefault()
    setSaveNotice(
      'Settings validated in UI preview. Persisting administrator settings to Supabase will be connected in the backend integration phase.',
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Administrator Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review campus department mappings, AI advisory preferences, and
          administrator account details.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-5">
            {saveNotice && (
              <AlertBanner
                variant="info"
                title="Backend settings not yet connected"
                message={saveNotice}
              />
            )}

            <FormInput
              id="admin-settings-name"
              label="Administrator Name"
              icon={User}
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
            />

            <FormInput
              id="admin-settings-email"
              label="Administrator Email"
              icon={Mail}
              value={profile?.email || user?.email || SAMPLE_ADMIN_PROFILE.email}
              onChange={() => {}}
              disabled
              helperText="Admin accounts are provisioned through secure campus auth."
            />

            <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-[#0F172A] uppercase">
                <Sparkles className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                AI Triage Policy
              </p>

              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={advisoryAiEnabled}
                  onChange={(e) => setAdvisoryAiEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0D9488]"
                />
                <span>
                  Show advisory AI category, priority, and department suggestions
                  on submitted complaints.
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={requireAdminConfirmation}
                  onChange={(e) => setRequireAdminConfirmation(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0D9488]"
                />
                <span>
                  Require explicit administrator confirmation before updating
                  priority or assigning maintenance staff.
                </span>
              </label>
            </div>

            <div className="flex justify-end border-t border-[#E2E8F0] pt-4">
              <Button type="submit">Save Preferences</Button>
            </div>
          </form>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-5 w-5 text-[#0D9488]"
                aria-hidden="true"
              />
              <h2 className="text-base font-bold text-[#0F172A]">
                Role &amp; Access Scope
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Signed in preview as{' '}
              <span className="font-semibold text-[#0F172A]">
                {SAMPLE_ADMIN_PROFILE.designation}
              </span>
              . Public registration cannot create Admin or Staff accounts.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#0D9488]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#0F172A]">
                Configured Maintenance Departments
              </h2>
            </div>
            <ul className="mt-3 space-y-2 text-xs font-medium text-slate-700">
              {ADMIN_DEPARTMENTS.map((dept) => (
                <li
                  key={dept}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
                >
                  {dept}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
