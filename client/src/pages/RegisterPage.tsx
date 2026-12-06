import { useMutation } from '@tanstack/react-query';
import { ArrowLeftRight } from 'lucide-react';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const HANDLE_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

export function RegisterPage() {
  const { user, setSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ handle?: string; email?: string; password?: string }>({});

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (res) => {
      setSession(res.token, res.user);
      showToast(`Account @${res.user.handle} created! Let's set up your skills.`, 'success');
      navigate('/onboarding', { replace: true });
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Registration failed'), 'error');
    },
  });

  if (user) {
    return <Navigate to={user.onboarding_completed ? '/dashboard' : '/onboarding'} replace />;
  }

  const validate = (): boolean => {
    const next: { handle?: string; email?: string; password?: string } = {};
    const cleanHandle = handle.trim().replace(/^@/, '');
    if (!HANDLE_REGEX.test(cleanHandle)) {
      next.handle = 'Handle must be 3–30 letters, numbers, or underscores';
    }
    if (!email.trim() || !email.includes('@')) {
      next.email = 'Please enter a valid email address';
    }
    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    registerMutation.mutate({
      handle: handle.trim().replace(/^@/, ''),
      email: email.trim(),
      password,
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-surface-muted">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
              <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
            </span>
            SkillSwap <span className="text-primary-600">Africa</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 pt-2">Claim your @handle</h1>
          <p className="text-sm text-slate-600">
            Connect, learn, and mentor entirely inside the platform—no phone numbers required.
          </p>
        </div>

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-handle" className="block text-sm font-semibold text-slate-700 mb-1">
                In-system @handle
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">
                  @
                </span>
                <input
                  id="reg-handle"
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.replace(/^@/, ''))}
                  placeholder="wanjiru_builds"
                  aria-invalid={Boolean(errors.handle)}
                  className="input-field pl-8"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                3–30 letters, numbers, or underscores. Displayed publicly as @{handle || 'handle'}.
              </p>
              {errors.handle && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.handle}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-slate-700 mb-1">
                Email address (private — never shown to other users)
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className="input-field"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                aria-invalid={Boolean(errors.password)}
                className="input-field"
              />
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="btn-primary w-full py-2.5"
            >
              {registerMutation.isPending ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary-700 hover:text-primary-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
