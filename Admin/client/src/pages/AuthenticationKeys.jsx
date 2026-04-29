import React, { useEffect, useState } from 'react'
import api from '@/lib/api'

const MODES = [
  { id: 'MOBILE', label: 'Mobile OTP', help: 'Verify with mobile OTP (SMS), then set password.' },
  { id: 'BOTH', label: 'Email or Mobile OTP', help: 'User can verify with either email or mobile OTP.' },
]

const MASK = '********'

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

export default function AuthenticationKeys() {
  const [mode, setMode] = useState('BOTH')
  const [providers, setProviders] = useState({
    googleEnabled: true,
    facebookEnabled: true,
    githubEnabled: true,
  })
  const [socialOpen, setSocialOpen] = useState({
    google: false,
    facebook: false,
    github: false,
  })
  const [socialConfigOpen, setSocialConfigOpen] = useState({
    google: false,
    facebook: false,
    github: false,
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
      const [authRes] = await Promise.all([api.post('/admin/signup-auth', { mode, ...providers }), api.post('/admin/oauth-config', oauth)])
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

  const Field = ({ label, value, onChange, placeholder, sensitive }) => (
    <label className="block">
      <span className="text-xs font-medium text-slate-700">{label}</span>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
        className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        type={sensitive ? 'password' : 'text'}
      />
      {sensitive && value === MASK ? (
        <p className="mt-1 text-xs text-slate-500">
          Value is masked. Paste a new value to update.
        </p>
      ) : null}
    </label>
  )

  const ProviderCheckbox = ({ checked, onChange, label }) => (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-green-900"
      />
      <span>{label}</span>
    </label>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {/* <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path
                  d="M14 10a4 4 0 1 0-2.3 3.63L14 16h3v-2h2v-2h2v-2h-5.2l-1.25-1.26A4 4 0 0 0 14 10Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </span> */}
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 ml-[310px]">
          Social Login Providers
        </h2>
          </div>
          {/* <p className="mt-1 text-sm text-slate-600">
            Add or update Google, Facebook and GitHub keys used by the User app.
          </p> */}
        </div>
       
      </div>

      {message ? (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</div>
      ) : null}
      {error ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{String(error)}</div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6">
        {/* <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Signup verification</h3>
              <p className="mt-1 text-sm text-slate-600">Choose how users verify their identity while signing up.</p>
            </div>
            {loading ? <span className="text-xs text-slate-500">Loading…</span> : <span className="text-xs text-slate-500">Current: {mode}</span>}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MODES.map((m) => (
              <label
                key={m.id}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                  mode === m.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="signupMode"
                    value={m.id}
                    checked={mode === m.id}
                    onChange={() => setMode(m.id)}
                    className="mt-1 h-4 w-4 accent-slate-900"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{m.label}</p>
                    <p className="mt-1 text-xs text-slate-600">{m.help}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </section> */}

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          {/* <h3 className="text-center text-sm font-semibold text-slate-900">Social Provider</h3> */}
          {/* <p className="mt-1 text-sm text-slate-600">Turn social sign-in on/off for the User app.</p> */}

          <div className="mt-4 space-y-3">
            <details
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/60"
              open={socialOpen.google}
              onToggle={(e) => {
                const isOpen = e.currentTarget?.open ?? false
                setSocialOpen((s) => ({ ...s, google: isOpen }))
                if (isOpen) setSocialConfigOpen((s) => ({ ...s, google: true }))
              }}
            >
              <summary className="cursor-pointer select-none list-none marker:hidden [&::-webkit-details-marker]:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <IconGoogle />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Google</p>
                      {/* <p className="mt-0.5 text-xs text-slate-600">One Tap / GIS</p> */}
                    </div>
                  </div>
                  <div onClick={(ev) => ev.stopPropagation()} onKeyDown={(ev) => ev.stopPropagation()}>
                    <ProviderCheckbox
                      checked={providers.googleEnabled}
                      onChange={() => {
                        const next = !providers.googleEnabled
                        setProviders((p) => ({ ...p, googleEnabled: next }))
                        if (next) {
                          setSocialOpen((s) => ({ ...s, google: true }))
                          setSocialConfigOpen((s) => ({ ...s, google: true }))
                        }
                      }}
                      label={providers.googleEnabled ? 'Enabled' : 'Disabled'}
                    />
                  </div>
                </div>
              </summary>
              {providers.googleEnabled ? (
                <div className="mt-4">
                  <details
                    className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/40 group-open:ring-2 group-open:ring-slate-200"
                    open={socialConfigOpen.google}
                    onToggle={(e) => {
                      const isOpen = e.currentTarget?.open ?? false
                      setSocialConfigOpen((s) => ({ ...s, google: isOpen }))
                    }}
                  >
                    <summary className="cursor-pointer select-none list-none marker:hidden [&::-webkit-details-marker]:hidden">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <svg
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <p className="text-sm font-semibold text-slate-900">Google Server Configration</p>
                        </div>
                        <span className="text-xs text-slate-500">Keys</span>
                      </div>
                    </summary>

                    <div className="mt-4">
                      <Field
                        label="USER_GOOGLE_CLIENT_ID"
                        value={oauth.USER_GOOGLE_CLIENT_ID}
                        onChange={setOauthField('USER_GOOGLE_CLIENT_ID')}
                        placeholder="123...apps.googleusercontent.com"
                      />
                    </div>

                    <details className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                      <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                        How to create `USER_GOOGLE_CLIENT_ID` (Web client)
                      </summary>
                      <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-slate-700">
                        <ol className="list-decimal space-y-2 pl-5">
                          <li>
                            Open Google Cloud Console (Credentials):
                            <div className="mt-1">
                              <a
                                href="https://console.cloud.google.com/apis/credentials"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                              >
                                https://console.cloud.google.com/apis/credentials
                              </a>
                            </div>
                          </li>
                          <li>Select your project (top bar) or create a new project.</li>
                          <li>
                            Click <span className="font-medium">Create credentials</span> → <span className="font-medium">OAuth client ID</span>
                          </li>
                          <li>
                            If asked, configure the <span className="font-medium">OAuth consent screen</span> first, then come back to create the client.
                          </li>
                          <li>
                            For <span className="font-medium">Application type</span>, choose <span className="font-medium">Web application</span>.
                          </li>
                          <li>
                            Add your User frontend domain in <span className="font-medium">Authorized JavaScript origins</span>.
                            <p className="mt-2 text-xs text-slate-600">
                              This should be the exact site where the User frontend runs (scheme + domain + optional port). No path.
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                              <li>Local dev example: <code>http://localhost:5173</code></li>
                              <li>Production example: <code>https://your-user-domain.com</code></li>
                            </ul>
                          </li>
                          <li>
                            (Only if you use OAuth redirect flow) add <span className="font-medium">Authorized redirect URIs</span>.
                            <p className="mt-2 text-xs text-slate-600">
                              Redirect URIs are the backend endpoints that Google will redirect to after login. They must match exactly.
                              If you are using Google One Tap / GIS only, you may not need redirect URIs.
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                              <li>Example: <code>https://your-api-domain.com/auth/google/callback</code></li>
                              <li>Example (local): <code>http://localhost:8080/auth/google/callback</code></li>
                            </ul>
                          </li>
                          <li>
                            Copy the <span className="font-medium">Client ID</span> (ends with <code>.apps.googleusercontent.com</code>) and paste it into{' '}
                            <span className="font-medium">USER_GOOGLE_CLIENT_ID</span> above.
                          </li>
                        </ol>
                      </div>
                    </details>
                  </details>
                </div>
              ) : null}
            </details>

            <details
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/60"
              open={socialOpen.facebook}
              onToggle={(e) => {
                const isOpen = e.currentTarget?.open ?? false
                setSocialOpen((s) => ({ ...s, facebook: isOpen }))
                if (isOpen) setSocialConfigOpen((s) => ({ ...s, facebook: true }))
              }}
            >
              <summary className="cursor-pointer select-none list-none marker:hidden [&::-webkit-details-marker]:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <IconFacebook />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Facebook</p>
                      {/* <p className="mt-0.5 text-xs text-slate-600">JS SDK</p> */}
                    </div>
                  </div>
                  <div onClick={(ev) => ev.stopPropagation()} onKeyDown={(ev) => ev.stopPropagation()}>
                    <ProviderCheckbox
                      checked={providers.facebookEnabled}
                      onChange={() => {
                        const next = !providers.facebookEnabled
                        setProviders((p) => ({ ...p, facebookEnabled: next }))
                        if (next) {
                          setSocialOpen((s) => ({ ...s, facebook: true }))
                          setSocialConfigOpen((s) => ({ ...s, facebook: true }))
                        }
                      }}
                      label={providers.facebookEnabled ? 'Enabled' : 'Disabled'}
                    />
                  </div>
                </div>
              </summary>
              {providers.facebookEnabled ? (
                <div className="mt-4">
                  <details
                    className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/40 group-open:ring-2 group-open:ring-slate-200"
                    open={socialConfigOpen.facebook}
                    onToggle={(e) => {
                      const isOpen = e.currentTarget?.open ?? false
                      setSocialConfigOpen((s) => ({ ...s, facebook: isOpen }))
                    }}
                  >
                    <summary className="cursor-pointer select-none list-none marker:hidden [&::-webkit-details-marker]:hidden">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <svg
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <p className="text-sm font-semibold text-slate-900">Facebook Server Configration</p>
                        </div>
                        <span className="text-xs text-slate-500">Keys</span>
                      </div>
                    </summary>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        label="USER_FACEBOOK_APP_ID"
                        value={oauth.USER_FACEBOOK_APP_ID}
                        onChange={setOauthField('USER_FACEBOOK_APP_ID')}
                        placeholder="App ID"
                      />
                      <Field
                        label="USER_FACEBOOK_APP_SECRET"
                        value={oauth.USER_FACEBOOK_APP_SECRET}
                        onChange={setOauthField('USER_FACEBOOK_APP_SECRET')}
                        placeholder="App Secret"
                        sensitive
                      />
                    </div>

                    <details className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                      <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                        How to create `USER_FACEBOOK_APP_ID` and `USER_FACEBOOK_APP_SECRET`
                      </summary>
                      <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-slate-700">
                        <ol className="list-decimal space-y-2 pl-5">
                          <li>
                            Open Meta for Developers:
                            <div className="mt-1">
                              <a
                                href="https://developers.facebook.com/"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                              >
                                https://developers.facebook.com/
                              </a>
                            </div>
                          </li>
                          <li>
                            Go to <span className="font-medium">My Apps</span> → <span className="font-medium">Create App</span>.
                          </li>
                          <li>
                            Add the <span className="font-medium">Facebook Login</span> product (Web).
                          </li>
                          <li>
                            In app settings, find:
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                              <li>
                                <span className="font-medium">App ID</span> → paste into <span className="font-medium">USER_FACEBOOK_APP_ID</span>
                              </li>
                              <li>
                                <span className="font-medium">App Secret</span> → paste into <span className="font-medium">USER_FACEBOOK_APP_SECRET</span>
                              </li>
                            </ul>
                          </li>
                          <li>
                            Configure OAuth / domain settings (example values):
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                              <li>
                                Valid OAuth redirect URIs: <code>https://your-api-domain.com/auth/facebook/callback</code>
                              </li>
                              <li>
                                Allowed domains / site URL: your User frontend URL (example: <code>https://your-user-domain.com</code>)
                              </li>
                            </ul>
                          </li>
                          <li>
                            Enable the <span className="font-medium">JavaScript SDK</span> on your frontend and ensure the domain matches your deployed site.
                          </li>
                        </ol>

                        <div className="rounded-lg border border-slate-200 bg-white p-3">
                          <p className="text-xs font-semibold text-slate-800">Notes</p>
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                            <li>
                              If <span className="font-medium">USER_FACEBOOK_APP_SECRET</span> shows <code>{MASK}</code>, it is already saved — paste a new value only when you want to rotate it.
                            </li>
                            <li>Never put the App Secret in frontend code — keep it only in the server/admin config.</li>
                          </ul>
                        </div>
                      </div>
                    </details>
                  </details>
                </div>
              ) : null}
            </details>

            <details
              className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/60"
              open={socialOpen.github}
              onToggle={(e) => {
                const isOpen = e.currentTarget?.open ?? false
                setSocialOpen((s) => ({ ...s, github: isOpen }))
                if (isOpen) setSocialConfigOpen((s) => ({ ...s, github: true }))
              }}
            >
              <summary className="cursor-pointer select-none list-none marker:hidden [&::-webkit-details-marker]:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-slate-900">
                      <IconGithub />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">GitHub</p>
                      {/* <p className="mt-0.5 text-xs text-slate-600">OAuth redirect</p> */}
                    </div>
                  </div>
                  <div onClick={(ev) => ev.stopPropagation()} onKeyDown={(ev) => ev.stopPropagation()}>
                    <ProviderCheckbox
                      checked={providers.githubEnabled}
                      onChange={() => {
                        const next = !providers.githubEnabled
                        setProviders((p) => ({ ...p, githubEnabled: next }))
                        if (next) {
                          setSocialOpen((s) => ({ ...s, github: true }))
                          setSocialConfigOpen((s) => ({ ...s, github: true }))
                        }
                      }}
                      label={providers.githubEnabled ? 'Enabled' : 'Disabled'}
                    />
                  </div>
                </div>
              </summary>
              {providers.githubEnabled ? (
                <div className="mt-4">
                  <details
                    className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/40 group-open:ring-2 group-open:ring-slate-200"
                    open={socialConfigOpen.github}
                    onToggle={(e) => {
                      const isOpen = e.currentTarget?.open ?? false
                      setSocialConfigOpen((s) => ({ ...s, github: isOpen }))
                    }}
                  >
                    <summary className="cursor-pointer select-none list-none marker:hidden [&::-webkit-details-marker]:hidden">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <svg
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180"
                            aria-hidden="true"
                          >
                            <path
                              fillRule="evenodd"
                              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <p className="text-sm font-semibold text-slate-900">GitHub Server Configration</p>
                        </div>
                        <span className="text-xs text-slate-500">Keys</span>
                      </div>
                    </summary>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        label="USER_GITHUB_CLIENT_ID"
                        value={oauth.USER_GITHUB_CLIENT_ID}
                        onChange={setOauthField('USER_GITHUB_CLIENT_ID')}
                        placeholder="Client ID"
                      />
                      <Field
                        label="USER_GITHUB_CLIENT_SECRET"
                        value={oauth.USER_GITHUB_CLIENT_SECRET}
                        onChange={setOauthField('USER_GITHUB_CLIENT_SECRET')}
                        placeholder="Client Secret"
                        sensitive
                      />
                    </div>

                    <details className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                      <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                        How to create `USER_GITHUB_CLIENT_ID` and `USER_GITHUB_CLIENT_SECRET`
                      </summary>
                      <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-slate-700">
                        <ol className="list-decimal space-y-2 pl-5">
                          <li>
                            Open GitHub Developer settings:
                            <div className="mt-1">
                              <a
                                href="https://github.com/settings/developers"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                              >
                                https://github.com/settings/developers
                              </a>
                            </div>
                          </li>
                          <li>
                            Go to <span className="font-medium">OAuth Apps</span> → <span className="font-medium">New OAuth App</span>.
                          </li>
                          <li>
                            Fill the app details:
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                              <li>
                                <span className="font-medium">Homepage URL</span>: your User frontend URL (example: <code>https://your-user-domain.com</code>)
                              </li>
                              <li>
                                <span className="font-medium">Authorization callback URL</span>: your backend callback endpoint (must match exactly)
                              </li>
                              <li>
                                Example callback: <code>https://your-api-domain.com/auth/github/callback</code>
                              </li>
                            </ul>
                          </li>
                          <li>
                            After creating the app:
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                              <li>
                                Copy <span className="font-medium">Client ID</span> → paste into <span className="font-medium">USER_GITHUB_CLIENT_ID</span>
                              </li>
                              <li>
                                Click <span className="font-medium">Generate a new client secret</span> → copy it → paste into{' '}
                                <span className="font-medium">USER_GITHUB_CLIENT_SECRET</span>
                              </li>
                            </ul>
                          </li>
                        </ol>

                        <div className="rounded-lg border border-slate-200 bg-white p-3">
                          <p className="text-xs font-semibold text-slate-800">Notes</p>
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                            <li>
                              If <span className="font-medium">USER_GITHUB_CLIENT_SECRET</span> shows <code>{MASK}</code>, it is already saved — paste a new value only when you want to rotate it.
                            </li>
                            <li>The client secret is shown only once after generation — store it safely.</li>
                          </ul>
                        </div>
                      </div>
                    </details>
                  </details>
                </div>
              ) : null}
            </details>
            
          </div>
        </section>
        <button
          type="button"
          onClick={handleSave}
          disabled={loading || saving}
          className="rounded-lg bg-slate-900 w-25 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 ml-[85%] "
        >
          {saving ? 'Saving…' : 'Submit'}
        </button>
        {/* Google/Facebook/GitHub server configuration is shown inside Social providers cards */}
      </div>
    </div>
  )
}

