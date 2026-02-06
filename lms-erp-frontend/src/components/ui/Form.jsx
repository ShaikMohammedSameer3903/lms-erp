import { useCallback, useMemo, useState } from 'react'

export default function Form({ children, onSubmit, className = '', initialValues = {}, validate }) {
  const [values, setValues] = useState(() => ({ ...initialValues }))
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const setValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }, [])

  const api = useMemo(() => {
    return {
      values,
      errors,
      submitting,
      setValue,
      setError: (name, message) => setErrors((prev) => ({ ...prev, [name]: message })),
      reset: (nextValues = initialValues) => {
        setValues({ ...nextValues })
        setErrors({})
      },
    }
  }, [errors, initialValues, setValue, submitting, values])

  const onInternalSubmit = useCallback(async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      if (validate) {
        const out = validate(values)
        if (out && Object.keys(out).length > 0) {
          setErrors(out)
          return
        }
      }
      await onSubmit(values)
    } finally {
      setSubmitting(false)
    }
  }, [onSubmit, validate, values])

  return (
    <form className={className || 'form'} onSubmit={onInternalSubmit}>
      {typeof children === 'function' ? children(api) : children}
    </form>
  )
}

export function Field({ label, error, children }) {
  return (
    <label className="label">
      <span>{label}</span>
      {children}
      {error ? <span className="error">{error}</span> : null}
    </label>
  )
}

export function TextInput({ value, onChange, ...props }) {
  return <input className="input" value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...props} />
}

export function SelectInput({ value, onChange, options = [], placeholder = 'Select', ...props }) {
  return (
    <select className="input" value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...props}>
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={String(o.value)} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

export function TextArea({ value, onChange, ...props }) {
  return <textarea className="input" value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...props} />
}
