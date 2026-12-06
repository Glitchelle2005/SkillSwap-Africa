import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowLeftRight, KeyRound } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../api/client';
import { authApi } from '../api/services';
import { useToast } from '../context/ToastContext';

export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    message: string;
    reset_link?: string;
    reset_token?: string;
  } | null>(null);

  const forgotMutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (res) => {
      setSubmittedResult(res);
      showToast('Reset instructions generated', 'success');
    },
    onError: (err) => {
      showToast(extractErrorMessage(err, 'Could not process request'), 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setEmailError('Please enter a valid email address');
      return;
    }
    setEmailError(null);
    forgotMutation.mutate(email.trim());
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
          <h1 className="text-2xl font-extrabold text-slate-900 pt-2">Reset your password</h1>
          <p className="text-sm text-slate-600">
            Enter your account email to generate a single-use, 1-hour reset link.
          </p>
        </div>

        <div className="card p-6 sm:p-8 space-y-5">
          {submittedResult ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-secondary-50 border border-secondary-200 p-4 text-sm text-secondary-900 leading-relaxed">
                {submittedResult.message}
              </div>

              {submittedResult.reset_token ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-xs text-amber-900">
                  <p className="font-extrabold flex items-center gap-1.5">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    Development Mode Preview Link:
                  </p>
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(submittedResult.reset_token)}`}
                    className="btn-primary w-full justify-center text-xs"
                  >
                    Open Reset Password Form
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Check the API server console logs for your generated reset link, or open{' '}
                  <Link to="/reset-password" className="font-bold text-primary-700 underline">
                    /reset-password
                  </Link>{' '}
                  with your token.
                </p>
              )}

              <button
                type="button"
                onClick={() => setSubmittedResult(null)}
                className="btn-outline w-full text-xs"
              >
                Try another email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Account email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(emailError)}
                  className="input-field"
                />
                {emailError && (
                  <p className="mt-1 text-xs font-medium text-red-600">{emailError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={forgotMutation.isPending}
                className="btn-primary w-full py-2.5"
              >
                {forgotMutation.isPending ? 'Generating link...' : 'Send Reset Link'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-slate-600">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-bold text-primary-700 hover:text-primary-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
