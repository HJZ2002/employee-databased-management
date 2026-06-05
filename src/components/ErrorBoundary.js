import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log the error to the console for debugging
    console.error('ErrorBoundary caught an error:', error, info);
    this.setState({ error, info });
  }

  render() {
    if (this.state.hasError) {
      const { error, info } = this.state;
      return (
        <div style={{ padding: 24, fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', color: '#333' }}>
          <h1 style={{ color: '#c62828' }}>An error occurred</h1>
          <p>Sorry — the app encountered a problem while rendering. The error details are below:</p>
          <div style={{ background: '#f9f9f9', border: '1px solid #eee', padding: 12, borderRadius: 6, marginTop: 12 }}>
            <strong>Error:</strong>
            <pre style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{error && error.toString()}</pre>
            {info && info.componentStack && (
              <details style={{ marginTop: 8 }}>
                <summary>Component stack</summary>
                <pre style={{ whiteSpace: 'pre-wrap' }}>{info.componentStack}</pre>
              </details>
            )}
          </div>
          <p style={{ marginTop: 16 }}>Open the browser console (F12 → Console) and paste the error here so I can help fix it.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
