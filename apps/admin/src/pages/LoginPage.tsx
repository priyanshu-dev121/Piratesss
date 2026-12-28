import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import piratesFullLogoUrl from '../assets/logos/pirates-logo-full.png';

export const LoginPage: React.FC = () => {
  const { login, verifyLogin2FA } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (res.requires2FA && res.challengeToken) {
        setChallengeToken(res.challengeToken);
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError((err as Error).message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handle2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await verifyLogin2FA(challengeToken, totpCode.trim());
      navigate('/', { replace: true });
    } catch (err) {
      setError((err as Error).message || 'Invalid verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-obsidian px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sea via-tidal to-brass"
      />
      <div
        aria-hidden="true"
        className="admin-film-grain pointer-events-none absolute inset-0 opacity-[0.035]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 42% at 75% 24%, rgba(90,162,168,0.14), transparent 65%), radial-gradient(ellipse 42% 40% at 24% 80%, rgba(200,169,120,0.11), transparent 64%)',
        }}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-slatebase/92 p-8 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md sm:p-10">
        <span className="pointer-events-none absolute -left-[1px] -top-[1px] h-3 w-3 rounded-tl-2xl border-l border-t border-brass/70" />
        <span className="pointer-events-none absolute -right-[1px] -top-[1px] h-3 w-3 rounded-tr-2xl border-r border-t border-sea/70" />
        <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] h-3 w-3 rounded-bl-2xl border-b border-l border-sea/70" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] h-3 w-3 rounded-br-2xl border-b border-r border-brass/70" />
        <div className="mb-8 flex flex-col items-center text-center">
          <img
            src={piratesFullLogoUrl}
            alt="Pirates Esports"
            className="h-24 w-auto object-contain"
          />
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-brass/30 bg-brass/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
            {challengeToken ? <ShieldCheck className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
            <span>{challengeToken ? 'Two-Factor Check' : 'Private Control Centre'}</span>
          </div>
          <p className="mt-3 text-xs text-pewter">
            {challengeToken
              ? 'Enter the 6-digit code from your authenticator app or a recovery code.'
              : 'Authorised Pirates Esports personnel only. Public registration is disabled.'}
          </p>
        </div>

        {error && (
          <div className="mb-5 border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {!challengeToken ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="admin-label">
                Administrator Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@piratesesports.com"
                className="admin-input"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="admin-label mb-0">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal hover:text-mist"
                >
                  Forgot?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="admin-input"
              />
            </div>

            <button type="submit" disabled={submitting} className="admin-btn-primary w-full py-3">
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Verifying…</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handle2FA} className="space-y-5">
            <div>
              <label htmlFor="totp" className="admin-label">
                Authenticator / Recovery Code
              </label>
              <input
                id="totp"
                type="text"
                autoComplete="one-time-code"
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456 or XXXXX-XXXXX"
                className="admin-input text-center font-mono tracking-[0.2em]"
              />
            </div>
            <button type="submit" disabled={submitting} className="admin-btn-primary w-full py-3">
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span>Verify &amp; Enter</span>}
            </button>
            <button
              type="button"
              onClick={() => {
                setChallengeToken('');
                setTotpCode('');
                setError('');
              }}
              className="w-full font-mono text-[10px] uppercase tracking-[0.2em] text-pewter hover:text-mist"
            >
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
