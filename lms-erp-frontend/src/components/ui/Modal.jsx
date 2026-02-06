import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export function Modal({
  isOpen = false,
  onClose,
  title,
  children,
  size = 'md',
  footer,
  closeOnClickOutside = true,
  closeOnEsc = true,
}) {
  const modalRef = useRef(null)
  const portalRoot = document.getElementById('modal-root')
  
  if (!portalRoot) {
    const el = document.createElement('div')
    el.id = 'modal-root'
    document.body.appendChild(el)
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && closeOnEsc) {
        onClose?.()
      }
    }

    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleKeyDown)
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose, closeOnEsc])

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && closeOnClickOutside) {
      onClose?.()
    }
  }

  const sizeClasses = {
    sm: 'modalSm',
    md: 'modalMd',
    lg: 'modalLg',
    xl: 'modalXl',
    full: 'modalFull',
  }

  if (!isOpen) return null

  return createPortal(
    <div
      className="modalOverlay"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
      onClick={handleBackdropClick}
    >
      <div ref={modalRef} className={`modalCard ${sizeClasses[size]}`}>
        {title ? (
          <div className="modalHeader">
            <div className="modalTitle" id="modal-title">{title}</div>
            <button type="button" className="modalClose" onClick={onClose} aria-label="Close">×</button>
          </div>
        ) : null}

        <div className="modalBody">{children}</div>

        {footer ? <div className="modalFooter">{footer}</div> : null}
      </div>
    </div>,
    document.getElementById('modal-root') || document.body
  )
}

// Confirmation Modal
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  isLoading = false,
}) {
  const variantClasses = {
    danger: 'btnDanger',
    primary: 'btnPrimary',
    success: 'btnSuccess',
    warning: 'btnWarning',
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="modalText">{message}</div>
      <div className="modalActions">
        <button
          type="button"
          className={`btn ${variantClasses[variant]}`}
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? 'Processing...' : confirmText}
        </button>
        <button
          type="button"
          className="btn"
          onClick={onClose}
          disabled={isLoading}
        >
          {cancelText}
        </button>
      </div>
    </Modal>
  )
}
