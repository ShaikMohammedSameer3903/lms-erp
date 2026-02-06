import { createContext, useContext, useCallback, useState, useRef, useEffect } from 'react'

const ToastContext = createContext(null)

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef({})

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id))
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id])
      delete timersRef.current[id]
    }
  }, [])

  const addToast = useCallback(
    ({ message, type = 'info', duration = 5000, position = 'top-right' }) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
      const newToast = { id, message, type, position }

      setToasts((prevToasts) => {
        // Remove any existing toasts with the same message to prevent duplicates
        const filteredToasts = prevToasts.filter(
          (toast) => toast.message !== message || toast.position !== position
        )
        return [...filteredToasts, newToast]
      })

      if (duration > 0) {
        timersRef.current[id] = setTimeout(() => {
          removeToast(id)
        }, duration)
      }

      return id
    },
    [removeToast]
  )

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach(clearTimeout)
    }
  }, [])

  const toastFunctions = {
    success: (message, options = {}) =>
      addToast({ ...options, message, type: 'success' }),
    error: (message, options = {}) =>
      addToast({ ...options, message, type: 'error' }),
    warning: (message, options = {}) =>
      addToast({ ...options, message, type: 'warning' }),
    info: (message, options = {}) =>
      addToast({ ...options, message, type: 'info' }),
    remove: removeToast,
  }

  return (
    <ToastContext.Provider value={toastFunctions}>
      {children}
      {['top-right', 'top-left', 'bottom-right', 'bottom-left'].map(
        (position) => {
          const positionToasts = toasts.filter((t) => t.position === position)
          if (positionToasts.length === 0) return null

          return (
            <div
              key={position}
              className={`toastStack ${position}`}
            >
              {positionToasts.map((toast) => (
                <ToastItem
                  key={toast.id}
                  toast={toast}
                  onRemove={() => removeToast(toast.id)}
                />
              ))}
            </div>
          )
        }
      )}
    </ToastContext.Provider>
  )
}

const ToastItem = ({ toast, onRemove }) => {
  const { type, message } = toast

  const typeStyles = {
    success: 'toastSuccess',
    error: 'toastError',
    warning: 'toastWarning',
    info: 'toastInfo',
  }

  const iconMap = {
    success: (
      <svg
        className="toastSvg"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        />
      </svg>
    ),
    error: (
      <svg
        className="toastSvg"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
          clipRule="evenodd"
        />
      </svg>
    ),
    warning: (
      <svg
        className="toastSvg"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
    ),
    info: (
      <svg
        className="toastSvg"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h.01a1 1 0 100-2H11v-3a1 1 0 00-1-1H9z"
          clipRule="evenodd"
        />
      </svg>
    ),
  }

  return (
    <div
      className={`toast ${typeStyles[type]}`}
      role="alert"
    >
      <div className="toastInner">
        <div className="toastIcon">{iconMap[type]}</div>
        <div className="toastMessage">{message}</div>
        <button className="toastClose" onClick={onRemove} type="button" aria-label="Close">
          ×
        </button>
      </div>
    </div>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
