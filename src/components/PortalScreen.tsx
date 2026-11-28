import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import {
  RiceVariantSettingsModal,
  DEFAULT_RICE_VARIANTS,
  RiceVariant,
} from './RiceVariantSettingsModal';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ChoiceLayouts } from './redesign/ChoiceLayouts';
import { DESIGN_CHOICES } from './redesign/designChoices';

// Logo Resmi Kementerian Pertanian (Padi dan Kapas)
export const KementanLogo: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Logo Kementerian Pertanian RI (Padi dan Kapas)"
  >
    <circle cx="50" cy="50" r="48" fill="#173f2e" stroke="#d49a3a" strokeWidth="2.5" />
    <circle cx="50" cy="50" r="44" fill="#102d20" stroke="#fbbf24" strokeWidth="1" strokeDasharray="2.5 2" />
    <path d="M 50,82 C 38,76 28,64 27,48 C 26,35 34,24 45,18" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <ellipse cx="44" cy="20" rx="3.2" ry="5.5" transform="rotate(-30 44 20)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="38" cy="26" rx="3.2" ry="5.8" transform="rotate(-42 38 26)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="32" cy="33" rx="3.2" ry="6" transform="rotate(-54 32 33)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="28" cy="42" rx="3.2" ry="6" transform="rotate(-68 28 42)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="27" cy="51" rx="3.2" ry="6" transform="rotate(-82 27 51)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="29" cy="60" rx="3.2" ry="5.8" transform="rotate(-98 29 60)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="34" cy="69" rx="3.2" ry="5.5" transform="rotate(-114 34 69)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <ellipse cx="42" cy="76" rx="3.2" ry="5" transform="rotate(-130 42 76)" fill="#fbbf24" stroke="#b45309" strokeWidth="0.8" />
    <path d="M 50,82 C 62,76 72,64 73,48 C 74,35 66,24 55,18" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <circle cx="56" cy="20" r="4.2" fill="#ffffff" stroke="#15803d" strokeWidth="1" />
    <circle cx="63" cy="27" r="4.6" fill="#ffffff" stroke="#15803d" strokeWidth="1" />
    <circle cx="70" cy="37" r="5" fill="#ffffff" stroke="#15803d" strokeWidth="1" />
    <circle cx="72" cy="49" r="5" fill="#ffffff" stroke="#15803d" strokeWidth="1" />
    <circle cx="69" cy="61" r="4.8" fill="#ffffff" stroke="#15803d" strokeWidth="1" />
    <circle cx="60" cy="71" r="4.4" fill="#ffffff" stroke="#15803d" strokeWidth="1" />
    <path d="M 41,80 Q 50,86 59,80 Q 50,84 41,80 Z" fill="#dc2626" stroke="#fbbf24" strokeWidth="0.8" />
    <circle cx="50" cy="82" r="2.8" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
    <polygon points="50,20 51.8,24.8 56.8,24.8 52.8,27.8 54.4,32.4 50,29.5 45.6,32.4 47.2,27.8 43.2,24.8 48.2,24.8" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" />
    <path d="M 50,33 C 44,42 42,54 50,68 C 58,54 56,42 50,33 Z" fill="#22c55e" stroke="#fbbf24" strokeWidth="1" />
    <path d="M 50,37 L 50,66" stroke="#fbbf24" strokeWidth="1" />
  </svg>
);

export const PortalScreen: React.FC = () => {
  const { setActiveScreen, currentUser, setShowLoginModal } = useApp();
  const { designChoice, setDesignChoice, cleanPreview } = useTheme();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [showVariantSettings, setShowVariantSettings] = useState(false);
  const [selectedGrainPreset, setSelectedGrainPreset] = useState<string>('Cap Putri Thailand (5kg, 10kg, 25kg)');

  const [variants, setVariants] = useState<RiceVariant[]>(() => {
    try {
      const saved = localStorage.getItem('beras_busur_variants_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: RiceVariant) => ({
            ...item,
            categoryBadge: !item.categoryBadge || item.categoryBadge === 'Bestseller' ? 'Beras Pilihan' : item.categoryBadge,
            sizes: item.sizes ? item.sizes.replace(/,?\s*50\s*kg/gi, '').trim() : item.sizes,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to load variants from localStorage', err);
    }
    return DEFAULT_RICE_VARIANTS;
  });

  const handleSaveVariants = (updated: RiceVariant[]) => {
    setVariants(updated);
    try {
      localStorage.setItem('beras_busur_variants_settings', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save variants', err);
    }
    setShowVariantSettings(false);
  };

  const handleResetVariants = () => {
    setVariants(DEFAULT_RICE_VARIANTS);
    try {
      localStorage.removeItem('beras_busur_variants_settings');
    } catch (err) {
      console.error('Failed to reset variants', err);
    }
  };

  useEffect(() => {
    if (!quoteModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuoteModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quoteModalOpen]);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCity, setClientCity] = useState('');
  const [clientVolume, setClientVolume] = useState('5 Ton (Engkel)');

  const handleOpenQuote = (grainName?: string) => {
    if (grainName) setSelectedGrainPreset(grainName);
    setQuoteModalOpen(true);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSubmitted(true);

    const waMsg = encodeURIComponent(
      `Halo Tim Sales PP BUMI MAS / Beras Busur,\n\nSaya ingin meminta penawaran harga grosir beras:\n` +
        `- Nama: ${clientName || '-'}\n` +
        `- WhatsApp: ${clientPhone || '-'}\n` +
        `- Kota/Alamat: ${clientCity || '-'}\n` +
        `- Produk: ${selectedGrainPreset}\n` +
        `- Volume Kebutuhan: ${clientVolume}\n\nTerima kasih.`
    );

    setTimeout(() => {
      window.open(`https://wa.me/62818334998?text=${waMsg}`, '_blank');
      setQuoteSubmitted(false);
      setQuoteModalOpen(false);
      setClientName('');
      setClientPhone('');
      setClientCity('');
    }, 900);
  };

  return (
    <div className="relative">
      <ChoiceLayouts
        choiceId={designChoice}
        variants={variants}
        currentUser={currentUser ? { name: currentUser.name, role: currentUser.role } : null}
        onOpenQuote={handleOpenQuote}
        onOpenVariantSettings={() => setShowVariantSettings(true)}
        onOpenLogin={() => setShowLoginModal(true)}
        onOpenWorkstations={() => setActiveScreen('SCREEN_WORKSTATIONS')}
        quoteSubmitted={quoteSubmitted}
        clientName={clientName}
        setClientName={setClientName}
        clientPhone={clientPhone}
        setClientPhone={setClientPhone}
        clientCity={clientCity}
        setClientCity={setClientCity}
        selectedGrainPreset={selectedGrainPreset}
        setSelectedGrainPreset={setSelectedGrainPreset}
        clientVolume={clientVolume}
        setClientVolume={setClientVolume}
        onSubmitQuote={handleQuoteSubmit}
      />

      {/* Interactive Concept Switcher Pill (hidden during clean screenshot capture) */}
      {!cleanPreview && (
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[94vw] overflow-x-auto bg-erp-surface/95 backdrop-blur-md border border-erp-line-strong rounded-full px-2 py-1.5 shadow-xl"
          role="region"
          aria-label="Pilihan Arah Desain Banyuwangi"
        >
          <div className="flex items-center gap-1 whitespace-nowrap">
            <span className="hidden md:inline text-[11px] font-mono font-semibold text-erp-muted px-2.5">
              Arah Desain:
            </span>
            {DESIGN_CHOICES.map((c) => {
              const active = designChoice === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setDesignChoice(c.id)}
                  className="min-h-[36px] px-3 py-1 rounded-full text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? c.accent : 'transparent',
                    color: active ? c.onAccent : 'var(--text-body)',
                  }}
                >
                  {c.code} {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Animated Quote Modal (starts scale(0.96), never scale(0)) */}
      <AnimatePresence>
        {quoteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Minta Penawaran Resmi"
          >
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="bg-erp-surface text-erp-strong rounded-card max-w-lg w-full p-6 space-y-5 border border-erp-line-strong shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-erp-line pb-3">
                <h3 className="text-lg font-bold text-erp-strong">Minta Penawaran Beras Busur</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuoteModalOpen(false)}
                  aria-label="Tutup modal penawaran"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <form onSubmit={handleQuoteSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-erp-strong">Nama Lengkap / Perusahaan</label>
                  <Input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Contoh: Pak Anton (UD Pangan Makmur)"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-erp-strong">Nomor WhatsApp Aktif</label>
                  <Input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-erp-strong">Kota Tujuan Kirim</label>
                  <Input
                    type="text"
                    required
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    placeholder="Contoh: Surabaya / Denpasar / Malang"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-erp-strong">Produk Pilihan</label>
                  <Input
                    type="text"
                    readOnly
                    value={selectedGrainPreset}
                    className="text-xs font-bold opacity-90"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setQuoteModalOpen(false)}
                    className="text-xs"
                  >
                    Batal
                  </Button>
                  <Button type="submit" disabled={quoteSubmitted} className="text-xs">
                    {quoteSubmitted ? 'Menghubungkan...' : 'Lanjutkan ke WhatsApp'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <RiceVariantSettingsModal
        isOpen={showVariantSettings}
        onClose={() => setShowVariantSettings(false)}
        variants={variants}
        onSave={handleSaveVariants}
        onReset={handleResetVariants}
      />
    </div>
  );
};
