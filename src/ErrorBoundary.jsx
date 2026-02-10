import React from 'react'

/**
 * ErrorBoundary component to catch and display React rendering errors gracefully
 * Prevents the entire app from crashing due to a single component error
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] caught error:', error)
    console.error('[ErrorBoundary] error info:', errorInfo)
    this.setState({
      error,
      errorInfo,
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            maxWidth: '980px',
            margin: '0 auto',
            padding: '28px',
            fontFamily: 'Inter, system-ui, sans-serif',
            color: '#e6eef8',
            background: 'linear-gradient(180deg, #051027 0%, #07102a 60%, #071028 100%)',
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, rgba(7,16,40,1), rgba(8,18,46,1))',
              border: '1px solid rgba(255,255,255,0.04)',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '500px',
              boxShadow: '0 10px 30px rgba(2,6,23,0.6)',
            }}
          >
            <h1 style={{ margin: '0 0 16px', fontSize: '20px', color: '#ff6b6b' }}>
              ⚠️ Error en la aplicación
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
              Algo salió mal mientras rendérizaba la interfaz. Por favor, recarga la página (F5 o Cmd+R).
            </p>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  padding: '12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  marginTop: '12px',
                }}
              >
                <summary style={{ cursor: 'pointer', marginBottom: '8px', fontWeight: 600 }}>
                  Detalles técnicos
                </summary>
                <pre
                  style={{
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word',
                    fontSize: '11px',
                    maxHeight: '200px',
                    overflow: 'auto',
                  }}
                >
                  {this.state.error.toString()}
                  {'\n\n'}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: '16px',
                padding: '10px 16px',
                background: 'linear-gradient(90deg, #7c3aed, #06b6d4)',
                border: 'none',
                color: 'white',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              Recargar página
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
