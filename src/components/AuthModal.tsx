import React, { useState } from 'react';
import { 
  ShieldCheck, 
  X, 
  Key, 
  User as UserIcon, 
  Mail, 
  Lock, 
  Check, 
  Copy, 
  Code,
  ShieldAlert
} from 'lucide-react';
import { User, UserRole, UITheme } from '../types';
import { DEMO_USERS } from '../utils/storage';
import { decodeJwtPayload, generateJwtToken } from '../utils/formatters';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onSelectUser: (user: User) => void;
  currentTheme: UITheme;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSelectUser,
  currentTheme,
}) => {
  const [activeTab, setActiveTab] = useState<'demo' | 'token_inspector'>('demo');
  const [copiedToken, setCopiedToken] = useState(false);

  if (!isOpen) return null;

  const currentToken = currentUser.token || generateJwtToken(currentUser);
  const decodedPayload = decodeJwtPayload(currentToken);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const handleSwitchDemoUser = (demoUser: User) => {
    const userWithToken: User = {
      ...demoUser,
      token: generateJwtToken(demoUser),
    };
    onSelectUser(userWithToken);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className={`relative w-full max-w-xl rounded-2xl border shadow-2xl transition-all overflow-hidden ${
        currentTheme.isDark
          ? 'bg-slate-900 border-slate-800 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Autentikasi JWT & Role Access
              </h3>
              <p className="text-[11px] text-slate-400">
                JSON Web Token (RFC 7519) dengan enkripsi role & payload
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-6 pt-4 flex gap-2 border-b border-slate-100 dark:border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('demo')}
            className={`pb-2.5 font-medium border-b-2 transition-colors ${
              activeTab === 'demo'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Pilih Akun Demo (Role Switch)
          </button>
          <button
            onClick={() => setActiveTab('token_inspector')}
            className={`pb-2.5 font-medium border-b-2 transition-colors ${
              activeTab === 'token_inspector'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Inspeksi Payload JWT Aktif
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'demo' ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pilih profil pengguna untuk mensimulasikan otorisasi level pengguna di sistem:
              </p>

              <div className="space-y-2.5">
                {DEMO_USERS.map((u) => {
                  const isCurrent = currentUser.id === u.id;
                  const roleBadge = 
                    u.role === 'super_admin' ? 'Super Admin (Full Akses CRUD, Tarif & Hapus)' :
                    u.role === 'staff_operator' ? 'Staff Operator (CRUD Booking & Check-in)' :
                    'Customer / Member (Lihat Jadwal & Self Booking)';

                  return (
                    <div
                      key={u.id}
                      onClick={() => handleSwitchDemoUser(u)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        isCurrent
                          ? currentTheme.isDark 
                            ? 'bg-indigo-950/40 border-indigo-500 text-indigo-300' 
                            : 'bg-indigo-50/70 border-indigo-500 text-indigo-950'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-800 text-white dark:bg-cyan-500 dark:text-slate-950 flex items-center justify-center font-bold text-xs">
                          {u.avatarInitials}
                        </div>
                        <div>
                          <div className="font-bold text-xs flex items-center gap-2">
                            <span>{u.name}</span>
                            {isCurrent && <span className="text-[10px] text-emerald-600 font-semibold font-mono">● AKTIF</span>}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                          <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                            {roleBadge}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          isCurrent 
                            ? 'bg-indigo-600 text-white' 
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isCurrent ? 'Sedang Dipakai' : 'Gunakan Akun Ini'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
                Token JWT di-generate menggunakan algoritma HMAC-SHA256 (HS256) dengan klaim standar `sub`, `role`, `email`, dan `exp`.
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Raw Bearer Token:</span>
                  <button
                    onClick={handleCopy}
                    className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 text-[11px]"
                  >
                    {copiedToken ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedToken ? 'Tersalin' : 'Salin Token'}</span>
                  </button>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 font-mono text-[11px] text-emerald-400 break-all border border-slate-800 max-h-24 overflow-y-auto">
                  {currentToken}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                  Decoded Payload Claims:
                </div>
                <div className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-slate-200 border border-slate-800">
                  <pre className="text-[11px] leading-relaxed overflow-x-auto">
                    {JSON.stringify(decodedPayload, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="text-[11px] text-slate-400">
                Backend Go memverifikasi Authorization Header `Bearer &lt;token&gt;` pada setiap request API yang dilindungi.
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
