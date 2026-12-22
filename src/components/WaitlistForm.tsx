import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type Ref,
  type RefObject,
} from 'react'
import './WaitlistForm.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function focusCurrentTarget(
  submitted: boolean,
  successRef: RefObject<HTMLDivElement | null>,
  inputRef: RefObject<HTMLInputElement | null>,
) {
  if (submitted) {
    successRef.current?.focus()
  } else {
    inputRef.current?.focus()
  }
}

export interface WaitlistFormHandle {
  focus: () => void
}

interface WaitlistFormProps {
  id?: string
  label?: string
  buttonLabel?: string
  ref?: Ref<WaitlistFormHandle>
}

export default function WaitlistForm({
  id = 'waitlist',
  label = 'Join the waitlist',
  buttonLabel = 'Join the waitlist',
  ref,
}: WaitlistFormProps) {
  const emailId = `${id}-email`
  const noteId = `${id}-note`
  const errorId = `${id}-error`
  const inputRef = useRef<HTMLInputElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const returnToFormRef = useRef(false)

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        focusCurrentTarget(submitted, successRef, inputRef)
      },
    }),
    [submitted],
  )

  useEffect(() => {
    if (!submitted && !returnToFormRef.current) return
    returnToFormRef.current = false
    focusCurrentTarget(submitted, successRef, inputRef)
  }, [submitted])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError(
        trimmed.length === 0
          ? 'Enter your email address to join the waitlist.'
          : 'Enter a valid email address, like you@example.com.',
      )
      return
    }
    setError(null)
    setEmail('')
    setSubmitted(true)
  }

  function handleReset() {
    setEmail('')
    setError(null)
    returnToFormRef.current = true
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <div id={id} className="waitlist waitlist--complete" tabIndex={-1}>
        <div
          ref={successRef}
          className="waitlist__success"
          role="status"
          tabIndex={-1}
        >
          <p className="waitlist__success-title">Demo complete — no email was sent or stored.</p>
          <p className="waitlist__fine">
            This is a concept project. Nothing left your browser and nothing was saved.
          </p>
        </div>
        <button className="waitlist__reset" type="button" onClick={handleReset}>
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <form id={id} className="waitlist" onSubmit={handleSubmit} noValidate>
      <label className="waitlist__label" htmlFor={emailId}>
        {label}
      </label>
      <div className="waitlist__row">
        <input
          ref={inputRef}
          id={emailId}
          className="waitlist__input"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError(null)
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${noteId} ${errorId}` : noteId}
        />
        <button className="waitlist__button" type="submit">
          {buttonLabel}
        </button>
      </div>
      {error ? (
        <p id={errorId} className="waitlist__error" role="alert">
          {error}
        </p>
      ) : null}
      <p id={noteId} className="waitlist__fine">
        Demo only — no email is stored. Concept project.
      </p>
    </form>
  )
}
