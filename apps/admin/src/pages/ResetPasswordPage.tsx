import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { apiRequest } from '../lib/api';

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setMessage(res.message);
    } catch (err) {
      setError((err as Error).message || 'Reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4">
      <div className="w-full max-w-md border border-hairline bg-slatebase p-8">
        <h1 className="font-display text-2xl font-medium text-mist">Set New Password</h1>
        {!token && (
          <div className="mt-4 border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            Missing reset token in URL.
          </div>
        )}
        {message && (
          <div className="mt-4 space-y-3 border border-tidal/40 bg-tidal/10 px-4 py-3 text-xs text-mist">
            <p>{message}</p>
            <Link to="/login" className="inline-block underline">
              Proceed to sign in
            </Link>
          </div>
        )}
        {error && (
          <div className="mt-4 border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="admin-label">New Password (min 10 chars)</label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Confirm Password</label>
            <input
              type="password"
              required
              minLength={10}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="admin-input"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !token}
            className="admin-btn-primary w-full py-3"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span>Update Password</span>}
          </button>
        </form>
      </div>
    </div>
  );
};
