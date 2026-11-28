import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronRight,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { RiceVariant } from '../RiceVariantSettingsModal';
import { MillWeighbridgeStage } from '../stages/MillWeighbridgeStage';
import { MillingFlowStage } from '../stages/MillingFlowStage';
import { GajahOlingCornerFiligree, GajahOlingSeal } from '../banyuwangi/GajahOlingMotif';
import { IjenTopographyBg } from '../banyuwangi/IjenTopographyBg';
import { CULINARY_OSING_ITEMS, DesignChoiceId, DESIGN_CHOICES } from './designChoices';
import { KementanLogo } from '../PortalScreen';

export interface ChoiceLayoutProps {
  choiceId: DesignChoiceId;
  variants: RiceVariant[];
  currentUser: { name: string; role: string } | null;
  onOpenQuote: (grainPreset: string) => void;
  onOpenVariantSettings: () => void;
  onOpenLogin: () => void;
  onOpenWorkstations: () => void;
  quoteSubmitted: boolean;
  clientName: string;
  setClientName: (v: string) => void;
  clientPhone: string;
  setClientPhone: (v: string) => void;
  clientCity: string;
  setClientCity: (v: string) => void;
  selectedGrainPreset: string;
  setSelectedGrainPreset: (v: string) => void;
  clientVolume: string;
  setClientVolume: (v: string) => void;
  onSubmitQuote: (e: React.FormEvent) => void;
}

const MILLING_PROCESS = [
  { step: 'Tera & Timbang Digital', desc: 'Pembacaan bobot jembatan timbang dan kadar air tercatat otomatis sebelum gabah masuk silo.' },
  { step: 'Pemisahan De-Stoner', desc: 'Menyingkirkan pasir, batu halus, serta hampa agar kebersihan bahan dasar terjaga.' },
  { step: 'Sortir Optik CCD', desc: 'Pemindaian optik memisahkan bulir kapur dan kuning secara konsisten pada lini giling.' },
  { step: 'Mist Polishing Air Murni', desc: 'Kabut air bersih mengilapkan permukaan beras tanpa zat pemutih maupun pewangi kimia.' },
  { step: 'Karung Segel Kilang', desc: 'Dikemas rapat ukuran 5kg, 10kg, dan 25kg siap muat armada distribusi Jawa Timur dan Bali.' },
];

export const ChoiceLayouts: React.FC<ChoiceLayoutProps> = ({
  choiceId,
  variants,
  currentUser,
  onOpenQuote,
  onOpenVariantSettings,
  onOpenLogin,
  onOpenWorkstations,
  quoteSubmitted,
  clientName,
  setClientName,
  clientPhone,
  setClientPhone,
  clientCity,
  setClientCity,
  selectedGrainPreset,
  setSelectedGrainPreset,
  clientVolume,
  setClientVolume,
  onSubmitQuote,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const activeVariant = variants[selectedIndex] || variants[0];
  const choice = DESIGN_CHOICES.find((c) => c.id === choiceId) || DESIGN_CHOICES[0];

  const isDarkWorld = choiceId === 'kilang-vulkanik';
  const radiusClass = choiceId === 'lumbung-osing' ? 'rounded-[4px]' : choiceId === 'batik-pesisir' ? 'rounded-[6px]' : 'rounded-[10px]';

  const getWhatsAppHref = (v: RiceVariant) =>
    `https://wa.me/62818334998?text=${encodeURIComponent(
      `Halo Admin PP Bumi Mas / Beras Busur, saya ingin menanyakan harga terbaru untuk Beras ${v.name} (${v.sizes}).`
    )}`;

  // ===========================================================================
  // HERO ARCHITECTURES (Distinct per choice; strictly 100% opaque on load)
  // ===========================================================================
  const renderHero = () => {
    // 01: SAWAH FAJAR - Full-bleed calm morning harvest frame over warm Swiss broadside split
    if (choiceId === 'sawah-fajar') {
      return (
        <section
          className="relative overflow-hidden border-b min-h-[calc(100svh-64px)] flex items-center"
          style={{ backgroundColor: choice.bg, color: choice.ink, borderColor: choice.border }}
        >
          <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
            <div className="relative overflow-hidden rounded-[6px] h-[340px] sm:h-[440px] lg:h-[510px]">
              <img
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=85"
                alt="Hamparan sawah pagi yang tenang dengan cahaya fajar hangat"
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
              <div className="lg:col-span-7">
                <h1
                  className="font-normal tracking-[-0.03em] leading-[0.98]"
                  style={{
                    fontFamily: '"Cormorant Garamond", "Instrument Serif", Georgia, serif',
                    fontSize: 'clamp(42px, 5.4vw, 76px)',
                    color: choice.ink,
                  }}
                >
                  Beras Utuh Tanpa Pemutih.
                </h1>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: choice.muted }}>
                  Digiling harian di Wonosobo, Srono dari padi pilihan petani selatan Jawa Timur. Kabut air murni dan sortir optik menjaga rasa pulen alami hingga tiba di meja makan.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#koleksi-beras"
                    className="cta-press min-h-[46px] px-6 py-3 rounded-[8px] font-semibold text-xs sm:text-sm inline-flex items-center gap-2"
                    style={{ backgroundColor: choice.accent, color: choice.onAccent }}
                  >
                    <span>Pilih Varian Beras</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                    className="min-h-[46px] px-6 py-3 rounded-[8px] font-semibold text-xs sm:text-sm border"
                    style={{
                      backgroundColor: choice.surface,
                      color: choice.ink,
                      borderColor: choice.border,
                    }}
                  >
                    Penawaran Grosir
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // 02: LUMBUNG OSING - Architectural timber 1px hairline ledger split + Gajah Oling corner craft
    if (choiceId === 'lumbung-osing') {
      return (
        <section
          className="relative border-b min-h-[calc(100svh-64px)] flex items-stretch"
          style={{ backgroundColor: choice.bg, color: choice.ink, borderColor: choice.border }}
        >
          <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 flex">
            <div
              className="grid grid-cols-1 lg:grid-cols-12 border-x w-full"
              style={{ borderColor: choice.border }}
            >
              {/* Left Column: Teak Ledger + Specimen Manifest */}
              <div
                className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r relative overflow-hidden"
                style={{ borderColor: choice.border }}
              >
                <GajahOlingCornerFiligree className="w-32 h-32 absolute top-0 right-0" />

                <div className="relative z-10 space-y-6 my-auto">
                  <h1
                    className="tracking-[-0.025em] leading-[1.04]"
                    style={{
                      fontFamily: '"Instrument Serif", Georgia, serif',
                      fontSize: 'clamp(40px, 4.8vw, 68px)',
                      color: choice.ink,
                    }}
                  >
                    Lumbung Beras Alami, Dari Panen ke Karung.
                  </h1>

                  <p className="text-sm sm:text-base leading-relaxed max-w-lg" style={{ color: choice.muted }}>
                    PP Bumi Mas menjaga mutu empat karakter beras unggulan lewat pengawasan kadar air, sortir warna, dan pencatatan timbangan pabrik yang terbuka.
                  </p>
                </div>

                <div className="relative z-10 space-y-5">
                  {/* Tactile 2x2 Swatch Grid with zero label truncation */}
                  <div
                    className="grid grid-cols-2 border-t border-l"
                    style={{ borderColor: choice.border }}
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
                          className="min-h-[46px] px-4 py-2.5 text-left text-xs font-semibold border-r border-b transition-colors"
                          style={{
                            borderColor: choice.border,
                            backgroundColor: active ? choice.accent : choice.surface,
                            color: active ? choice.onAccent : choice.ink,
                          }}
                        >
                          <span className="block">{v.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#koleksi-beras"
                      className="cta-press min-h-[46px] px-6 py-3 rounded-[4px] font-semibold text-xs sm:text-sm inline-flex items-center gap-2"
                      style={{ backgroundColor: choice.accent, color: choice.onAccent }}
                    >
                      <span>Buka Daftar Beras</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                      className="min-h-[46px] px-5 py-3 rounded-[4px] font-semibold text-xs sm:text-sm border"
                      style={{ borderColor: choice.border, color: choice.ink, backgroundColor: 'transparent' }}
                    >
                      Pesan Skala Tonase
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Pure Framed Photograph & Precision Spec Row */}
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6" style={{ backgroundColor: choice.surface }}>
                <div className="overflow-hidden rounded-[4px] h-[360px] sm:h-[460px] lg:h-[520px] border my-auto" style={{ borderColor: choice.border }}>
                  <img
                    src={activeVariant.image}
                    alt={activeVariant.name}
                    className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                      activeVariant.image.includes('pulau-pandan') ? 'object-contain bg-[#FAF6ED] p-4' : 'object-cover'
                    }`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=900&q=80';
                    }}
                  />
                </div>

                <dl
                  className="grid grid-cols-3 border-t pt-4 gap-4 text-xs"
                  style={{ borderColor: choice.border }}
                >
                  <div>
                    <dt style={{ color: choice.muted }}>Varian Terpilih</dt>
                    <dd className="font-bold mt-1" style={{ color: choice.ink }}>{activeVariant.name}</dd>
                  </div>
                  <div>
                    <dt style={{ color: choice.muted }}>Karung Tersedia</dt>
                    <dd className="font-mono font-bold mt-1" style={{ color: choice.ink }}>{activeVariant.sizes}</dd>
                  </div>
                  <div>
                    <dt style={{ color: choice.muted }}>Karakter Giling</dt>
                    <dd className="font-bold mt-1" style={{ color: choice.ink }}>{activeVariant.millingGrade}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // 03: BATIK PESISIR - 50/50 Deep Batik Indigo Monolith Split + Sun-baked Amber Accent
    if (choiceId === 'batik-pesisir') {
      return (
        <section className="relative overflow-hidden border-b min-h-[calc(100svh-64px)] flex" style={{ borderColor: choice.border }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 w-full">
            {/* Deep Coastal Batik Indigo Monolith Column */}
            <div
              className="lg:col-span-6 px-6 sm:px-10 lg:px-14 py-12 sm:py-16 flex flex-col justify-between gap-10 relative overflow-hidden"
              style={{ backgroundColor: '#132338', color: '#F8F8F4' }}
            >
              <GajahOlingCornerFiligree className="w-44 h-44 absolute bottom-0 right-0 text-[#E8A238] opacity-15" />

              <div className="relative z-10 space-y-6 my-auto">
                <h1
                  className="font-bold tracking-[-0.035em] leading-[0.98]"
                  style={{
                    fontFamily: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
                    fontSize: 'clamp(40px, 5.2vw, 72px)',
                    color: '#F8F8F4',
                  }}
                >
                  Butir Bersih, Siap Kirim Harian.
                </h1>

                <p className="text-sm sm:text-base leading-relaxed max-w-md" style={{ color: '#C8D3E0' }}>
                  Kilang beras tangan pertama di Wonosobo untuk pasokan keluarga, rumah makan, hingga kontrak distributor antarpulau tanpa bahan pemutih tambahan.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#koleksi-beras"
                    className="cta-press min-h-[48px] px-6 py-3 rounded-[6px] font-bold text-xs sm:text-sm inline-flex items-center gap-2"
                    style={{ backgroundColor: '#E8A238', color: '#111827' }}
                  >
                    <span>Jelajahi Produk</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                    className="min-h-[48px] px-6 py-3 rounded-[6px] font-semibold text-xs sm:text-sm border border-white/25 text-white hover:bg-white/10"
                  >
                    Minta Penawaran
                  </button>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap gap-x-8 gap-y-2 pt-6 border-t border-white/15 text-xs" style={{ color: '#C8D3E0' }}>
                <span>Kemasan: <strong className="text-white font-mono">5kg / 10kg / 25kg</strong></span>
                <span>Standar: <strong className="text-white">Permentan No. 22/2025</strong></span>
              </div>
            </div>

            {/* Right Full-Bleed Limestone Visual Pane */}
            <div className="lg:col-span-6 relative min-h-[380px] bg-[#E8EBE5]">
              <img
                src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1400&q=80"
                alt="Beras putih bersih alami siap kemas"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
          </div>
        </section>
      );
    }

    // 04: KILANG VULKANIK - Night-Shift Volcanic Basalt & Molten Amber Industrial Atelier
    return (
      <section
        className="relative overflow-hidden border-b min-h-[calc(100svh-64px)] flex items-center"
        style={{ backgroundColor: choice.bg, color: choice.ink, borderColor: choice.border }}
      >
        <IjenTopographyBg className="opacity-[0.09] text-[#E5A93B]" />

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-7">
              <h1
                className="tracking-[-0.025em] leading-[1.02]"
                style={{
                  fontFamily: '"Instrument Serif", Georgia, serif',
                  fontSize: 'clamp(42px, 5.2vw, 74px)',
                  color: choice.ink,
                }}
              >
                Presisi Giling, Nyata di Timbangan.
              </h1>

              <p className="text-sm sm:text-base leading-relaxed max-w-lg" style={{ color: choice.muted }}>
                Setiap truk gabah yang tiba tercatat langsung melalui jembatan timbang digital dan diolah pada lini pemolesan kabut air menuju gudang pengiriman.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#koleksi-beras"
                  className="cta-press min-h-[48px] px-6 py-3 rounded-[8px] font-bold text-xs sm:text-sm inline-flex items-center gap-2"
                  style={{ backgroundColor: choice.accent, color: choice.onAccent }}
                >
                  <span>Lihat 4 Lini Beras</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                  className="min-h-[48px] px-6 py-3 rounded-[8px] font-semibold text-xs sm:text-sm border"
                  style={{ borderColor: choice.border, color: choice.ink, backgroundColor: choice.surface }}
                >
                  Order Pabrik B2B
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MillWeighbridgeStage />
            </div>
          </div>
        </div>
      </section>
    );
  };

  // ===========================================================================
  // CATALOG SECTION (Architecturally varied per Choice!)
  // ===========================================================================
  const renderCatalog = () => (
    <section
      id="koleksi-beras"
      className="py-16 sm:py-24 border-b"
      style={{ backgroundColor: choice.bg, color: choice.ink, borderColor: choice.border }}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-3 max-w-xl">
            <h2
              className="leading-tight tracking-[-0.02em]"
              style={{
                fontFamily:
                  choiceId === 'batik-pesisir'
                    ? '"Space Grotesk", sans-serif'
                    : choiceId === 'sawah-fajar'
                    ? '"Cormorant Garamond", serif'
                    : '"Instrument Serif", serif',
                fontSize: 'clamp(32px, 3.8vw, 48px)',
                color: choice.ink,
              }}
            >
              Empat Karakter Beras Harian Kilang
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: choice.muted }}>
              Dipilih untuk kebutuhan meja makan rumah tangga, katering, maupun pasokan kontrak toko beras.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenVariantSettings}
            className="min-h-[44px] px-4 py-2 rounded-[8px] border text-xs font-semibold inline-flex items-center gap-2 self-start md:self-auto"
            style={{
              backgroundColor: choice.surface,
              borderColor: choice.border,
              color: choice.ink,
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: choice.secondaryAccent }} />
            <span>Ubah Daftar Varian</span>
          </button>
        </div>

        {choiceId === 'lumbung-osing' ? (
          /* 02 LUMBUNG OSING: Architectural 4-Column Hairline Folio Ledger */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l" style={{ borderColor: choice.border }}>
            {variants.map((v, idx) => (
              <div
                key={v.id}
                className="p-6 border-r border-b flex flex-col justify-between gap-6"
                style={{ borderColor: choice.border, backgroundColor: choice.surface }}
              >
                <div className="space-y-4">
                  <div className="font-mono text-xs font-bold" style={{ color: choice.secondaryAccent }}>
                    SPEC 0{idx + 1} · {v.subBadge}
                  </div>
                  <div className="overflow-hidden rounded-[4px] h-44 border" style={{ borderColor: choice.border, backgroundColor: choice.bg }}>
                    <img
                      src={v.image}
                      alt={v.name}
                      className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                        v.image.includes('pulau-pandan') ? 'object-contain p-2' : 'object-cover'
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold" style={{ fontFamily: '"Instrument Serif", serif', color: choice.ink }}>
                      {v.name}
                    </h3>
                    <p className="text-xs leading-relaxed mt-1.5" style={{ color: choice.muted }}>
                      {v.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t text-xs" style={{ borderColor: choice.border }}>
                  <div className="flex justify-between">
                    <span style={{ color: choice.muted }}>Kemasan</span>
                    <span className="font-mono font-bold" style={{ color: choice.ink }}>{v.sizes}</span>
                  </div>
                  <a
                    href={getWhatsAppHref(v)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-press min-h-[42px] w-full rounded-[4px] font-semibold text-xs flex items-center justify-center gap-2"
                    style={{ backgroundColor: choice.accent, color: choice.onAccent }}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Tanya Harga</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Interactive Showcase Split (Choices 01, 03, 04) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 border-t" style={{ borderColor: choice.border }}>
              {variants.map((v, idx) => {
                const active = idx === selectedIndex;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    className="w-full text-left py-5 px-4 border-b transition-colors flex items-start justify-between gap-4"
                    style={{
                      borderColor: choice.border,
                      backgroundColor: active ? choice.surface : 'transparent',
                    }}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="text-xs font-mono font-semibold"
                          style={{ color: active ? choice.secondaryAccent : choice.muted }}
                        >
                          0{idx + 1}
                        </span>
                        <span className="text-base sm:text-lg font-bold" style={{ color: choice.ink }}>
                          {v.name}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: choice.muted }}>
                        {v.millingGrade} · {v.sizes}
                      </p>
                    </div>
                    <ChevronRight
                      className="w-4 h-4 shrink-0 mt-1 transition-transform"
                      style={{
                        color: active ? choice.secondaryAccent : choice.muted,
                        transform: active ? 'translateX(3px)' : 'none',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activeVariant.id}
              initial={{ opacity: 0.5, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className={`lg:col-span-7 p-6 sm:p-8 border grid grid-cols-1 sm:grid-cols-12 gap-6 items-center ${radiusClass}`}
              style={{ backgroundColor: choice.surface, borderColor: choice.border }}
            >
              <div
                className={`sm:col-span-6 overflow-hidden h-64 sm:h-72 border ${radiusClass}`}
                style={{ borderColor: choice.border, backgroundColor: choice.bg }}
              >
                <img
                  src={activeVariant.image}
                  alt={activeVariant.name}
                  className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                    activeVariant.image.includes('pulau-pandan') ? 'object-contain p-3' : 'object-cover'
                  }`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80';
                  }}
                />
              </div>

              <div className="sm:col-span-6 space-y-5">
                <div>
                  <h3
                    className="text-2xl sm:text-3xl font-bold leading-tight"
                    style={{
                      fontFamily: choiceId === 'batik-pesisir' ? '"Space Grotesk", sans-serif' : '"Instrument Serif", serif',
                      color: choice.ink,
                    }}
                  >
                    {activeVariant.name}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed mt-2" style={{ color: choice.muted }}>
                    {activeVariant.description}
                  </p>
                </div>

                <dl className="space-y-2 text-xs border-y py-3.5" style={{ borderColor: choice.border }}>
                  <div className="flex justify-between gap-2">
                    <dt style={{ color: choice.muted }}>Ukuran Karung</dt>
                    <dd className="font-mono font-bold" style={{ color: choice.ink }}>{activeVariant.sizes}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt style={{ color: choice.muted }}>Standar Sosoh</dt>
                    <dd className="font-semibold" style={{ color: choice.ink }}>{activeVariant.millingGrade}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt style={{ color: choice.muted }}>Kanal Resmi</dt>
                    <dd className="font-semibold" style={{ color: choice.ink }}>
                      {activeVariant.availableOnMarketplace ? 'Grosir, Shopee & Tokopedia' : 'Kantor & Armada Pabrik'}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={getWhatsAppHref(activeVariant)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-press min-h-[44px] flex-1 px-4 py-2.5 rounded-[8px] font-semibold text-xs inline-flex items-center justify-center gap-2"
                    style={{ backgroundColor: choice.accent, color: choice.onAccent }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Tanya Harga</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                    className="min-h-[44px] px-4 py-2.5 rounded-[8px] font-semibold text-xs border"
                    style={{ borderColor: choice.border, color: choice.ink }}
                  >
                    Form Tonase
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );

  // ===========================================================================
  // MILLING & STAGESHOW SECTION
  // ===========================================================================
  const renderMillingSection = () => (
    <section
      id="kilang-proses"
      className="py-16 sm:py-24 border-b"
      style={{ backgroundColor: choice.surface, color: choice.ink, borderColor: choice.border }}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2
              className="leading-tight tracking-[-0.02em]"
              style={{
                fontFamily: choiceId === 'batik-pesisir' ? '"Space Grotesk", sans-serif' : '"Instrument Serif", serif',
                fontSize: 'clamp(32px, 3.8vw, 48px)',
                color: choice.ink,
              }}
            >
              Dari Gabah Basah ke Beras Segel dalam Satu Alur
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: choice.muted }}>
              Pengolahan dilakukan langsung tanpa melalui gudang perantara yang panjang, sehingga timbangan suplier, kadar air, hingga muat truk tercatat dalam satu buku digital pabrik.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y border-t" style={{ borderColor: choice.border }}>
            {MILLING_PROCESS.map((stage, idx) => (
              <div
                key={stage.step}
                className="py-4 grid grid-cols-12 gap-4 items-baseline"
                style={{ borderColor: choice.border }}
              >
                <span className="col-span-2 sm:col-span-1 font-mono text-xs font-bold" style={{ color: choice.secondaryAccent }}>
                  0{idx + 1}
                </span>
                <span className="col-span-10 sm:col-span-4 text-sm font-bold" style={{ color: choice.ink }}>
                  {stage.step}
                </span>
                <span className="col-span-12 sm:col-span-7 text-xs sm:text-sm leading-relaxed" style={{ color: choice.muted }}>
                  {stage.desc}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            {choiceId === 'kilang-vulkanik' ? <MillingFlowStage /> : <MillWeighbridgeStage />}
          </div>
          <div className="lg:col-span-5 space-y-4">
            <h3
              className="text-2xl sm:text-3xl leading-tight"
              style={{
                fontFamily: choiceId === 'batik-pesisir' ? '"Space Grotesk", sans-serif' : '"Instrument Serif", serif',
                color: choice.ink,
              }}
            >
              {choiceId === 'kilang-vulkanik'
                ? 'Sinkronisasi Gudang Cor & DO Truk'
                : 'Penimbangan Legal & Transfer Terjadwal'}
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: choice.muted }}>
              {choiceId === 'kilang-vulkanik'
                ? 'Saat produksi menyelesaikan penggilingan dari tumpukan stapel ke beras jadi, alokasi karung dan surat jalan langsung terhitung otomatis di konsol cloud.'
                : 'Setiap truk yang menimbang di pos masuk terhubung langsung ke jadwal harga beli dan transfer bank oleh bagian keuangan tanpa kertas tercecer.'}
            </p>
            {choiceId !== 'kilang-vulkanik' && (
              <div className="pt-2">
                <MillingFlowStage />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );

  // ===========================================================================
  // CULINARY HERITAGE STRIP (Clean photography WITHOUT captions underneath frames!)
  // ===========================================================================
  const renderCulinary = () => (
    <section
      id="inspirasi-dapur"
      className="py-16 sm:py-24 border-b"
      style={{
        backgroundColor: choiceId === 'batik-pesisir' ? '#132338' : choice.bg,
        color: choiceId === 'batik-pesisir' ? '#F8F8F4' : choice.ink,
        borderColor: choice.border,
      }}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h2
              className="leading-tight tracking-[-0.02em]"
              style={{
                fontFamily: choiceId === 'batik-pesisir' ? '"Space Grotesk", sans-serif' : '"Instrument Serif", serif',
                fontSize: 'clamp(32px, 3.8vw, 48px)',
              }}
            >
              Pulen untuk Masakan Rumahan hingga Dapur Besar
            </h2>
          </div>
          <p
            className="lg:col-span-5 text-sm leading-relaxed"
            style={{ color: choiceId === 'batik-pesisir' ? '#C8D3E0' : choice.muted }}
          >
            Dari sajian Sego Tempong harian dan Pecel Pitik kenduri sampai nasi goreng wajan restoran, daya serap air dan ketahanan bulir dijaga tetap seragam.
          </p>
        </div>

        {/* Clean visual mosaic: No captions pinned directly underneath photos (taste-skill House Rule 1) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CULINARY_OSING_ITEMS.map((item) => (
            <div key={item.title} className="space-y-3">
              <div className="text-sm font-bold">{item.title}</div>
              <div className={`overflow-hidden h-52 ${radiusClass}`}>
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
  );

  // ===========================================================================
  // WHOLESALE B2B DESK & FOOTER
  // ===========================================================================
  const renderQuoteAndFooter = () => (
    <>
      <section
        id="pesan-grosir"
        className="py-16 sm:py-24 border-b"
        style={{ backgroundColor: choice.surface, color: choice.ink, borderColor: choice.border }}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2
              className="leading-tight tracking-[-0.02em]"
              style={{
                fontFamily: choiceId === 'batik-pesisir' ? '"Space Grotesk", sans-serif' : '"Instrument Serif", serif',
                fontSize: 'clamp(30px, 3.5vw, 44px)',
                color: choice.ink,
              }}
            >
              Permintaan Penawaran Grosir &amp; Kontrak Muat
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: choice.muted }}>
              Pengiriman langsung dari pabrik Srono untuk distributor, toko sembako, hotel, dan rumah makan wilayah Jawa Timur serta Bali.
            </p>

            <div className="pt-4 border-t space-y-2.5 text-xs" style={{ borderColor: choice.border, color: choice.muted }}>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: choice.secondaryAccent }} />
                <span>Desa Wonosobo, Kec. Srono, Banyuwangi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0" style={{ color: choice.secondaryAccent }} />
                <span className="font-mono">+62 818-334-998</span>
              </div>
            </div>
          </div>

          <form onSubmit={onSubmitQuote} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor={`quote-name-${choiceId}`} className="block text-xs font-bold" style={{ color: choice.ink }}>
                  Nama Anda / Perusahaan
                </label>
                <input
                  id={`quote-name-${choiceId}`}
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Contoh: Pak Hendra / Toko Pangan"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-[8px] border text-xs outline-none"
                  style={{
                    backgroundColor: choice.bg,
                    borderColor: choice.border,
                    color: choice.ink,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={`quote-phone-${choiceId}`} className="block text-xs font-bold" style={{ color: choice.ink }}>
                  Nomor WhatsApp Aktif
                </label>
                <input
                  id={`quote-phone-${choiceId}`}
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-[8px] border text-xs outline-none"
                  style={{
                    backgroundColor: choice.bg,
                    borderColor: choice.border,
                    color: choice.ink,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={`quote-city-${choiceId}`} className="block text-xs font-bold" style={{ color: choice.ink }}>
                  Kota Tujuan Kirim
                </label>
                <input
                  id={`quote-city-${choiceId}`}
                  type="text"
                  required
                  value={clientCity}
                  onChange={(e) => setClientCity(e.target.value)}
                  placeholder="Surabaya / Denpasar / Jember"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-[8px] border text-xs outline-none"
                  style={{
                    backgroundColor: choice.bg,
                    borderColor: choice.border,
                    color: choice.ink,
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor={`quote-product-${choiceId}`} className="block text-xs font-bold" style={{ color: choice.ink }}>
                  Pilihan Varian Beras
                </label>
                <select
                  id={`quote-product-${choiceId}`}
                  value={selectedGrainPreset}
                  onChange={(e) => setSelectedGrainPreset(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-[8px] border text-xs outline-none"
                  style={{
                    backgroundColor: choice.bg,
                    borderColor: choice.border,
                    color: choice.ink,
                  }}
                >
                  {variants.map((v) => (
                    <option key={v.id} value={`${v.name} (${v.sizes})`}>
                      {v.name} ({v.sizes})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-bold" style={{ color: choice.ink }}>Estimasi Tonase Muat</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['1 Ton (Pickup)', '5 Ton (Engkel)', '12 Ton (CDD Long)', '25 Ton (Tronton)'].map((vol) => {
                  const active = clientVolume === vol;
                  return (
                    <button
                      type="button"
                      key={vol}
                      onClick={() => setClientVolume(vol)}
                      className="min-h-[44px] px-3 py-2 rounded-[8px] text-xs font-semibold border transition-colors"
                      style={{
                        backgroundColor: active ? choice.accent : choice.bg,
                        color: active ? choice.onAccent : choice.ink,
                        borderColor: active ? choice.accent : choice.border,
                      }}
                    >
                      {vol}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={quoteSubmitted}
                className="cta-press min-h-[48px] px-6 py-3 rounded-[8px] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto"
                style={{ backgroundColor: choice.accent, color: choice.onAccent }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{quoteSubmitted ? 'Membuka WhatsApp Sales...' : 'Kirim Permintaan via WhatsApp'}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <footer
        className="py-12"
        style={{ backgroundColor: choice.bg, color: choice.ink }}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <GajahOlingSeal className="w-8 h-8" />
                <span className="text-base font-bold">PP BUMI MAS / BERAS BUSUR</span>
              </div>
              <p className="text-xs leading-relaxed max-w-sm" style={{ color: choice.muted }}>
                Penggilingan dan pengolahan beras di Kecamatan Srono dengan kendali mutu pangan resmi dan jembatan timbang digital.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold" style={{ color: choice.ink }}>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border" style={{ borderColor: choice.border }}>
                  <KementanLogo className="w-4 h-4" />
                  <span>Izin Edar Kementan RI</span>
                </span>
                <span className="px-2.5 py-1 rounded-[6px] border" style={{ borderColor: choice.border }}>
                  Permentan No. 22/2025
                </span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="font-bold uppercase tracking-wider text-[11px]">Navigasi</div>
              <ul className="space-y-2" style={{ color: choice.muted }}>
                <li><a href="#koleksi-beras" className="hover:underline">Koleksi Beras</a></li>
                <li><a href="#kilang-proses" className="hover:underline">Alur Kilang</a></li>
                <li><a href="#inspirasi-dapur" className="hover:underline">Sajian Dapur</a></li>
                <li><a href="#pesan-grosir" className="hover:underline">Penawaran B2B</a></li>
                <li className="pt-2 border-t" style={{ borderColor: choice.border }}>
                  <button
                    type="button"
                    onClick={currentUser ? onOpenWorkstations : onOpenLogin}
                    className="font-bold inline-flex items-center gap-1.5 py-1"
                    style={{ color: isDarkWorld ? choice.accent : choice.ink }}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{currentUser ? 'Buka Stasiun Kerja ERP' : 'Login Staf Pabrik'}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs" style={{ color: choice.muted }}>
              <div className="font-bold uppercase tracking-wider text-[11px]" style={{ color: choice.ink }}>
                Kilang &amp; Kontak
              </div>
              <p>Desa Wonosobo, Kec. Srono, Banyuwangi, Jawa Timur</p>
              <p className="font-mono">WhatsApp: +62 818-334-998</p>
              <a
                href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                style={{ color: choice.ink }}
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>@berasbusur.id</span>
              </a>
            </div>
          </div>

          <div
            className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]"
            style={{ borderColor: choice.border, color: choice.muted }}
          >
            <div>&copy; {new Date().getFullYear()} PP BUMI MAS / Beras Busur.</div>
            <div>Wonosobo, Srono, Banyuwangi</div>
          </div>
        </div>
      </footer>
    </>
  );

  return (
    <div data-design={choiceId} className="w-full min-h-screen" style={{ backgroundColor: choice.bg, color: choice.ink }}>
      {renderHero()}
      {renderCatalog()}
      {renderMillingSection()}
      {renderCulinary()}
      {renderQuoteAndFooter()}
    </div>
  );
};
