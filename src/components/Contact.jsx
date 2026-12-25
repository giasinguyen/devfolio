import { useRef, useState } from 'react'
import { ArrowOut, Check, Copy } from './icons'
import { profile } from '../data/profile'

// Web3Forms keys are public by design. They can only send mail to the owner's address.
const ACCESS_KEY = '110d43b6-1f58-4df5-a1bb-1363142e734b'

const rules = {
  name: (v) => (v ? '' : 'Enter your name.'),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter an email address like name@example.com.'),
  message: (v) => (v ? '' : 'Write a short message.'),
}

function CopyEmail() {
  const [state, setState] = useState('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setState('done')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2500)
  }
  return (
    <>
      <button type="button" onClick={copy} className="link inline-flex min-h-11 items-center gap-2">
        {state === 'done' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {{ idle: 'Copy email', done: 'Copied', failed: 'Could not copy. Select the address instead.' }[state]}
      </button>
      <span role="status" className="sr-only">{state === 'done' && 'Email address copied'}</span>
    </>
  )
}

function Field({ name, label, error, as = 'input', ...rest }) {
  const Tag = as
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="mb-1.5 block font-semibold">{label}</label>
      <Tag id={`contact-${name}`} name={name} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `error-${name}` : undefined} {...rest} />
      {error && <p id={`error-${name}`} className="mt-1.5 text-[0.9375rem] font-medium text-[#a3170b]">{error}</p>}
    </div>
  )
}

function Form() {
  const [status, setStatus] = useState('idle')
  const [errors, setErrors] = useState({})
  const busy = useRef(false)

  const submit = async (e) => {
    e.preventDefault()
    if (busy.current) return
    const form = e.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]))
    const found = Object.fromEntries(Object.entries(rules).map(([k, rule]) => [k, rule(values[k])]).filter(([, m]) => m))
    setErrors(found)
    if (Object.keys(found).length) {
      form.elements[Object.keys(found)[0]].focus()
      return
    }
    busy.current = true
    setStatus('sending')
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: ACCESS_KEY, ...values, subject: `Portfolio message from ${values.name}`, from_name: 'Portfolio' }),
      })
      const result = await response.json()
      if (!result.success) throw new Error(result.message)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    } finally {
      busy.current = false
    }
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Field name="name" label="Your name" autoComplete="name" error={errors.name} />
      <Field name="email" label="Your email" type="email" autoComplete="email" error={errors.email} />
      <Field name="message" label="Message" as="textarea" rows={5} error={errors.message} />
      <button type="submit" className="btn w-full sm:w-auto" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Send message'}</button>
      <div role="status">
        {status === 'sent' && <p className="flex items-center gap-2 font-semibold"><Check size={20} aria-hidden="true" /> Message sent. I’ll reply by email.</p>}
        {status === 'failed' && <p className="font-medium text-[#a3170b]">The message was not sent. Check your connection and try again, or write to {profile.email}.</p>}
      </div>
    </form>
  )
}

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line">
      <div className="wrap grid gap-x-14 gap-y-12 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-6">
          <h2 id="contact-title" className="h-section">Have a project or role in mind? Get in touch.</h2>
          <p className="mt-8 break-words text-[clamp(1.125rem,2.2vw,1.625rem)] font-semibold tracking-tight">
            <a href={`mailto:${profile.email}`} className="underline decoration-orange decoration-2 underline-offset-[0.3em] hover:decoration-ink">{profile.email}</a>
          </p>
          <p className="mt-3 flex flex-wrap gap-x-6">
            <CopyEmail />
            <a href={profile.github} className="link inline-flex min-h-11 items-center gap-1">GitHub <ArrowOut size={16} aria-hidden="true" /></a>
            <a href={profile.linkedin} className="link inline-flex min-h-11 items-center gap-1">LinkedIn <ArrowOut size={16} aria-hidden="true" /></a>
          </p>
        </div>
        <div className="lg:col-span-6"><Form /></div>
      </div>
    </section>
  )
}
