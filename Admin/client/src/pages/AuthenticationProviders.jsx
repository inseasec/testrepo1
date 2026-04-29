import React, { useEffect, useState } from 'react'
import api from '@/lib/api'

const MODES = [
  { id: 'NORMAL', label: 'Normal sign up', help: 'Email + password only (no OTP, no mobile).' },
  { id: 'EMAIL', label: 'Email OTP', help: 'Verify with email OTP, then set password.' },
  { id: 'MOBILE', label: 'Mobile OTP', help: 'Verify with mobile OTP (SMS), then set password.' },
  { id: 'BOTH', label: 'Email or Mobile OTP', help: 'User can verify with either email or mobile OTP.' },
]

const MASK = '********'

const IconMail = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5Z"
      opacity="0.08"
    />
    <path
      fill="#EA4335"
      d="M20 7.2 12.7 12.3a1.2 1.2 0 0 1-1.4 0L4 7.2V6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v.6Z"
      opacity="0.18"
    />
    <path
      fill="currentColor"
      d="M6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v10.8A2.6 2.6 0 0 1 17.4 20H6.6A2.6 2.6 0 0 1 4 17.4V6.6A2.6 2.6 0 0 1 6.6 4Zm0 1.6a1 1 0 0 0-1 1v.15l6.6 4.58a.4.4 0 0 0 .46 0L19.4 6.75V6.6a1 1 0 0 0-1-1H6.6Zm12.8 3.08-5.8 4.02a2 2 0 0 1-2.28 0L5.6 8.68v8.72a1 1 0 0 0 1 1h10.8a1 1 0 0 0 1-1V8.68Z"
    />
  </svg>
)

const IconTwilio = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
    <path fill="#F22F46" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z" />
    <circle cx="9" cy="9.2" r="2.2" fill="#fff" />
    <circle cx="15" cy="9.2" r="2.2" fill="#fff" />
    <circle cx="9" cy="14.8" r="2.2" fill="#fff" />
    <circle cx="15" cy="14.8" r="2.2" fill="#fff" />
  </svg>
)

export default function AuthenticationProviders() {
  const [mode, setMode] = useState('BOTH')
  const [comm, setComm] = useState({
    USER_MAIL_HOST: '',
    USER_MAIL_PORT: '',
    USER_MAIL_USERNAME: '',
    USER_MAIL_PASSWORD: '',
    USER_MAIL_SMTP_AUTH: 'true',
    USER_MAIL_SMTP_STARTTLS: 'true',
    USER_TWILIO_ENABLED: 'false',
    USER_TWILIO_ACCOUNT_SID: '',
    USER_TWILIO_AUTH_TOKEN: '',
    USER_TWILIO_FROM_NUMBER: '',
    USER_TWILIO_DEFAULT_COUNTRY_CODE: '+91',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([api.get('/admin/signup-auth'), api.get('/admin/user-comm-config')])
      .then(([authRes, commRes]) => {
        if (!mounted) return
        const m = authRes?.data?.mode
        if (typeof m === 'string' && m.trim()) setMode(m.trim().toUpperCase())
        setComm((prev) => ({
          ...prev,
          USER_MAIL_HOST: String(commRes?.data?.USER_MAIL_HOST || ''),
          USER_MAIL_PORT: String(commRes?.data?.USER_MAIL_PORT || ''),
          USER_MAIL_USERNAME: String(commRes?.data?.USER_MAIL_USERNAME || ''),
          USER_MAIL_PASSWORD: String(commRes?.data?.USER_MAIL_PASSWORD || ''),
          USER_MAIL_SMTP_AUTH: String(commRes?.data?.USER_MAIL_SMTP_AUTH || 'true'),
          USER_MAIL_SMTP_STARTTLS: String(commRes?.data?.USER_MAIL_SMTP_STARTTLS || 'true'),
          USER_TWILIO_ENABLED: String(commRes?.data?.USER_TWILIO_ENABLED || 'false'),
          USER_TWILIO_ACCOUNT_SID: String(commRes?.data?.USER_TWILIO_ACCOUNT_SID || ''),
          USER_TWILIO_AUTH_TOKEN: String(commRes?.data?.USER_TWILIO_AUTH_TOKEN || ''),
          USER_TWILIO_FROM_NUMBER: String(commRes?.data?.USER_TWILIO_FROM_NUMBER || ''),
          USER_TWILIO_DEFAULT_COUNTRY_CODE: String(commRes?.data?.USER_TWILIO_DEFAULT_COUNTRY_CODE || '+91'),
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
        api.post('/admin/signup-auth', { mode }),
        api.post('/admin/user-comm-config', comm),
      ])
      setMessage(`Saved: ${authRes?.data?.mode || mode}`)
    } catch (e) {
      setError(e?.response?.data || e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const setCommField = (key) => (e) => {
    const value = e?.target?.value ?? ''
    setComm((p) => ({ ...p, [key]: value }))
  }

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
        <p className="mt-1 text-xs text-slate-500">Value is masked. Paste a new value to update.</p>
      ) : null}
    </label>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="relative flex items-start justify-center">
        <h2 className="absolute left-1/2 top-0 -translate-x-1/2 text-lg font-semibold tracking-tight text-slate-900 text-center">
          Authentication Setup Options
        </h2>
      </div>

      {message ? (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</div>
      ) : null}
      {error ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{String(error)}</div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6">
        {/* <section className="rounded-xl border border-slate-200 bg-white p-5"> */}
          {/* <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Signup verification</h3>
              <p className="mt-1 text-sm text-slate-600">Choose how users verify their identity while signing up.</p>
            </div>
            {loading ? <span className="text-xs text-slate-500">Loading…</span> : <span className="text-xs text-slate-500">Current: {mode}</span>}
          </div> */}

          <div className="mt-4 grid grid-cols-1 gap-3">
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
                    <div className="flex items-start justify-between gap-7">
                      <p className="text-sm font-semibold text-slate-900">{m.label}</p>
                      {mode === m.id ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            handleSave()
                          }}
                          disabled={loading || saving}
                          className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 ml-[600px]"
                        >
                          {saving ? 'Saving…' : 'Save changes'}
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{m.help}</p>

                    {mode === m.id && (m.id === 'EMAIL' || m.id === 'BOTH') ? (
                      <details className="group mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/60">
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
                              <IconMail />
                              <p className="text-sm font-semibold text-slate-900">Mail Server Configration</p>
                            </div>
                            {/* <span className="text-xs text-slate-500">SMTP</span> */}
                          </div>
                        </summary>

                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <Field
                            label="USER_MAIL_HOST"
                            value={comm.USER_MAIL_HOST}
                            onChange={setCommField('USER_MAIL_HOST')}
                            placeholder="smtp.gmail.com"
                          />
                          <Field
                            label="USER_MAIL_PORT"
                            value={comm.USER_MAIL_PORT}
                            onChange={setCommField('USER_MAIL_PORT')}
                            placeholder="587"
                          />
                          <Field
                            label="USER_MAIL_USERNAME"
                            value={comm.USER_MAIL_USERNAME}
                            onChange={setCommField('USER_MAIL_USERNAME')}
                            placeholder="your@email.com"
                          />
                          <Field
                            label="USER_MAIL_PASSWORD"
                            value={comm.USER_MAIL_PASSWORD}
                            onChange={setCommField('USER_MAIL_PASSWORD')}
                            placeholder={MASK}
                            sensitive
                          />
                          <Field
                            label="USER_MAIL_SMTP_AUTH"
                            value={comm.USER_MAIL_SMTP_AUTH}
                            onChange={setCommField('USER_MAIL_SMTP_AUTH')}
                            placeholder="true"
                          />
                          <Field
                            label="USER_MAIL_SMTP_STARTTLS"
                            value={comm.USER_MAIL_SMTP_STARTTLS}
                            onChange={setCommField('USER_MAIL_SMTP_STARTTLS')}
                            placeholder="true"
                          />
                        </div>

                        <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                            How to create SMTP credentials (Gmail example)
                          </summary>
                          <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-slate-700">
                            <ol className="list-decimal space-y-2 pl-5">
                              <li>Use a real mailbox you control (example: Gmail). The app will send OTP emails from this account.</li>
                              <li>
                                Open Google Account settings:
                                <div className="mt-1">
                                  <a
                                    href="https://myaccount.google.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                                  >
                                    https://myaccount.google.com/
                                  </a>
                                </div>
                                <p className="mt-1 text-xs text-slate-600">
                                  Sign in with the same Gmail you want to use (example: <code>seasecvansh@gmail.com</code>).
                                </p>
                              </li>
                              <li>
                                Turn ON <span className="font-medium">2‑Step Verification</span> (required for App Password):
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                  <li>Click <span className="font-medium">Security</span> (left menu)</li>
                                  <li>
                                    Under <span className="font-medium">How you sign in to Google</span> → click{' '}
                                    <span className="font-medium">2‑Step Verification</span>
                                  </li>
                                  <li>Click <span className="font-medium">Get started</span> → complete setup (phone / authenticator)</li>
                                </ul>
                              </li>
                              <li>
                                Create an <span className="font-medium">App Password</span> (this becomes <span className="font-medium">USER_MAIL_PASSWORD</span>):
                                <div className="mt-1">
                                  <a
                                    href="https://myaccount.google.com/apppasswords"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                                  >
                                    https://myaccount.google.com/apppasswords
                                  </a>
                                </div>
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                  <li>Sign in again if asked</li>
                                  <li>
                                    In <span className="font-medium">Select app</span> → choose <span className="font-medium">Mail</span>
                                  </li>
                                  <li>
                                    In <span className="font-medium">Select device</span> → choose <span className="font-medium">Other (Custom name)</span> → type{' '}
                                    <code>Rankwell OTP</code>
                                  </li>
                                  <li>Click <span className="font-medium">Generate</span></li>
                                  <li>
                                    Google shows a <span className="font-medium">16‑character password</span> (with spaces). Copy it and paste it into{' '}
                                    <span className="font-medium">USER_MAIL_PASSWORD</span>.
                                  </li>
                                </ul>
                                <p className="mt-2 text-xs text-slate-600">
                                  Paste the App Password into <span className="font-medium">USER_MAIL_PASSWORD</span> (not your normal Gmail password).
                                </p>
                              </li>
                              <li>
                                Recommended Gmail settings:
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                  <li>
                                    <span className="font-medium">USER_MAIL_HOST</span>: <code>smtp.gmail.com</code>
                                  </li>
                                  <li>
                                    <span className="font-medium">USER_MAIL_PORT</span>: <code>587</code> (STARTTLS)
                                  </li>
                                  <li>
                                    <span className="font-medium">USER_MAIL_USERNAME</span>: your full email address
                                  </li>
                                  <li>
                                    <span className="font-medium">USER_MAIL_SMTP_AUTH</span>: <code>true</code>
                                  </li>
                                  <li>
                                    <span className="font-medium">USER_MAIL_SMTP_STARTTLS</span>: <code>true</code>
                                  </li>
                                </ul>
                              </li>
                            </ol>

                            <div className="rounded-lg border border-slate-200 bg-white p-3">
                              <p className="text-xs font-semibold text-slate-800">Notes</p>
                              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                                <li>
                                  If <span className="font-medium">USER_MAIL_PASSWORD</span> shows <code>{MASK}</code>, it is already saved — paste a new value only when you want to rotate it.
                                </li>
                                <li>
                                  For corporate SMTP (Microsoft 365, SendGrid, SES, etc.), use the provider’s SMTP host/port and an app password / API key (as SMTP password).
                                </li>
                              </ul>
                            </div>
                          </div>
                        </details>
                      </details>
                    ) : null}

                    {mode === m.id && (m.id === 'MOBILE' || m.id === 'BOTH') ? (
                      <details className="group mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:bg-slate-50/60">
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
                              <IconTwilio />
                              <p className="text-sm font-semibold text-slate-900">SMS Service Configration</p>
                            </div>
                            {/* <span className="text-xs text-slate-500">Twilio</span> */}
                          </div>
                        </summary>

                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <Field
                            label="USER_TWILIO_ENABLED"
                            value={comm.USER_TWILIO_ENABLED}
                            onChange={setCommField('USER_TWILIO_ENABLED')}
                            placeholder="true"
                          />
                          <Field
                            label="USER_TWILIO_ACCOUNT_SID"
                            value={comm.USER_TWILIO_ACCOUNT_SID}
                            onChange={setCommField('USER_TWILIO_ACCOUNT_SID')}
                            placeholder="AC..."
                          />
                          <Field
                            label="USER_TWILIO_AUTH_TOKEN"
                            value={comm.USER_TWILIO_AUTH_TOKEN}
                            onChange={setCommField('USER_TWILIO_AUTH_TOKEN')}
                            placeholder={MASK}
                            sensitive
                          />
                          <Field
                            label="USER_TWILIO_FROM_NUMBER"
                            value={comm.USER_TWILIO_FROM_NUMBER}
                            onChange={setCommField('USER_TWILIO_FROM_NUMBER')}
                            placeholder="+12184004870"
                          />
                          <Field
                            label="USER_TWILIO_DEFAULT_COUNTRY_CODE"
                            value={comm.USER_TWILIO_DEFAULT_COUNTRY_CODE}
                            onChange={setCommField('USER_TWILIO_DEFAULT_COUNTRY_CODE')}
                            placeholder="+91"
                          />
                        </div>

                        <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                          <summary className="cursor-pointer select-none text-sm font-medium text-slate-800">
                            How to create Twilio credentials (Account SID / Auth Token / From number)
                          </summary>
                          <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-slate-700">
                            <ol className="list-decimal space-y-2 pl-5">
                              <li>
                                Create a Twilio account (or sign in):
                                <div className="mt-1">
                                  <a
                                    href="https://www.twilio.com/try-twilio"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                                  >
                                    https://www.twilio.com/try-twilio
                                  </a>
                                </div>
                              </li>
                              <li>
                                Open Twilio Console Dashboard:
                                <div className="mt-1">
                                  <a
                                    href="https://console.twilio.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-500"
                                  >
                                    https://console.twilio.com/
                                  </a>
                                </div>
                                <p className="mt-1 text-xs text-slate-600">
                                  On the dashboard you will see <span className="font-medium">Account SID</span> and <span className="font-medium">Auth Token</span>.
                                </p>
                              </li>
                              <li>
                                Copy values into the Admin fields:
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                  <li>
                                    <span className="font-medium">USER_TWILIO_ACCOUNT_SID</span>: copy the <span className="font-medium">Account SID</span> (starts with <code>AC</code>)
                                  </li>
                                  <li>
                                    <span className="font-medium">USER_TWILIO_AUTH_TOKEN</span>: click “view” to reveal the <span className="font-medium">Auth Token</span>, then paste it here
                                  </li>
                                  <li>
                                    <span className="font-medium">USER_TWILIO_ENABLED</span>: set <code>true</code> to enable SMS OTP
                                  </li>
                                </ul>
                              </li>
                              <li>
                                Get a Twilio phone number (this becomes <span className="font-medium">USER_TWILIO_FROM_NUMBER</span>):
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                  <li>
                                    In Console, go to <span className="font-medium">Phone Numbers</span> → <span className="font-medium">Manage</span> →{' '}
                                    <span className="font-medium">Buy a number</span>
                                  </li>
                                  <li>Choose a number that supports <span className="font-medium">SMS</span></li>
                                  <li>Buy it, then copy it in E.164 format (example: <code>+12184004870</code>)</li>
                                  <li>Paste that into <span className="font-medium">USER_TWILIO_FROM_NUMBER</span></li>
                                </ul>
                              </li>
                              <li>
                                Set the default country code (used when users type local numbers):
                                <ul className="mt-2 list-disc space-y-1 pl-5">
                                  <li>
                                    <span className="font-medium">USER_TWILIO_DEFAULT_COUNTRY_CODE</span>: example <code>+91</code> (India), <code>+1</code> (US)
                                  </li>
                                </ul>
                              </li>
                            </ol>

                            <div className="rounded-lg border border-slate-200 bg-white p-3">
                              <p className="text-xs font-semibold text-slate-800">Notes</p>
                              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                                <li>
                                  If <span className="font-medium">USER_TWILIO_AUTH_TOKEN</span> shows <code>{MASK}</code>, it is already saved — paste a new value only when you want to rotate it.
                                </li>
                                <li>
                                  For trial accounts, you may need to verify recipient numbers in Twilio before sending SMS.
                                </li>
                              </ul>
                            </div>
                          </div>
                        </details>
                      </details>
                    ) : null}

                  </div>
                </div>
              </label>
            ))}
          </div>
        {/* </section> */}
      </div>
    </div>
  )
}

