import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/layout/Header';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Home from './pages/Home';

/**
 * Application shell.
 *
 * Mounts the toast host that the rest of the app writes to — without it the
 * `toast.*` calls throughout the codebase produced no visible output.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <Header />
      <Home />
      <ToastContainer
        position="top-right"
        autoClose={4000}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </ErrorBoundary>
  );
}
