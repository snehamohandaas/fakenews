import { Component } from 'react';

/**
 * Catches render-time errors so a component fault shows a message instead of
 * blanking the page.
 *
 * Must remain a class: React exposes no hook equivalent of
 * `componentDidCatch`.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Replace with a reporting service (Sentry, etc.) in production.
    console.error('Unhandled UI error:', error, errorInfo);
  }

  render() {
    const { hasError } = this.state;
    const { children } = this.props;

    if (!hasError) {
      return children;
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 px-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800">Something went wrong</h1>
        <p className="text-gray-500">
          The page ran into an unexpected error. Reloading usually fixes it.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-6 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
        >
          Reload page
        </button>
      </div>
    );
  }
}
