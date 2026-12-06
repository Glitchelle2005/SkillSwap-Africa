import { useMutation } from '@tanstack/react-query';
import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { authApi } from '../api/services';
import { useToast } from '../context/ToastContext';

export function ResetPasswordPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState(() => searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const resetMutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: (res) => {
      showToast(res.message, 'success');
      navigate('/login', { replace: true });
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not reset password'), 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (token.trim().length < 16) {
      setFormError('Please provide a valid password reset token.');
      return;
    }
    if (password.length < 8) {
      setFormError('New password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    resetMutation.mutate({ token: token.trim(), password });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-surface-muted">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xl font-extrabold text-slate-900"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
              <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
            </span>
            SkillSwap <span className="text-primary-600">Africa</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 pt-2">Set a new password</h1>
          <p className="text-sm text-slate-600">
            Reset tokens expire after 1 hour and can only be used once.
          </p>
        </div>

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
              >
                {formError}
              </div>
            )}

            {!searchParams.get('token') && (
              <div>
                <label
                  htmlFor="reset-token"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Reset token
                </label>
                <input
                  id="reset-token"
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token from link..."
                  className="input-field font-mono text-xs"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                New password
              </label>
              <input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                Confirm new password
              </label>
              <input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={resetMutation.isPending}
              className="btn-primary w-full py-2.5"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {resetMutation.isPending ? 'Updating password...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
