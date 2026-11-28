import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import {
  User,
  Key,
  LogIn,
  X,
  Shield,
  ShieldCheck,
  Scale,
  Smartphone,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { RoleType } from '../types';
import { GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface LoginModalProps {
  targetRole?: RoleType | null;
  onClose: () => void;
  onSuccess: (role: RoleType) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ targetRole: initialRole, onClose, onSuccess }) => {
  const { login } = useApp();
  const [selectedRole, setSelectedRole] = useState<RoleType | null>(initialRole || null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const getDefaultUsername = (role: RoleType | null) => {
    if (role === 'SUPER_ADMIN') return 'superadmin';
    if (role === 'OWNER') return 'owner';
    if (role === 'ADMIN1') return 'admin1';
    if (role === 'ADMIN2') return 'admin2';
    return '';
  };

  const getDefaultPassword = (role: RoleType | null) => {
    if (role === 'SUPER_ADMIN') return 'super123';
    if (role === 'OWNER') return 'owner123';
    if (role === 'ADMIN1') return 'admin123';
    if (role === 'ADMIN2') return 'admin234';
    return '';
  };

  const [username, setUsername] = useState<string>(getDefaultUsername(initialRole || null));
  const [password, setPassword] = useState<string>(getDefaultPassword(initialRole || null));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectRole = (role: RoleType) => {
    setSelectedRole(role);
    setUsername(getDefaultUsername(role));
    setPassword(getDefaultPassword(role));
    setErrorMsg(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedRole) {
      setErrorMsg('Silakan pilih peran staf terlebih dahulu.');
      return;
    }

    const success = login(username, password, selectedRole);
    if (success) {
      onSuccess(selectedRole);
    } else {
      setErrorMsg('Username atau Password salah untuk peran ini.');
    }
  };

  const roles: Array<{
    role: RoleType;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    chipBg: string;
    chipInk: string;
  }> = [
    {
      role: 'SUPER_ADMIN',
      title: 'Super Admin (Akses Penuh + Pajak)',
      subtitle: 'Seluruh konsol operasional dan neraca SAK EMKM',
      icon: ShieldCheck,
      chipBg: '#f3e8ff',
      chipInk: '#8200db',
    },
    {
      role: 'OWNER',
      title: '1. Kasir Utama & Keuangan Owner',
      subtitle: 'Penetapan harga gabah H-1 dan approval transfer BCA',
      icon: Shield,
      chipBg: '#ffe747',
      chipInk: '#1d1d1c',
    },
    {
      role: 'ADMIN1',
      title: '2. Pos Timbangan & Kasir Kecil',
      subtitle: 'Penimbangan RS-232, kas kecil, DO, dan buffer cor',
      icon: Scale,
      chipBg: '#dcfce7',
      chipInk: '#007a2e',
    },
    {
      role: 'ADMIN2',
      title: '3. Gudang & Produksi Milling',
      subtitle: 'Rencana cor stapel, stok sak, limbah, dan tally truk',
      icon: Smartphone,
      chipBg: '#ffedd5',
      chipInk: '#eb6928',
    },
  ];

  return (
    <div
      className="fixed inset-0 bg-[#190922]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Autentikasi Staf PP Bumi Mas"
    >
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="bg-erp-surface text-erp-strong rounded-[16px] max-w-md w-full p-6 sm:p-7 space-y-5 border border-erp-line shadow-pf-card relative my-auto max-h-[92vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center border-b border-erp-line pb-4">
          <div className="flex items-center gap-3">
            <GajahOlingSeal className="w-10 h-10" />
            <div>
              <h3 className="font-serif text-[28px] font-normal leading-[1.2] tracking-[-0.01em] text-erp-strong">
                {selectedRole ? 'Autentikasi Staf' : 'Pilih Peran Staf'}
              </h3>
              <p className="text-xs font-mono text-erp-muted">pp bumi mas · srono</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onClose}
            aria-label="Tutup dialog login"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-[var(--status-danger-bg)] text-[var(--status-danger)] text-xs rounded-[12px] flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!selectedRole ? (
          <div className="space-y-3">
            <p className="text-xs text-erp-muted">
              Pilih peran operasional Anda untuk masuk ke ruang kerja ERP:
            </p>

            <div className="grid grid-cols-1 gap-2.5">
              {roles.map((r) => {
                const IconComp = r.icon;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => handleSelectRole(r.role)}
                    className="group bg-erp-canvas hover:bg-erp-subtle p-3.5 rounded-[12px] border border-erp-line transition flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-[12px] flex items-center justify-center shrink-0"
                        style={{ backgroundColor: r.chipBg, color: r.chipInk }}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-xs sm:text-sm text-erp-strong truncate">{r.title}</h4>
                        <p className="text-[11px] text-erp-muted truncate">{r.subtitle}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-erp-muted group-hover:text-erp-strong shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="flex items-center justify-between bg-erp-subtle p-3 rounded-[12px] border border-erp-line">
              <div className="flex items-center gap-2">
                {selectedRole === 'SUPER_ADMIN' && <ShieldCheck className="w-4 h-4 text-[#8200db]" />}
                {selectedRole === 'OWNER' && <Shield className="w-4 h-4 text-[#eb6928]" />}
                {selectedRole === 'ADMIN1' && <Scale className="w-4 h-4 text-[#00a63e]" />}
                {selectedRole === 'ADMIN2' && <Smartphone className="w-4 h-4 text-[#2c91af]" />}
                <span className="font-semibold text-xs text-erp-strong">
                  Peran:{' '}
                  {selectedRole === 'SUPER_ADMIN'
                    ? 'Super Admin'
                    : selectedRole === 'OWNER'
                    ? 'Owner (Pemilik)'
                    : selectedRole === 'ADMIN1'
                    ? 'Admin 1 (Kantor)'
                    : 'Admin 2 (Produksi)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="text-xs font-medium text-[#8200db] dark:text-[#dab2ff] underline underline-offset-4 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ganti Peran</span>
              </button>
            </div>

            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold text-erp-strong mb-1.5">
                Username Pengguna
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-erp-muted pointer-events-none" />
                <Input
                  id="login-username"
                  type="text"
                  required
                  placeholder="Masukkan username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-erp-strong mb-1.5">
                Password Kunci Akses
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-erp-muted pointer-events-none" />
                <Input
                  id="login-password"
                  type="password"
                  required
                  placeholder="Masukkan password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="bg-erp-subtle p-3 rounded-[12px] border border-erp-line text-[11px] space-y-2 text-erp-muted">
              <span className="font-semibold text-erp-strong block">Akun Demo Operasional:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedRole === 'SUPER_ADMIN' && (
                  <Button
                    type="button"
                    variant="gold"
                    size="sm"
                    onClick={() => {
                      setUsername('superadmin');
                      setPassword('super123');
                    }}
                    className="min-h-[34px] text-[11px]"
                  >
                    Isi superadmin / super123
                  </Button>
                )}
                {selectedRole === 'OWNER' && (
                  <Button
                    type="button"
                    variant="gold"
                    size="sm"
                    onClick={() => {
                      setUsername('owner');
                      setPassword('owner123');
                    }}
                    className="min-h-[34px] text-[11px]"
                  >
                    Isi owner / owner123
                  </Button>
                )}
                {selectedRole === 'ADMIN1' && (
                  <Button
                    type="button"
                    variant="gold"
                    size="sm"
                    onClick={() => {
                      setUsername('admin1');
                      setPassword('admin123');
                    }}
                    className="min-h-[34px] text-[11px]"
                  >
                    Isi admin1 / admin123
                  </Button>
                )}
                {selectedRole === 'ADMIN2' && (
                  <Button
                    type="button"
                    variant="gold"
                    size="sm"
                    onClick={() => {
                      setUsername('admin2');
                      setPassword('admin234');
                    }}
                    className="min-h-[34px] text-[11px]"
                  >
                    Isi admin2 / admin234
                  </Button>
                )}
              </div>
            </div>

            <Button type="submit" className="w-full text-sm">
              <LogIn className="w-4 h-4" />
              <span>Masuk Konsol Stasiun</span>
            </Button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
