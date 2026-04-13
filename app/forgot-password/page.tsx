'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';

type Step = 'email' | 'code' | 'reset' | 'done';

const API = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') ?? 'http://localhost:8000';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');

  // Shared state across steps
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ── Step 1: Send email ──────────────────────────────────────────────────
  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await axios.post(`${API}/api/auth/forgot-password/`, { email });
      setStep('code');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message :
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Request failed';
      setError(msg);
    } finally { setLoading(false); }
  };

  // ── Step 2: Verify 6-digit code ─────────────────────────────────────────
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/auth/verify-reset-code/`, { email, code });
      setResetToken(data.reset_token);
      setStep('reset');
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail ?? 'Invalid or expired code.');
    } finally { setLoading(false); }
  };

  // ── Step 3: Set new password ────────────────────────────────────────────
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await axios.post(`${API}/api/auth/reset-password/`, {
        reset_token: resetToken,
        new_password: newPassword,
      });
      setStep('done');
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail ?? 'Reset failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">📚</span>
          </div>
          <h1 className="text-2xl font-bold text-white">BookGen</h1>
          <p className="text-slate-400 text-sm mt-1">Password Reset</p>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {(['email', 'code', 'reset'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step === s ? 'bg-blue-600 text-white shadow-lg scale-110'
                  : (i < ['email','code','reset'].indexOf(step)) ? 'bg-green-500 text-white'
                  : 'bg-slate-700 text-slate-400'
              }`}>
                {i < ['email','code','reset'].indexOf(step) ? '✓' : i + 1}
              </div>
              {i < 2 && <div className={`w-8 h-0.5 ${i < ['email','code','reset'].indexOf(step) ? 'bg-green-500' : 'bg-slate-700'}`} />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">

          {/* ── Step 1 ── */}
          {step === 'email' && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Forgot your password?</h2>
              <p className="text-sm text-gray-500 mb-5">
                Enter your email address and we&apos;ll send you a 6-digit reset code.
              </p>
              <form onSubmit={handleSendEmail} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input
                    type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com" required autoFocus
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {error && <ErrorBox msg={error} />}
                <button type="submit" disabled={loading}
                  className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors text-sm">
                  {loading ? 'Sending code…' : 'Send Reset Code'}
                </button>
              </form>
            </>
          )}

          {/* ── Step 2 ── */}
          {step === 'code' && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Enter your code</h2>
              <p className="text-sm text-gray-500 mb-1">
                We sent a 6-digit code to
              </p>
              <p className="text-sm font-semibold text-blue-600 mb-5">{email}</p>
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">6-Digit Code</label>
                  <input
                    type="text" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000" maxLength={6} required autoFocus
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-2xl font-mono tracking-[0.4em] text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1.5 text-center">Code expires in 15 minutes</p>
                </div>
                {error && <ErrorBox msg={error} />}
                <button type="submit" disabled={loading || code.length !== 6}
                  className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors text-sm">
                  {loading ? 'Verifying…' : 'Verify Code'}
                </button>
              </form>
              <button onClick={() => { setStep('email'); setError(''); setCode(''); }}
                className="w-full mt-3 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                ← Use a different email
              </button>
            </>
          )}

          {/* ── Step 3 ── */}
          {step === 'reset' && (
            <>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Set new password</h2>
              <p className="text-sm text-gray-500 mb-5">Choose a strong password (min 8 characters).</p>
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                  <input
                    type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters" required autoFocus minLength={8}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                  <input
                    type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password" required
                    className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      confirmPassword && newPassword !== confirmPassword ? 'border-red-400' : 'border-gray-300'
                    }`}
                  />
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                  )}
                </div>
                {/* Password strength indicator */}
                {newPassword && <StrengthBar password={newPassword} />}
                {error && <ErrorBox msg={error} />}
                <button type="submit" disabled={loading || newPassword !== confirmPassword || newPassword.length < 8}
                  className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors text-sm">
                  {loading ? 'Saving…' : 'Set New Password'}
                </button>
              </form>
            </>
          )}

          {/* ── Done ── */}
          {step === 'done' && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                ✅
              </div>
              <h2 className="text-lg font-bold text-gray-900 mb-2">Password Updated!</h2>
              <p className="text-sm text-gray-500 mb-6">
                Your password has been reset successfully. You can now sign in with your new password.
              </p>
              <button onClick={() => router.push('/login')}
                className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm">
                Go to Sign In →
              </button>
            </div>
          )}
        </div>

        {/* Back to login */}
        {step !== 'done' && (
          <p className="text-center mt-5">
            <Link href="/login" className="text-slate-400 hover:text-slate-200 text-sm transition-colors">
              ← Back to Sign In
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
      {msg}
    </div>
  );
}

function StrengthBar({ password }: { password: string }) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-blue-400', 'bg-green-500'];

  return (
    <div>
      <div className="flex gap-1 mb-1">
        {[0,1,2,3,4].map((i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < score ? colors[score - 1] : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className={`text-xs ${score <= 1 ? 'text-red-500' : score <= 2 ? 'text-orange-500' : score <= 3 ? 'text-yellow-600' : 'text-green-600'}`}>
        {labels[Math.max(0, score - 1)]} password
      </p>
    </div>
  );
}
