import React, { useEffect, useState } from 'react'
import api from '@/lib/api'

const MODES = [
  { id: 'NORMAL', label: 'Normal sign up', help: 'Email + password only (no OTP, no mobile).' },
  { id: 'EMAIL', label: 'Email OTP', help: 'Verify with email OTP, then set password.' },
  { id: 'MOBILE', label: 'Mobile OTP', help: 'Verify with mobile OTP (SMS), then set password.' },
  { id: 'BOTH', label: 'Email or Mobile OTP', help: 'User can verify with either email or mobile OTP.' },
]

const MASK = '********'

export default function AuthenticationSettings() {
  const [mode, setMode] = useState('BOTH')
  const [providers, setProviders] = useState({
    googleEnabled: true,
    facebookEnabled: true,
    githubEnabled: true,
  })
  const [oauth, setOauth] = useState({
    USER_GOOGLE_CLIENT_ID: '',
    USER_FACEBOOK_APP_ID: '',
    USER_FACEBOOK_APP_SECRET: '',
    USER_GITHUB_CLIENT_ID: '',
    USER_GITHUB_CLIENT_SECRET: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  const ExternalLink = ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
    >
      {children}
    </a>
  )

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([api.get('/admin/signup-auth'), api.get('/admin/oauth-config')])
      .then(([authRes, oauthRes]) => {
        if (!mounted) return

        const m = authRes?.data?.mode
        if (typeof m === 'string' && m.trim()) setMode(m.trim().toUpperCase())
        setProviders({
          googleEnabled: Boolean(authRes?.data?.googleEnabled),
          facebookEnabled: Boolean(authRes?.data?.facebookEnabled),
          githubEnabled: Boolean(authRes?.data?.githubEnabled),
        })

        setOauth((prev) => ({
          ...prev,
          USER_GOOGLE_CLIENT_ID: String(oauthRes?.data?.USER_GOOGLE_CLIENT_ID || ''),
          USER_FACEBOOK_APP_ID: String(oauthRes?.data?.USER_FACEBOOK_APP_ID || ''),
          USER_FACEBOOK_APP_SECRET: String(oauthRes?.data?.USER_FACEBOOK_APP_SECRET || ''),
          USER_GITHUB_CLIENT_ID: String(oauthRes?.data?.USER_GITHUB_CLIENT_ID || ''),
          USER_GITHUB_CLIENT_SECRET: String(oauthRes?.data?.USER_GITHUB_CLIENT_SECRET || ''),
        }))

        setError(null)
      })
      .catch((e) => {
        if (!mounted) return
        setError(e?.response?.data || e?.message || 'Failed to load settings')
      })
      .finally(() => {
        if (!mounted) return
        setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    setError(null)
    try {
      const [authRes] = await Promise.all([
        api.post('/admin/signup-auth', { mode, ...providers }),
        api.post('/admin/oauth-config', oauth),
      ])
      setMessage(`Saved: ${authRes?.data?.mode || mode}`)
    } catch (e) {
      setError(e?.response?.data || e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const setOauthField = (key) => (e) => {
    const value = e?.target?.value ?? ''
    setOauth((p) => ({ ...p, [key]: value }))
  }

  const IconGoogle = () => (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303C33.656 32.657 29.2 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.96 3.04l5.657-5.657C34.949 6.053 29.727 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691 12.88 19.51C14.659 15.108 18.965 12 24 12c3.059 0 5.842 1.154 7.96 3.04l5.657-5.657C34.949 6.053 29.727 4 24 4c-7.682 0-14.347 4.328-17.694 10.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.102 0 10.188-1.95 13.83-5.593l-6.39-5.41C29.476 34.598 26.86 36 24 36c-5.176 0-9.61-3.318-11.264-7.946l-6.57 5.062C9.47 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.05 12.05 0 0 1-3.863 5.0l.003-.002 6.39 5.41C37.379 38.98 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  )

  const IconFacebook = () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.414c0-3.034 1.792-4.714 4.533-4.714 1.312 0 2.686.236 2.686.236v2.98h-1.513c-1.49 0-1.953.93-1.953 1.887v2.27h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
      />
    </svg>
  )

  const IconGithub = () => (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 0C5.37 0 0 5.508 0 12.302c0 5.433 3.438 10.039 8.205 11.665.6.114.82-.268.82-.596 0-.295-.01-1.076-.016-2.112-3.338.746-4.042-1.65-4.042-1.65-.546-1.419-1.333-1.796-1.333-1.796-1.09-.766.082-.75.082-.75 1.205.087 1.84 1.27 1.84 1.27 1.07 1.87 2.807 1.33 3.492 1.016.108-.8.418-1.33.762-1.636-2.665-.312-5.467-1.368-5.467-6.086 0-1.345.465-2.444 1.235-3.306-.124-.313-.535-1.57.116-3.273 0 0 1.008-.332 3.3 1.263a11.21 11.21 0 0 1 3.006-.42c1.02.005 2.045.14 3.006.42 2.29-1.595 3.296-1.263 3.296-1.263.653 1.703.242 2.96.118 3.273.77.862 1.233 1.961 1.233 3.306 0 4.73-2.807 5.77-5.48 6.076.43.378.814 1.124.814 2.266 0 1.636-.015 2.955-.015 3.356 0 .331.216.716.825.595C20.565 22.336 24 17.732 24 12.302 24 5.508 18.627 0 12 0z"
      />
    </svg>
  )

  const Toggle = ({ checked, onChange, label }) => (
    <button
      type="button"
      onClick={onChange}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
      aria-pressed={checked}
    >
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          checked ? 'bg-slate-900' : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </span>
      <span>{label}</span>
    </button>
  )

  const ProviderCard = ({ title, subtitle, icon, enabled, onToggle, children }) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white">
            {icon}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            {subtitle ? <p className="mt-1 text-xs text-slate-600">{subtitle}</p> : null}
          </div>
        </div>
        <Toggle checked={enabled} onChange={onToggle} label={enabled ? 'Enabled' : 'Disabled'} />
      </div>
      <div className={`mt-4 ${enabled ? '' : 'opacity-60 pointer-events-none select-none'}`}>{children}</div>
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Authentication settings</h2>
          <p className="mt-1 text-sm text-slate-600">
            Configure signup verification and social login credentials for the User app.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={loading || saving}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>

      {message ? (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</div>
      ) : null}
      {error ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{String(error)}</div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Signup verification</h3>
              <p className="mt-1 text-sm text-slate-600">Choose how users verify their identity while signing up.</p>
            </div>
            {loading ? (
              <span className="text-xs text-slate-500">Loading…</span>
            ) : (
              <span className="text-xs text-slate-500">Current: {mode}</span>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {MODES.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  mode === m.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="signupMode"
                  value={m.id}
                  checked={mode === m.id}
                  onChange={() => setMode(m.id)}
                  className="mt-1"
                />
                <div>
                  <p className="text-sm font-medium text-slate-900">{m.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{m.help}</p>
                </div>
              </label>
            ))}
          </div>
        </section>

        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Social login keys</h3>
              {/* <p className="mt-1 text-sm text-slate-600">
                Stored on the server in <code>global-config.properties</code>. Secrets are masked as <code>{MASK}</code>.
              </p> */}
            </div>
          </div>

          <ProviderCard
            title="Google"
            subtitle="USER_GOOGLE_CLIENT_ID"
            icon={<IconGoogle />}
            enabled={providers.googleEnabled}
            onToggle={() => setProviders((p) => ({ ...p, googleEnabled: !p.googleEnabled }))}
          >
            <label className="block">
              <span className="text-xs font-medium text-slate-700">Client ID</span>
              <input
                value={oauth.USER_GOOGLE_CLIENT_ID}
                onChange={setOauthField('USER_GOOGLE_CLIENT_ID')}
                placeholder="xxxxxxxxxxxx-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
              />
            </label>

            <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                How to get this key
              </summary>
              <div className="mt-3 text-[13px] leading-relaxed text-slate-700">
                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    Open <ExternalLink href="https://console.cloud.google.com/apis/credentials">Google Cloud Console → Credentials</ExternalLink>.
                  </li>
                  <li>
                    Create (or open) an <span className="font-medium">OAuth 2.0 Client ID</span> with application type{' '}
                    <span className="font-medium">Web application</span>.
                  </li>
                  <li>
                    Copy the <span className="font-medium">Client ID</span> and paste it here.
                  </li>
                </ol>
                <p className="mt-2 text-[12px] text-slate-600">
                  Tip: Ensure the authorized JavaScript origins match your User frontend domain.
                </p>
              </div>
            </details>
          </ProviderCard>

          <ProviderCard
            title="Facebook"
            subtitle="USER_FACEBOOK_APP_ID / USER_FACEBOOK_APP_SECRET"
            icon={<IconFacebook />}
            enabled={providers.facebookEnabled}
            onToggle={() => setProviders((p) => ({ ...p, facebookEnabled: !p.facebookEnabled }))}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">App ID</span>
                <input
                  value={oauth.USER_FACEBOOK_APP_ID}
                  onChange={setOauthField('USER_FACEBOOK_APP_ID')}
                  placeholder="1234567890"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">App Secret</span>
                <input
                  value={oauth.USER_FACEBOOK_APP_SECRET}
                  onChange={setOauthField('USER_FACEBOOK_APP_SECRET')}
                  placeholder={MASK}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
            </div>
            <p className="mt-2 text-[12px] text-slate-600">Keep <code>{MASK}</code> to preserve the current secret.</p>

            <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                How to get these keys
              </summary>
              <div className="mt-3 text-[13px] leading-relaxed text-slate-700">
                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    Open <ExternalLink href="https://developers.facebook.com/apps/">Meta for Developers → My Apps</ExternalLink> and select your app.
                  </li>
                  <li>
                    Go to <span className="font-medium">Settings → Basic</span> and copy the <span className="font-medium">App ID</span>.
                  </li>
                  <li>
                    Click <span className="font-medium">Show</span> for <span className="font-medium">App Secret</span> and paste it here.
                  </li>
                </ol>
                <p className="mt-2 text-[12px] text-slate-600">
                  Security: never expose App Secret in frontend code.
                </p>
              </div>
            </details>
          </ProviderCard>

          <ProviderCard
            title="GitHub"
            subtitle="USER_GITHUB_CLIENT_ID / USER_GITHUB_CLIENT_SECRET"
            icon={<span className="text-slate-900"><IconGithub /></span>}
            enabled={providers.githubEnabled}
            onToggle={() => setProviders((p) => ({ ...p, githubEnabled: !p.githubEnabled }))}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Client ID</span>
                <input
                  value={oauth.USER_GITHUB_CLIENT_ID}
                  onChange={setOauthField('USER_GITHUB_CLIENT_ID')}
                  placeholder="Ov23..."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Client Secret</span>
                <input
                  value={oauth.USER_GITHUB_CLIENT_SECRET}
                  onChange={setOauthField('USER_GITHUB_CLIENT_SECRET')}
                  placeholder={MASK}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
                />
              </label>
            </div>
            <p className="mt-2 text-[12px] text-slate-600">Keep <code>{MASK}</code> to preserve the current secret.</p>

            <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                How to get these keys
              </summary>
              <div className="mt-3 text-[13px] leading-relaxed text-slate-700">
                <ol className="list-decimal space-y-2 pl-5">
                  <li>
                    Open <ExternalLink href="https://github.com/settings/developers">GitHub Developer settings</ExternalLink> and go to <span className="font-medium">OAuth Apps</span>.
                  </li>
                  <li>
                    Open (or create) an OAuth App and copy the <span className="font-medium">Client ID</span>.
                  </li>
                  <li>
                    Click <span className="font-medium">Generate a new client secret</span> and paste the <span className="font-medium">Client Secret</span>.
                  </li>
                </ol>
              </div>
            </details>
          </ProviderCard>
        </div>
      </div>
    </div>
  )
}

