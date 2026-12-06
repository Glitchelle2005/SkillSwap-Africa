import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-muted">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="card max-w-md w-full p-8 text-center space-y-4">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-primary-600">
            Error 404
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">Page not found</h1>
          <p className="text-sm text-slate-600">
            The page you are looking for does not exist or may have moved.
          </p>
          <div className="pt-2">
            <Link to="/" className="btn-primary">
              Return Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
