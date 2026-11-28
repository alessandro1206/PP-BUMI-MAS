import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUp,
  Instagram,
  MapPin,
  Phone,
  Play,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  RiceVariantSettingsModal,
  DEFAULT_RICE_VARIANTS,
  RiceVariant,
} from './RiceVariantSettingsModal';
import { MillWeighbridgeStage } from './stages/MillWeighbridgeStage';
import { MillingFlowStage } from './stages/MillingFlowStage';
import { TwilightCloudHorizon, TwilightMascot } from './passionfroot/TwilightMascot';
import { GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
import { Button } from './ui/button';
import { Input } from './ui/input';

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
    <circle cx="50" cy="50" r="48" fill="#190922" stroke="#dab2ff" strokeWidth="2.5" />
    <path d="M 50,82 C 38,76 28,64 27,48 C 26,35 34,24 45,18" stroke="#ffe747" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <ellipse cx="44" cy="20" rx="3.2" ry="5.5" transform="rotate(-30 44 20)" fill="#ffe747" />
    <ellipse cx="38" cy="26" rx="3.2" ry="5.8" transform="rotate(-42 38 26)" fill="#ffe747" />
    <ellipse cx="32" cy="33" rx="3.2" ry="6" transform="rotate(-54 32 33)" fill="#ffe747" />
    <ellipse cx="28" cy="42" rx="3.2" ry="6" transform="rotate(-68 28 42)" fill="#ffe747" />
    <ellipse cx="27" cy="51" rx="3.2" ry="6" transform="rotate(-82 27 51)" fill="#ffe747" />
    <ellipse cx="29" cy="60" rx="3.2" ry="5.8" transform="rotate(-98 29 60)" fill="#ffe747" />
    <ellipse cx="34" cy="69" rx="3.2" ry="5.5" transform="rotate(-114 34 69)" fill="#ffe747" />
    <ellipse cx="42" cy="76" rx="3.2" ry="5" transform="rotate(-130 42 76)" fill="#ffe747" />
    <path d="M 50,82 C 62,76 72,64 73,48 C 74,35 66,24 55,18" stroke="#58df8c" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <circle cx="56" cy="20" r="4.2" fill="#ffffff" />
    <circle cx="63" cy="27" r="4.6" fill="#ffffff" />
    <circle cx="70" cy="37" r="5" fill="#ffffff" />
    <circle cx="72" cy="49" r="5" fill="#ffffff" />
    <circle cx="69" cy="61" r="4.8" fill="#ffffff" />
    <circle cx="60" cy="71" r="4.4" fill="#ffffff" />
  </svg>
);

const MILLING_PROCESS = [
  {
    step: 'Tera & Timbang Digital',
    desc: 'Pembacaan bobot jembatan timbang RS-232 dan kadar air tercatat otomatis sebelum gabah masuk silo.',
    stroke: '#8200db',
    wash: '#f3e8ff',
  },
  {
    step: 'Pemisahan De-Stoner',
    desc: 'Menyingkirkan pasir, batu halus, serta hampa agar kebersihan bahan dasar terjaga.',
    stroke: '#eb6928',
    wash: '#ffedd5',
  },
  {
    step: 'Sortir Optik CCD',
    desc: 'Pemindaian optik memisahkan bulir kapur dan kuning secara konsisten pada lini giling.',
    stroke: '#2c91af',
    wash: '#e0f2fe',
  },
  {
    step: 'Mist Polishing Air Murni',
    desc: 'Kabut air bersih mengilapkan permukaan beras tanpa zat pemutih maupun pewangi kimia.',
    stroke: '#b036a4',
    wash: '#fce7f3',
  },
  {
    step: 'Karung Segel Kilang',
    desc: 'Dikemas rapat ukuran 5kg, 10kg, dan 25kg siap muat armada distribusi Jawa Timur dan Bali.',
    stroke: '#00a63e',
    wash: '#dcfce7',
  },
];

const CULINARY_OSING_ITEMS = [
  {
    title: 'Sego Tempong Harian',
    tag: 'Pulen Segar',
    tagBg: '#f3e8ff',
    tagColor: '#8200db',
    img: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Pecel Pitik Kenduri',
    tag: 'Aroma Pandan',
    tagBg: '#dcfce7',
    tagColor: '#007a2e',
    img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Nasi Tumpeng Kuning',
    tag: 'Bulir Utuh',
    tagBg: '#ffe747',
    tagColor: '#1d1d1c',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Nasi Goreng Dapur Api',
    tag: 'Tahan Hangat',
    tagBg: '#ffedd5',
    tagColor: '#eb6928',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=720&q=80',
  },
];

// Passionfroot rainbow accent card rotation (all >8:1 contrast with #1d1d1c Ink Black)
const ACCENT_CARD_ROTATION = ['#dab2ff', '#58df8c', '#ffe747', '#4ad5e8'];

export const PortalScreen: React.FC = () => {
  const { setActiveScreen, currentUser, setShowLoginModal } = useApp();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [showVariantSettings, setShowVariantSettings] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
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

  const activeVariant = variants[selectedIndex] || variants[0];

  const handleSaveVariants = (updated: RiceVariant[]) => {
    setVariants(updated);
    setSelectedIndex(0);
    try {
      localStorage.setItem('beras_busur_variants_settings', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save variants', err);
    }
    setShowVariantSettings(false);
  };

  const handleResetVariants = () => {
    setVariants(DEFAULT_RICE_VARIANTS);
    setSelectedIndex(0);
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

  const getWhatsAppHref = (v: RiceVariant) =>
    `https://wa.me/62818334998?text=${encodeURIComponent(
      `Halo Admin PP Bumi Mas / Beras Busur, saya ingin menanyakan harga terbaru untuk Beras ${v.name} (${v.sizes}).`
    )}`;

  return (
    <div className="w-full min-h-screen bg-erp-canvas text-erp-strong">
      {/* =====================================================================
          1. TWILIGHT SKY HERO + FLOATING PRODUCT CARD STACK + PASTEL MASCOT
          ===================================================================== */}
      <section className="relative overflow-hidden pf-twilight-sky text-[#ffffff] pt-14 sm:pt-20 pb-24 sm:pb-32">
        <div className="absolute inset-0 pf-starfield pointer-events-none" aria-hidden="true" />

        <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6">
          {/* Centered Editorial Serif Headline + Dual Action Row */}
          <div className="max-w-[780px] mx-auto text-center space-y-5">
            <h1
              className="font-serif font-normal leading-[1.15] tracking-[-0.023em] text-[#ffffff]"
              style={{ fontSize: 'clamp(40px, 5.4vw, 64px)' }}
            >
              Lumbung Beras Alami, Dari Panen ke Karung.
            </h1>

            <p className="text-base sm:text-[18px] font-normal leading-[1.5] tracking-[-0.012em] text-[#f8f7f2]/85 max-w-2xl mx-auto">
              PP Bumi Mas menjaga mutu empat karakter beras unggulan lewat pengawasan kadar air, sortir warna optik CCD, dan pencatatan timbangan pabrik terbuka di Srono, Banyuwangi.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#koleksi-beras"
                className="cta-press min-h-[46px] px-6 py-2.5 rounded-[12px] bg-[#ffffff] text-[#1d1d1c] hover:bg-[#f8f7f2] font-semibold text-sm sm:text-base inline-flex items-center gap-2 shadow-pf-btn"
              >
                <span>Buka Daftar Beras</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => handleOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                className="min-h-[46px] px-5 py-2.5 rounded-[12px] bg-[#ffffff]/12 hover:bg-[#ffffff]/20 text-[#f8f7f2] font-medium text-sm sm:text-base inline-flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Pesan Skala Tonase</span>
              </button>
            </div>
          </div>

          {/* Floating Product Card Stack (Metric Card + Interactive Tab/Prompt Card + Specimen Frame) */}
          <div className="mt-12 sm:mt-14 max-w-[1080px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Left Metric + Chart Card */}
            <div className="lg:col-span-3 bg-[#ffffff] text-[#1d1d1c] border border-[#d8d6ce] rounded-[12px] p-4 space-y-4 shadow-pf-card lg:-rotate-1 transition-transform hover:rotate-0">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[12px] text-[#99978f]">Mutu Sortir Optik</div>
                  <div className="text-[20px] font-semibold tracking-[-0.012em] text-[#1d1d1c] mt-0.5">
                    95% Bening
                  </div>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#00a63e] text-[12px] font-semibold">
                  +4.2%
                </span>
              </div>

              {/* Compact Multi-Chromatic Passionfroot Chart Bars */}
              <div className="space-y-1.5">
                <div className="text-[11px] text-[#99978f]">Distribusi Varian Mingguan</div>
                <div className="h-16 flex items-end gap-2 pt-2">
                  <div className="flex-1 rounded-t-[6px] bg-[#b26bf5]" style={{ height: '82%' }} />
                  <div className="flex-1 rounded-t-[6px] bg-[#ff9147]" style={{ height: '94%' }} />
                  <div className="flex-1 rounded-t-[6px] bg-[#58df8c]" style={{ height: '68%' }} />
                  <div className="flex-1 rounded-t-[6px] bg-[#4ad5e8]" style={{ height: '76%' }} />
                  <div className="flex-1 rounded-t-[6px] bg-[#f788d2]" style={{ height: '60%' }} />
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#7a7974] pt-1">
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#b26bf5]" />Putri</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#ff9147]" />Pandan</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#58df8c]" />Arum</span>
                </div>
              </div>
            </div>

            {/* Center Interactive Tab Navigation + Prompt Command Card */}
            <div className="lg:col-span-5 bg-[#ffffff] text-[#1d1d1c] border border-[#d8d6ce] rounded-[12px] p-5 space-y-4 shadow-pf-card">
              {/* Underlined Tab Navigation (role="tablist") */}
              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#edeae4] pb-2"
                role="tablist"
                aria-label="Pilih Specimen Beras"
              >
                {variants.map((v, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedIndex(idx)}
                      className={`pb-1.5 text-[13px] transition-colors border-b-2 ${
                        active
                          ? 'border-[#1d1d1c] text-[#1d1d1c] font-semibold'
                          : 'border-transparent text-[#99978f] hover:text-[#43423e] font-normal'
                      }`}
                    >
                      {v.name}
                    </button>
                  );
                })}
              </div>

              {/* Canonical Passionfroot Prompt Input Bar with @Mention Chip & Ink Send Button */}
              <div className="rounded-[12px] border border-[#d8d6ce] bg-[#f8f7f2] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#43423e] min-w-0">
                  <span className="text-[#99978f]">Cek harga tonase</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#f3e8ff] text-[#8200db] font-semibold text-xs">
                    @{activeVariant.name}
                  </span>
                  <span className="font-mono text-xs text-[#7a7974]">({activeVariant.sizes})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                  className="w-8 h-8 rounded-full bg-[#1d1d1c] hover:bg-[#43423e] text-[#ffffff] flex items-center justify-center shrink-0 transition"
                  aria-label="Minta penawaran varian terpilih"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              </div>

              {/* Pill Suggestion Chips (9999px exclusively for pills/chips) */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1 rounded-full bg-[#f8f7f2] border border-[#d8d6ce] text-[#1d1d1c] font-medium">
                  {activeVariant.millingGrade}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] font-medium">
                  Tanpa Pemutih
                </span>
                <span className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#007a2e] font-medium">
                  Timbang RS-232
                </span>
              </div>
            </div>

            {/* Right Floating Specimen Photo Card */}
            <div className="lg:col-span-4 bg-[#ffffff] text-[#1d1d1c] border border-[#d8d6ce] rounded-[12px] p-3.5 space-y-3 shadow-pf-card lg:rotate-1 transition-transform hover:rotate-0">
              <div className="relative overflow-hidden rounded-[12px] h-48 bg-[#edeae4]">
                <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-[#ffffff] border border-[#d8d6ce] text-[#1d1d1c] text-[11px] font-semibold">
                  {activeVariant.subBadge}
                </span>
                <img
                  src={activeVariant.image}
                  alt={activeVariant.name}
                  className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                    activeVariant.image.includes('pulau-pandan') ? 'object-contain p-3' : 'object-cover'
                  }`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=900&q=80';
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-semibold text-[#1d1d1c]">{activeVariant.name}</span>
                <span className="font-mono text-[#7a7974]">{activeVariant.sizes}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pastel Coral Mascot Peeking from Bottom-Right Corner */}
        <TwilightMascot className="hidden md:block w-36 lg:w-44 h-auto absolute right-4 lg:right-12 bottom-6 z-20" />

        {/* Soft Volumetric Cloud Horizon transitioning to Parchment Cream */}
        <TwilightCloudHorizon className="absolute bottom-0 inset-x-0 h-20 sm:h-28 z-10" />
      </section>

      {/* =====================================================================
          2. PARCHMENT CREAM TRUST & CERTIFICATION LOGO BAR
          ===================================================================== */}
      <section className="py-10 bg-erp-canvas border-b border-erp-line">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 text-center space-y-5">
          <p className="text-xs sm:text-sm font-medium text-erp-muted">
            Dipercaya jaringan distribusi pangan, pasar induk, dan dapur komersial Jawa Timur hingga Bali
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-xs sm:text-sm font-bold tracking-[0.04em] text-erp-body/80 uppercase">
            <span className="inline-flex items-center gap-2">
              <KementanLogo className="w-5 h-5" />
              <span>Kementan RI</span>
            </span>
            <span>Permentan 22/2025</span>
            <span>Kilang Srono RS-232</span>
            <span>Sortir Optik CCD</span>
            <span>Beras Busur Banyuwangi</span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. ACCENT COLOR CARD SET - 4 SIGNATURE RICE VARIETIES (#koleksi-beras)
          ===================================================================== */}
      <section id="koleksi-beras" className="py-16 sm:py-24 bg-erp-canvas">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-xl">
              <h2
                className="font-serif font-normal leading-[1.2] tracking-[-0.013em] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 4.2vw, 48px)' }}
              >
                Empat Karakter Beras Harian Kilang
              </h2>
              <p className="text-sm sm:text-base text-erp-body leading-relaxed">
                Dipilih untuk kebutuhan meja makan rumah tangga, katering, maupun pasokan kontrak toko beras dengan pengawasan mutu seragam.
              </p>
            </div>

            <Button
              type="button"
              variant="gold"
              onClick={() => setShowVariantSettings(true)}
              className="self-start md:self-auto text-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#8200db]" />
              <span>Ubah Daftar Varian</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {variants.map((v, idx) => (
              <div
                key={v.id}
                className="rounded-[12px] p-5 text-[#1d1d1c] flex flex-col justify-between gap-5 shadow-pf-content transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: ACCENT_CARD_ROTATION[idx % ACCENT_CARD_ROTATION.length] }}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#ffffff] text-[#1d1d1c] text-[11px] font-semibold">
                      {v.subBadge}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#1d1d1c]/75">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="overflow-hidden rounded-[12px] h-44 bg-[#ffffff] border border-[#1d1d1c]/10">
                    <img
                      src={v.image}
                      alt={v.name}
                      className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                        v.image.includes('pulau-pandan') ? 'object-contain p-2.5' : 'object-cover'
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-[16px] font-bold tracking-[-0.011em] text-[#1d1d1c]">
                      {v.name}
                    </h3>
                    <p className="text-[14px] leading-[1.43] text-[#1d1d1c]/85">
                      {v.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#1d1d1c]/15">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-[#1d1d1c]/75">Kemasan</span>
                    <span className="font-mono font-semibold text-[#1d1d1c]">{v.sizes}</span>
                  </div>
                  <a
                    href={getWhatsAppHref(v)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-press min-h-[42px] w-full rounded-[12px] bg-[#ffffff] hover:bg-[#f8f7f2] text-[#1d1d1c] font-semibold text-xs flex items-center justify-center gap-1.5 shadow-pf-content"
                  >
                    <span>Tanya Harga</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. TWILIGHT PAPER-ON-SKY PANEL: MILLING PROCESS & STAGESHOW (#kilang-proses)
          ===================================================================== */}
      <section id="kilang-proses" className="relative py-16 sm:py-24 pf-twilight-band overflow-hidden">
        <div className="absolute inset-0 pf-starfield pointer-events-none" aria-hidden="true" />

        <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6">
          {/* 24px Special Floating Paper-on-Sky Panel */}
          <div className="rounded-[24px] bg-erp-surface text-erp-strong border border-erp-line p-6 sm:p-10 lg:p-12 shadow-pf-card space-y-12">
            <div className="max-w-2xl mx-auto text-center space-y-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] text-xs font-semibold">
                Standar Produksi Kilang Srono
              </span>
              <h2
                className="font-serif font-normal leading-[1.2] tracking-[-0.013em] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}
              >
                Dari Gabah Basah ke Beras Segel dalam Satu Alur
              </h2>
              <p className="text-sm sm:text-base text-erp-body leading-relaxed">
                Pengolahan dilakukan langsung tanpa gudang perantara yang panjang, sehingga timbangan suplier, kadar air, hingga muat truk tercatat dalam satu buku digital.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {MILLING_PROCESS.map((stage, idx) => (
                <div
                  key={stage.step}
                  className="p-4 rounded-[12px] bg-erp-canvas border border-erp-line space-y-2.5"
                >
                  <span
                    className="inline-flex items-center justify-center w-8 h-8 rounded-[12px] font-mono text-xs font-bold border"
                    style={{
                      backgroundColor: stage.wash,
                      borderColor: stage.stroke,
                      color: stage.stroke,
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <h3 className="text-sm font-bold text-erp-strong leading-snug">{stage.step}</h3>
                  <p className="text-xs leading-relaxed text-erp-muted">{stage.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4 border-t border-erp-line">
              <div className="lg:col-span-7">
                <MillWeighbridgeStage />
              </div>
              <div className="lg:col-span-5 space-y-4">
                <h3 className="font-serif text-[28px] font-normal leading-[1.3] tracking-[-0.01em] text-erp-strong">
                  Penimbangan Legal &amp; Transfer Terjadwal
                </h3>
                <p className="text-sm leading-relaxed text-erp-body">
                  Setiap truk yang menimbang di pos masuk terhubung langsung ke jadwal harga beli dan transfer bank oleh bagian keuangan tanpa kertas tercecer.
                </p>
                <div className="pt-1">
                  <MillingFlowStage />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. EDITORIAL TESTIMONIAL BLOCK & KITCHEN SHOWCASE (#inspirasi-dapur)
          ===================================================================== */}
      <section id="inspirasi-dapur" className="py-16 sm:py-24 bg-erp-canvas border-b border-erp-line">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 space-y-16">
          {/* Canonical Passionfroot Centered Large-Format Testimonial Block */}
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <div className="font-serif text-5xl leading-none text-[#b26bf5]" aria-hidden="true">
              &ldquo;
            </div>
            <blockquote
              className="font-serif font-normal leading-[1.28] tracking-[-0.013em] text-erp-strong"
              style={{ fontSize: 'clamp(26px, 3.2vw, 38px)' }}
            >
              Tekstur nasi tetap pulen seragam dari pagi sampai malam, baik untuk Sego Tempong harian maupun pesanan katering ratusan porsi.
            </blockquote>
            <div className="inline-flex items-center gap-3 pt-2">
              <span className="w-8 h-8 rounded-full bg-[#edeae4] border border-[#d8d6ce] text-[#1d1d1c] text-xs font-bold flex items-center justify-center">
                DH
              </span>
              <div className="text-left">
                <div className="text-sm font-semibold text-erp-strong">Dapur Harian &amp; Mitra Katering</div>
                <div className="text-xs text-erp-muted">Pelanggan Kontrak Banyuwangi - Denpasar</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CULINARY_OSING_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-[12px] bg-erp-surface border border-erp-line p-3.5 space-y-3 shadow-pf-content"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-erp-strong truncate">{item.title}</span>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0"
                    style={{ backgroundColor: item.tagBg, color: item.tagColor }}
                  >
                    {item.tag}
                  </span>
                </div>
                <div className="overflow-hidden rounded-[12px] h-48 bg-erp-subtle">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. COMMERCIAL B2B ORDER DESK (#pesan-grosir, Paper Card on Parchment)
          ===================================================================== */}
      <section id="pesan-grosir" className="py-16 sm:py-24 bg-erp-canvas">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="rounded-[24px] bg-erp-surface border border-erp-line p-6 sm:p-10 lg:p-12 shadow-pf-card grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#f3e8ff] border border-[#dab2ff] text-[#8200db] text-xs font-semibold">
                Pengiriman Langsung Pabrik
              </span>
              <h2
                className="font-serif font-normal leading-[1.2] tracking-[-0.013em] text-erp-strong"
                style={{ fontSize: 'clamp(30px, 3.6vw, 44px)' }}
              >
                Permintaan Penawaran Grosir &amp; Kontrak Muat
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-erp-body">
                Pengiriman langsung dari pabrik Srono untuk distributor, toko sembako, hotel, dan rumah makan wilayah Jawa Timur serta Bali.
              </p>

              <div className="pt-4 border-t border-erp-line space-y-2.5 text-xs text-erp-body">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#8200db]" />
                  <span>Desa Wonosobo, Kec. Srono, Banyuwangi</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 shrink-0 text-[#00a63e]" />
                  <span className="font-mono">+62 818-334-998</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleQuoteSubmit} className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="quote-name" className="block text-xs font-semibold text-erp-strong">
                    Nama Anda / Perusahaan
                  </label>
                  <Input
                    id="quote-name"
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Contoh: Pak Hendra / Toko Pangan"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="quote-phone" className="block text-xs font-semibold text-erp-strong">
                    Nomor WhatsApp Aktif
                  </label>
                  <Input
                    id="quote-phone"
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="quote-city" className="block text-xs font-semibold text-erp-strong">
                    Kota Tujuan Kirim
                  </label>
                  <Input
                    id="quote-city"
                    type="text"
                    required
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    placeholder="Surabaya / Denpasar / Jember"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="quote-product" className="block text-xs font-semibold text-erp-strong">
                    Pilihan Varian Beras
                  </label>
                  <select
                    id="quote-product"
                    value={selectedGrainPreset}
                    onChange={(e) => setSelectedGrainPreset(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2 rounded-[12px] border border-erp-line bg-erp-surface text-erp-strong text-sm outline-none focus:border-[#b26bf5]"
                  >
                    {variants.map((v) => (
                      <option key={v.id} value={`${v.name} (${v.sizes})`}>
                        {v.name} ({v.sizes})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-erp-strong">Estimasi Tonase Muat</span>
                <div className="flex flex-wrap gap-2">
                  {['1 Ton (Pickup)', '5 Ton (Engkel)', '12 Ton (CDD Long)', '25 Ton (Tronton)'].map((vol) => {
                    const active = clientVolume === vol;
                    return (
                      <button
                        type="button"
                        key={vol}
                        onClick={() => setClientVolume(vol)}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#f3e8ff] text-[#8200db] border-[#dab2ff] font-semibold'
                            : 'bg-erp-canvas text-erp-body border-erp-line hover:bg-erp-subtle'
                        }`}
                      >
                        {vol}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" size="lg" disabled={quoteSubmitted} className="w-full sm:w-auto">
                  <span>{quoteSubmitted ? 'Membuka WhatsApp Sales...' : 'Kirim Permintaan via WhatsApp'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. COMPACT PARCHMENT CREAM FOOTER
          ===================================================================== */}
      <footer className="py-12 bg-erp-canvas text-erp-strong border-t border-erp-line">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <GajahOlingSeal className="w-8 h-8" />
                <span className="text-base font-bold lowercase tracking-[-0.02em]">pp bumi mas / beras busur</span>
              </div>
              <p className="text-xs leading-relaxed max-w-sm text-erp-muted">
                Penggilingan dan pengolahan beras di Kecamatan Srono dengan kendali mutu pangan resmi dan jembatan timbang digital.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-erp-surface border border-erp-line">
                  <KementanLogo className="w-4 h-4" />
                  <span>Izin Edar Kementan RI</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#007a2e] font-semibold">
                  Permentan No. 22/2025
                </span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="font-semibold text-erp-strong">Navigasi</div>
              <ul className="space-y-2 text-erp-muted">
                <li><a href="#koleksi-beras" className="hover:text-erp-strong">Koleksi Beras</a></li>
                <li><a href="#kilang-proses" className="hover:text-erp-strong">Alur Kilang</a></li>
                <li><a href="#inspirasi-dapur" className="hover:text-erp-strong">Sajian Dapur</a></li>
                <li><a href="#pesan-grosir" className="hover:text-erp-strong">Penawaran B2B</a></li>
                <li className="pt-2">
                  <button
                    type="button"
                    onClick={() => (currentUser ? setActiveScreen('SCREEN_WORKSTATIONS') : setShowLoginModal(true))}
                    className="font-semibold text-[#8200db] dark:text-[#dab2ff] inline-flex items-center gap-1.5 py-1 hover:underline"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{currentUser ? 'Buka Stasiun Kerja ERP' : 'Login Staf Pabrik'}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs text-erp-body">
              <div className="font-semibold text-erp-strong">Kilang &amp; Kontak</div>
              <p>Desa Wonosobo, Kec. Srono, Banyuwangi, Jawa Timur</p>
              <p className="font-mono">+62 818-334-998</p>
              <a
                href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-erp-strong hover:underline"
              >
                <Instagram className="w-3.5 h-3.5 text-[#b036a4]" />
                <span>@berasbusur.id</span>
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-erp-line flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-erp-muted">
            <div>&copy; {new Date().getFullYear()} PP BUMI MAS / Beras Busur.</div>
            <div>Wonosobo, Srono, Banyuwangi</div>
          </div>
        </div>
      </footer>

      {/* Paper White 16px Quote Modal */}
      <AnimatePresence>
        {quoteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#190922]/60 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Minta Penawaran Resmi"
          >
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="bg-erp-surface text-erp-strong rounded-[16px] max-w-lg w-full p-6 space-y-5 border border-erp-line shadow-pf-card"
            >
              <div className="flex items-center justify-between border-b border-erp-line pb-3">
                <h3 className="font-serif text-[28px] font-normal leading-[1.2] tracking-[-0.01em] text-erp-strong">
                  Minta Penawaran Resmi
                </h3>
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
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-erp-strong">Nama Lengkap / Perusahaan</label>
                  <Input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Contoh: Pak Anton (UD Pangan Makmur)"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-erp-strong">Nomor WhatsApp Aktif</label>
                  <Input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-erp-strong">Kota Tujuan Kirim</label>
                  <Input
                    type="text"
                    required
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    placeholder="Contoh: Surabaya / Denpasar / Malang"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-erp-strong">Produk Pilihan</label>
                  <Input
                    type="text"
                    readOnly
                    value={selectedGrainPreset}
                    className="font-mono text-xs opacity-90"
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
