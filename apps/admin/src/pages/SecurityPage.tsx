import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Download, Loader2, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:5000/api';

interface BackupStatus {
  atlasNote: string;
  lastManualExportAt: string | null;
  counts: Record<string, number>;
}

export const SecurityPage: React.FC = () => {
  const { user, refreshSession } = useAuth();
  const [qrUrl, setQrUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [disablePassword, setDisablePassword] = useState('');
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null);

  useEffect(() => {
    if (user?.role === 'SUPER_ADMIN') {
      apiRequest<BackupStatus>('/admin/backups/status')
        .then(setBackupStatus)
        .catch(() => setBackupStatus(null));
    }
  }, [user?.role]);

  const start2FA = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiRequest<{ qrDataUrl: string; secret: string }>('/auth/2fa/setup', {
        method: 'POST',
      });
      setQrUrl(res.qrDataUrl);
      setSecret(res.secret);
    } catch (err) {
      setMsg({ kind: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const confirm2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiRequest<{ recoveryCodes: string[]; message: string }>(
        '/auth/2fa/verify-setup',
        {
          method: 'POST',
          body: JSON.stringify({ code: code.trim() }),
        }
      );
      setRecoveryCodes(res.recoveryCodes);
      setQrUrl('');
      setSecret('');
      setCode('');
      setMsg({ kind: 'ok', text: res.message });
      await refreshSession();
    } catch (err) {
      setMsg({ kind: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const disable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiRequest<{ message: string }>('/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ password: disablePassword }),
      });
      setDisablePassword('');
      setMsg({ kind: 'ok', text: res.message });
      await refreshSession();
    } catch (err) {
      setMsg({ kind: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiRequest<{ message: string }>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(pwdForm),
      });
      setPwdForm({ currentPassword: '', newPassword: '' });
      setMsg({ kind: 'ok', text: res.message });
    } catch (err) {
      setMsg({ kind: 'err', text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
          Account &amp; Recovery
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">
          Security &amp; Account
        </h1>
      </div>

      {msg && (
        <div
          className={`flex items-center gap-2 border px-4 py-3 text-xs ${
            msg.kind === 'ok'
              ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
              : 'border-red-400/30 bg-red-500/10 text-red-200'
          }`}
        >
          {msg.kind === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* TOTP Two-Factor Authentication */}
      <div className="admin-card space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-tidal" />
            <div>
              <h2 className="font-display text-xl text-mist">Two-Factor Authentication (TOTP)</h2>
              <p className="text-xs text-pewter">
                Status:{' '}
                <strong className={user?.twoFactorEnabled ? 'text-emerald-300' : 'text-pewter'}>
                  {user?.twoFactorEnabled ? 'Enabled' : 'Not Configured (Optional)'}
                </strong>
              </p>
            </div>
          </div>

          {!user?.twoFactorEnabled && !qrUrl && (
            <button type="button" onClick={start2FA} disabled={busy} className="admin-btn-primary">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span>Enable 2FA</span>}
            </button>
          )}
        </div>

        {qrUrl && (
          <form onSubmit={confirm2FA} className="grid grid-cols-1 gap-6 border-t border-hairline pt-5 sm:grid-cols-2">
            <div className="flex flex-col items-center justify-center border border-hairline bg-white p-4">
              <img src={qrUrl} alt="2FA QR Code" className="h-48 w-48" />
            </div>
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-pewter">
                Scan with Google Authenticator, 1Password, or Authy. Manual key:
              </p>
              <code className="block break-all border border-hairline bg-obsidian px-3 py-2 font-mono text-xs text-tidal">
                {secret}
              </code>
              <div>
                <label className="admin-label">6-Digit Verification Code</label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  className="admin-input font-mono tracking-[0.2em]"
                />
              </div>
              <button type="submit" disabled={busy} className="admin-btn-primary w-full">
                Verify &amp; Activate
              </button>
            </div>
          </form>
        )}

        {recoveryCodes.length > 0 && (
          <div className="border border-tidal/40 bg-obsidian/70 p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
              Single-Use Recovery Codes — Save Now (Not Shown Again)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs text-mist sm:grid-cols-4">
              {recoveryCodes.map((rc) => (
                <span key={rc} className="border border-hairline bg-slatebase px-2.5 py-1.5 text-center">
                  {rc}
                </span>
              ))}
            </div>
          </div>
        )}

        {user?.twoFactorEnabled && (
          <form onSubmit={disable2FA} className="flex flex-col gap-3 border-t border-hairline pt-5 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="admin-label">Current Password to Disable 2FA</label>
              <input
                type="password"
                required
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                className="admin-input"
              />
            </div>
            <button type="submit" disabled={busy} className="admin-btn-secondary">
              Disable 2FA
            </button>
          </form>
        )}
      </div>

      {/* Password Change */}
      <form onSubmit={handlePasswordChange} className="admin-card space-y-4 p-6">
        <h2 className="font-display text-xl text-mist">Change Password</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="admin-label">Current Password</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">New Password (10+ characters)</label>
            <input
              type="password"
              required
              minLength={10}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="admin-input"
            />
          </div>
        </div>
        <button type="submit" disabled={busy} className="admin-btn-primary">
          Update Password
        </button>
      </form>

      {/* Super Admin Backup & Recovery Exports */}
      {user?.role === 'SUPER_ADMIN' && backupStatus && (
        <div className="admin-card space-y-5 p-6">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-tidal" />
            <div>
              <h2 className="font-display text-xl text-mist">Backup &amp; Asset Inventory</h2>
              <p className="text-xs text-pewter">
                Last manual export:{' '}
                {backupStatus.lastManualExportAt
                  ? new Date(backupStatus.lastManualExportAt).toLocaleString()
                  : 'Never'}
              </p>
            </div>
          </div>

          <p className="border border-hairline bg-obsidian/50 p-4 text-xs leading-relaxed text-pewter">
            {backupStatus.atlasNote}
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href={`${API_BASE}/admin/backups/export`}
              className="admin-btn-primary"
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export MongoDB JSON Backup</span>
            </a>
            <a
              href={`${API_BASE}/admin/backups/assets`}
              className="admin-btn-secondary"
              target="_blank"
              rel="noreferrer"
            >
              <Download className="h-3.5 w-3.5 text-tidal" />
              <span>Export Cloudinary Asset Inventory</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
