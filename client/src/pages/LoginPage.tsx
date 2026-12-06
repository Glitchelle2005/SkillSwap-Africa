import { useMutation } from '@tanstack/react-query';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { user, setSession } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (res) => {
      setSession(res.token, res.user);
      showToast(`Welcome back, @${res.user.handle}!`, 'success');
      navigate(res.user.onboarding_completed ? '/dashboard' : '/onboarding', { replace: true });
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Invalid credentials'), 'error');
    },
  });

  if (user) {
    return <Navigate to={user.onboarding_completed ? '/dashboard' : '/onboarding'} replace />;
  }

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = 'Please enter your email or @handle';
    if (!password) errors.password = 'Please enter your password';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    loginMutation.mutate({ email: email.trim(), password });
  };

  const fillDemo = (demoHandle: string, demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setFieldErrors({});
    showToast(`Filled demo credentials for @${demoHandle}`, 'info');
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
          <h1 className="text-2xl font-extrabold text-slate-900 pt-2">Welcome back</h1>
          <p className="text-sm text-slate-600">Sign in to continue your skill swaps and learning path</p>
        </div>

        <div className="card p-6 sm:p-8 space-y-5">
          {/* Quick Demo Fill */}
          <div className="rounded-xl bg-amber-50/90 border border-primary-200 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary-800">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Try a pre-populated demo account (Password123!)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('amina_dev', 'amina@demo.skillswap.africa')}
                className="rounded-lg bg-white border border-primary-200 px-2.5 py-1 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
              >
                @amina_dev (Frontend)
              </button>
              <button
                type="button"
                onClick={() => fillDemo('kwame_backend', 'kwame@demo.skillswap.africa')}
                className="rounded-lg bg-white border border-primary-200 px-2.5 py-1 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
              >
                @kwame_backend (Node/SQL)
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-1">
                Email or @handle
              </label>
              <input
                id="login-email"
                type="text"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="amina@demo.skillswap.africa or @amina_dev"
                aria-invalid={Boolean(fieldErrors.email)}
                className="input-field"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary-700 hover:text-primary-800"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                aria-invalid={Boolean(fieldErrors.password)}
                className="input-field"
              />
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full py-2.5"
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600">
          New to SkillSwap Africa?{' '}
          <Link to="/register" className="font-bold text-primary-700 hover:text-primary-800">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
