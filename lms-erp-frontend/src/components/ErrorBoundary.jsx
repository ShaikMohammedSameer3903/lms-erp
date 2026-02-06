import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    // You can log the error to an error reporting service here
    // logErrorToService(error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 18 }}>
          <div className="card" style={{ maxWidth: 520, width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 44, marginBottom: 10, color: 'var(--danger)' }}>⚠️</div>
              <h1 style={{ margin: 0, marginBottom: 6 }}>
                Something went wrong
              </h1>
              <p style={{ marginTop: 0, color: 'var(--muted)' }}>
                We're sorry, but an unexpected error occurred. Our team has been notified.
              </p>
              <div style={{ background: 'rgba(239, 68, 68, 0.08)', padding: 12, borderRadius: 12, textAlign: 'left', margin: '14px 0' }}>
                <div style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', color: 'var(--danger)', fontSize: 13 }}>
                  {this.state.error?.message || 'Unknown error'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => window.location.reload()}
                  className="btn btnPrimary"
                >
                  Reload Page
                </button>
                <button
                  onClick={() => window.location.href = '/'}
                  className="btn"
                >
                  Go to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
