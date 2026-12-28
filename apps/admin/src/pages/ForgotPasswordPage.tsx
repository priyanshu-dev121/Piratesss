import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      setMessage(res.message);
    } catch (err) {
      setError((err as Error).message || 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4">
      <div className="w-full max-w-md border border-hairline bg-slatebase p-8">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-pewter hover:text-mist"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-tidal" />
          <span>Back to Login</span>
        </Link>
        <h1 className="font-display text-2xl font-medium text-mist">Reset Password</h1>
        <p className="mt-2 text-sm text-pewter">
          Enter your administrator email. If an active account matches, a single-use reset link
          will be dispatched.
        </p>

        {message && (
          <div className="mt-5 border border-tidal/40 bg-tidal/10 px-4 py-3 text-xs text-mist">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-5 border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="admin-label">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="admin-input"
            />
          </div>
          <button type="submit" disabled={loading} className="admin-btn-primary w-full py-3">
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span>Send Reset Link</span>}
          </button>
        </form>
      </div>
    </div>
  );
};
