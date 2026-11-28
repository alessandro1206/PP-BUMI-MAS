import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { useApp } from '../context/AppContext';
import {
  Instagram,
  MessageCircle,
  Shield,
  ChevronRight,
  SlidersHorizontal,
  ShoppingBag,
  MapPin,
  Phone,
  Clock,
  X,
  Compass,
  Sparkles,
} from 'lucide-react';
import {
  RiceVariantSettingsModal,
  DEFAULT_RICE_VARIANTS,
  RiceVariant,
} from './RiceVariantSettingsModal';
import { MillWeighbridgeStage } from './stages/MillWeighbridgeStage';
import { MillingFlowStage } from './stages/MillingFlowStage';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { BlurFade } from './magicui/blur-fade';
import { NumberTicker } from './magicui/number-ticker';
import { Marquee } from './magicui/marquee';
import { BorderBeam } from './magicui/border-beam';
import { GajahOlingDivider, GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
import { IjenTopographyBg } from './banyuwangi/IjenTopographyBg';
import { BanyuwangiTerroirSection } from './banyuwangi/BanyuwangiTerroirSection';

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

const MILLING_STAGES = [
  {
    code: '01',
    name: 'Uji Mutu & Tera',
    detail: 'Penimbangan legal terkalibrasi dan pengecekan kadar air serta hampa gabah kering giling.',
  },
  {
    code: '02',
    name: 'De-Stoner & Husker',
    detail: 'Pemisahan batu dan sekam bertahap agar keutuhan bulir kepala tetap terjaga.',
  },
  {
    code: '03',
    name: 'Optical Color Sorter',
    detail: 'Sensor optik memisahkan bulir kapur, kuning, dan benda asing secara otomatis.',
  },
  {
    code: '04',
    name: 'Mist Polishing',
    detail: 'Pengilapan kabut air murni untuk hasil beras bening kristal tanpa pemutih kimia.',
  },
  {
    code: '05',
    name: 'Sealed Bagging & Armada',
    detail: 'Pengemasan sak higienis 5kg, 10kg, dan 25kg siap muat ke Surabaya, Bali, dan Jawa.',
  },
];

const TERROIR_MARQUEE_ITEMS = [
  'WONOSOBO · SRONO · BANYUWANGI',
  'SUNRISE OF JAVA HARVEST',
  'LERENG VULKANIK GUNUNG IJEN',
  'MIST POLISHING AIR MURNI',
  '0% PEMUTIH & PEWANGI',
  'OPTICAL CCD COLOR SORTER',
  'STANDAR PERMENTAN NO. 22/2025',
  'LEGAL TERA METROLOGI',
];

export const PortalScreen: React.FC = () => {
  const { setActiveScreen, currentUser, setShowLoginModal } = useApp();
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [showVariantSettings, setShowVariantSettings] = useState(false);
  const [selectedGrainPreset, setSelectedGrainPreset] = useState<string>('Cap Putri Thailand (Premium 5kg/10kg/25kg)');
  const [activeHeroIndex, setActiveHeroIndex] = useState<number>(0);

  const heroSectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroMediaY = useTransform(scrollYProgress, [0, 1], [0, -18]);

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

  const activeVariant = variants[activeHeroIndex] || variants[0] || DEFAULT_RICE_VARIANTS[0];

  const handleSaveVariants = (updated: RiceVariant[]) => {
    setVariants(updated);
    setActiveHeroIndex(0);
    try {
      localStorage.setItem('beras_busur_variants_settings', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save variants', err);
    }
    setShowVariantSettings(false);
  };

  const handleResetVariants = () => {
    setVariants(DEFAULT_RICE_VARIANTS);
    setActiveHeroIndex(0);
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
  const [clientNotes, setClientNotes] = useState('');

  const handleOpenQuote = (grainName?: string) => {
    if (grainName) setSelectedGrainPreset(grainName);
    setQuoteModalOpen(true);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSubmitted(true);

    const waMsg = encodeURIComponent(
      `Halo Tim Sales PP BUMI MAS / Beras Busur Banyuwangi,\n\nSaya ingin meminta penawaran harga grosir beras:\n` +
        `- Nama: ${clientName || '-'}\n` +
        `- WhatsApp: ${clientPhone || '-'}\n` +
        `- Kota/Alamat: ${clientCity || '-'}\n` +
        `- Produk: ${selectedGrainPreset}\n` +
        `- Volume Kebutuhan: ${clientVolume}\n` +
        `- Catatan: ${clientNotes || '-'}\n\nTerima kasih.`
    );

    setTimeout(() => {
      window.open(`https://wa.me/62818334998?text=${waMsg}`, '_blank');
      setQuoteSubmitted(false);
      setQuoteModalOpen(false);
      setClientName('');
      setClientPhone('');
      setClientCity('');
      setClientNotes('');
    }, 900);
  };

  const flagshipCatalogVariant = variants[0] || DEFAULT_RICE_VARIANTS[0];
  const secondaryCatalogVariants = variants.slice(1);

  return (
    <div className="w-full bg-erp-canvas text-erp-strong pb-20">
      {/* =========================================================================
          1. ABOVE-THE-FOLD EDITORIAL HERO WITH IJEN TOPOGRAPHY & GRAIN SWITCHER
          (Immediately rendered visible at opacity 1 on first paint per Awwwards rule)
          ========================================================================= */}
      <section ref={heroSectionRef} className="relative overflow-hidden border-b border-erp-line">
        <IjenTopographyBg />

        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Editorial Narrative Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8 py-1 sm:py-3">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-erp-muted">
                  <Badge variant="gold" className="font-mono text-[10px]">
                    <Compass className="w-3 h-3" />
                    <span>SRONO · BANYUWANGI</span>
                  </Badge>
                  <span>8&deg;23&apos;S 114&deg;16&apos;E</span>
                  <span aria-hidden="true">/</span>
                  <span>THE SUNRISE OF JAVA</span>
                </div>

                <h1
                  className="font-serif text-erp-strong tracking-tight leading-[1.03]"
                  style={{ fontSize: 'clamp(36px, 4.9vw, 64px)' }}
                >
                  Beras Lereng Ijen, Presisi Tanpa Pemutih.
                </h1>

                <p className="text-sm sm:text-base text-erp-body leading-relaxed max-w-xl">
                  Dari sawah berair pegunungan Banyuwangi di Wonosobo, Srono, PP Bumi Mas memproses setiap gabah melalui pengeringan terukur, penyortiran optik CCD, dan pemolesan kabut air murni untuk keluarga hingga distributor tonase.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <a
                    href="#koleksi-beras"
                    className="min-h-[48px] px-6 py-3 rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-semibold text-sm inline-flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <span>Lihat Koleksi Beras</span>
                    <ChevronRight className="w-4 h-4" />
                  </a>

                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => handleOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                  >
                    <span>Minta Penawaran B2B</span>
                  </Button>
                </div>

                <div className="pt-4 border-t border-erp-line flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-erp-muted">
                  <span>Kemasan Resmi: <strong className="text-erp-strong">5kg, 10kg, 25kg</strong></span>
                  <span>Standar Mutu: <strong className="text-erp-strong">Permentan No. 22/2025</strong></span>
                  <span>Asal Panen: <strong className="text-erp-strong">Kelompok Tani Blambangan</strong></span>
                </div>
              </div>
            </div>

            {/* Interactive Flagship Grain Switcher Card (Single reserved BorderBeam focal) */}
            <div className="lg:col-span-5 flex flex-col">
              <Card className="relative overflow-hidden p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5 shadow-[var(--shadow-elevated)]">
                <BorderBeam />

                <div className="relative z-10 space-y-4">
                  {/* Grain Origin Selector Tabs */}
                  <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih Varian Beras Unggulan">
                    {variants.map((variant, idx) => {
                      const active = idx === activeHeroIndex;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveHeroIndex(idx)}
                          className={`relative min-h-[36px] px-3 py-1 rounded-[6px] text-[11px] font-semibold transition-colors ${
                            active ? 'text-erp-on-brand' : 'text-erp-body hover:text-erp-strong bg-erp-subtle'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-grain-tab"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-[6px] bg-erp-brand"
                            />
                          )}
                          <span className="relative z-10">{variant.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Animated Active Variant Preview */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeVariant.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <Badge variant="brand">{activeVariant.categoryBadge || 'Beras Pilihan'}</Badge>
                        <span className="text-erp-muted">{activeVariant.subBadge}</span>
                      </div>

                      <div>
                        <h2 className="font-serif text-3xl text-erp-strong leading-tight">
                          {activeVariant.name}
                        </h2>
                        <p className="text-xs sm:text-sm text-erp-body mt-1.5 leading-relaxed line-clamp-2">
                          {activeVariant.description}
                        </p>
                      </div>

                      <motion.div
                        style={{ y: heroMediaY }}
                        className="rounded-control overflow-hidden bg-erp-subtle border border-erp-line"
                      >
                        <img
                          src={activeVariant.image}
                          alt={`Kemasan dan butir ${activeVariant.name}`}
                          className={`w-full h-44 sm:h-48 ${
                            activeVariant.image.includes('pulau-pandan') ? 'object-contain p-2' : 'object-cover'
                          }`}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=800&q=80';
                          }}
                        />
                        <div className="px-3.5 py-2.5 bg-[#132F22] text-[#F2EFE7] flex items-center justify-between text-xs font-mono">
                          <span>{activeVariant.millingGrade}</span>
                          <span className="font-bold text-[#FDE047]">{activeVariant.sizes}</span>
                        </div>
                      </motion.div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="relative z-10 pt-1">
                  <a
                    href={`https://wa.me/62818334998?text=${encodeURIComponent(
                      `Halo Admin PP Bumi Mas / Beras Busur, saya ingin menanyakan harga terbaru untuk Beras ${activeVariant.name} (${activeVariant.sizes}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover py-2.5 px-4 font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Tanya Harga {activeVariant.name}</span>
                  </a>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Continuous Banyuwangi Terroir Strip (Magic UI Marquee) */}
        <div className="relative z-10 border-t border-erp-line bg-erp-chrome/90 py-3">
          <Marquee durationSeconds={42}>
            {TERROIR_MARQUEE_ITEMS.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.14em] text-erp-muted whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-erp-gold" />
                <span>{item}</span>
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 space-y-16 sm:space-y-24 pt-12 sm:pt-16">
        {/* =========================================================================
            2. RULED MILL STANDARDS LEDGER (NumberTicker Precision Specs)
            ========================================================================= */}
        <section className="border-y border-erp-line py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-bold text-erp-brand-text">
                <NumberTicker value={0} suffix="% Kimia" />
              </div>
              <div className="text-sm font-bold text-erp-strong">Tanpa Pemutih &amp; Pewangi</div>
              <div className="text-xs text-erp-muted">Bening kristal murni dari mist polisher air Srono.</div>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-bold text-erp-brand-text">
                <NumberTicker value={100} suffix="% Optik" />
              </div>
              <div className="text-sm font-bold text-erp-strong">Optical CCD Color Sorter</div>
              <div className="text-xs text-erp-muted">Penyortiran presisi membuang bulir kuning dan kerikil.</div>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-bold text-erp-brand-text">
                <NumberTicker value={14} prefix="Maks " suffix="%" />
              </div>
              <div className="text-sm font-bold text-erp-strong">Standar Permentan 22/2025</div>
              <div className="text-xs text-erp-muted">Kadar air gabah dikontrol sebelum masuk mesin giling.</div>
            </div>

            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-bold text-erp-brand-text">
                <NumberTicker value={24} suffix=" Jam" />
              </div>
              <div className="text-sm font-bold text-erp-strong">Legal Tera &amp; Audit Cloud</div>
              <div className="text-xs text-erp-muted">Setiap truk masuk &amp; DO keluar tersinkron ke Cloudflare D1.</div>
            </div>
          </div>
        </section>

        <GajahOlingDivider label="Terroir Tanah Blambangan" />

        <BanyuwangiTerroirSection />

        <GajahOlingDivider label="Koleksi Beras Busur" />

        {/* =========================================================================
            3. ASYMMETRIC GRAIN CATALOG (#koleksi-beras)
            ========================================================================= */}
        <section id="koleksi-beras" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-mono uppercase tracking-wider text-erp-gold-text font-bold">
                Edisi Kilang Wonosobo
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl text-erp-strong leading-tight">
                Empat Karakter Beras untuk Rumah Tangga hingga Distributor
              </h2>
              <p className="text-sm text-erp-body leading-relaxed">
                Seluruh varian digiling langsung dari gabah terseleksi dan tersedia dalam kemasan 5kg, 10kg, serta karung niaga 25kg.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setShowVariantSettings(true)}
              className="self-start md:self-auto"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-erp-brand-text" />
              <span>Atur Varian Katalog</span>
            </Button>
          </div>

          {/* Asymmetric Flagship Row + 3 Supporting Columns on Desktop */}
          <div className="space-y-5">
            {flagshipCatalogVariant && (
              <BlurFade delay={0.02}>
                <Card className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:border-erp-line-strong transition-colors">
                  <div className="lg:col-span-5 h-56 sm:h-64 rounded-control overflow-hidden bg-erp-subtle flex items-center justify-center p-2">
                    <img
                      src={flagshipCatalogVariant.image}
                      alt={flagshipCatalogVariant.name}
                      className={`w-full h-full rounded-[6px] ${
                        flagshipCatalogVariant.image.includes('pulau-pandan') ? 'object-contain' : 'object-cover'
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80';
                      }}
                    />
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="gold">
                        <Sparkles className="w-3 h-3" />
                        <span>Lini Unggulan Kilang</span>
                      </Badge>
                      <Badge variant="brand">{flagshipCatalogVariant.categoryBadge || 'Beras Pilihan'}</Badge>
                      <span className="text-xs font-mono text-erp-muted">{flagshipCatalogVariant.subBadge}</span>
                    </div>

                    <div>
                      <h3 className="font-serif text-2xl sm:text-3xl text-erp-strong">{flagshipCatalogVariant.name}</h3>
                      <p className="text-sm text-erp-body mt-2 leading-relaxed">{flagshipCatalogVariant.description}</p>
                    </div>

                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-y border-erp-line py-3 text-xs">
                      <div>
                        <dt className="text-erp-muted">Kemasan</dt>
                        <dd className="font-bold text-erp-strong mt-0.5">{flagshipCatalogVariant.sizes}</dd>
                      </div>
                      <div>
                        <dt className="text-erp-muted">Standar Mutu</dt>
                        <dd className="font-bold text-erp-strong mt-0.5">{flagshipCatalogVariant.millingGrade}</dd>
                      </div>
                      <div>
                        <dt className="text-erp-muted">Kanal Distribusi</dt>
                        <dd className="font-bold text-erp-strong mt-0.5">
                          {flagshipCatalogVariant.availableOnMarketplace ? 'Grosir, Shopee & Tokopedia' : 'Pabrik & Agen Resmi'}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={`https://wa.me/62818334998?text=${encodeURIComponent(
                          `Halo Admin PP Bumi Mas / Beras Busur, saya ingin menanyakan harga terbaru untuk Beras ${flagshipCatalogVariant.name} (${flagshipCatalogVariant.sizes}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-5 py-2.5 rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-semibold text-xs inline-flex items-center gap-2 transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Tanya Harga Grosir</span>
                      </a>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleOpenQuote(`${flagshipCatalogVariant.name} (${flagshipCatalogVariant.sizes})`)}
                      >
                        Ajukan Kontrak Tonase
                      </Button>
                    </div>
                  </div>
                </Card>
              </BlurFade>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {secondaryCatalogVariants.map((v, idx) => (
                <BlurFade key={v.id} delay={0.06 * (idx + 1)}>
                  <Card className="h-full p-5 flex flex-col justify-between gap-5 hover:border-erp-line-strong transition-colors">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <Badge variant="brand">{v.categoryBadge || 'Beras Pilihan'}</Badge>
                        <span className="font-mono text-erp-muted truncate">{v.subBadge}</span>
                      </div>

                      <div className="h-44 rounded-control overflow-hidden bg-erp-subtle flex items-center justify-center p-1">
                        <img
                          src={v.image}
                          alt={v.name}
                          className={`w-full h-full rounded-[6px] ${
                            v.image.includes('pulau-pandan') ? 'object-contain' : 'object-cover'
                          }`}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80';
                          }}
                        />
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-erp-strong">{v.name}</h3>
                        <p className="text-xs text-erp-body mt-1 leading-relaxed line-clamp-3">
                          {v.description}
                        </p>
                      </div>

                      <dl className="space-y-1.5 text-xs border-t border-erp-line pt-3">
                        <div className="flex justify-between gap-2">
                          <dt className="text-erp-muted">Kemasan</dt>
                          <dd className="font-semibold text-erp-strong">{v.sizes}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-erp-muted">Mutu</dt>
                          <dd className="font-semibold text-erp-strong">{v.millingGrade}</dd>
                        </div>
                      </dl>

                      {v.availableOnMarketplace && (
                        <div className="bg-erp-subtle text-erp-body px-3 py-2 rounded-control flex items-center gap-2 text-[11px] font-semibold">
                          <ShoppingBag className="w-3.5 h-3.5 text-erp-brand-text shrink-0" />
                          <span>Tersedia di Shopee &amp; Tokopedia</span>
                        </div>
                      )}
                    </div>

                    <a
                      href={`https://wa.me/62818334998?text=${encodeURIComponent(
                        `Halo Admin PP Bumi Mas / Beras Busur, saya ingin menanyakan harga terbaru untuk Beras ${v.name} (${v.sizes}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] w-full rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover py-2.5 px-3 font-semibold text-xs flex items-center justify-center gap-2 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Tanya Harga Grosir</span>
                    </a>
                  </Card>
                </BlurFade>
              ))}
            </div>
          </div>
        </section>

        <GajahOlingDivider label="Sistem Kilang Digital" />

        {/* =========================================================================
            4. STAGESHOW DIGITAL MILL SYSTEM (#kilang-proses)
            ========================================================================= */}
        <section id="kilang-proses" className="space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-erp-brand-text font-bold">
                Operasional Kilang Terintegrasi
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl text-erp-strong leading-tight">
                Transparansi Timbangan hingga Pembayaran Suplier
              </h2>
              <p className="text-sm text-erp-body leading-relaxed">
                Setiap truk gabah yang masuk ke jembatan timbang RS-232 dihitung kadar air dan tara karungnya secara otomatis, lalu diteruskan ke antrean transfer BCA dan sinkron ke seluruh bagian gudang melalui Cloudflare D1.
              </p>
              <ul className="space-y-2 text-xs text-erp-body pt-1">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-erp-brand-text">01.</span>
                  <span>Pembacaan bobot langsung dari indikator serial timbangan &amp; kamera CCTV plat nomor.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-erp-brand-text">02.</span>
                  <span>Potongan rafaksi kadar air &amp; tara sak transparan tercetak di slip STT.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-bold text-erp-brand-text">03.</span>
                  <span>Owner menjadwalkan harga &amp; mengirim bukti transfer BCA langsung dari konsol cloud.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <MillWeighbridgeStage />
            </div>
          </div>

          <Card className="p-6 sm:p-8 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 pb-6 border-b border-erp-line">
              {MILLING_STAGES.map((stage) => (
                <div key={stage.code} className="space-y-1.5">
                  <div className="text-xs font-mono font-bold text-erp-gold-text">TAHAP {stage.code}</div>
                  <h3 className="text-sm font-bold text-erp-strong">{stage.name}</h3>
                  <p className="text-xs text-erp-muted leading-relaxed">{stage.detail}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <MillingFlowStage />
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-erp-muted font-bold">
                  Sinkronisasi Lini Giling &amp; DO
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl text-erp-strong leading-tight">
                  Stok Barang Jadi dan Rencana Muat Terhitung Otomatis
                </h3>
                <p className="text-xs sm:text-sm text-erp-body leading-relaxed">
                  Saat bagian gudang mengonfirmasi hasil cor dari stapel bahan ke beras jadi, stok karung sak dan alokasi surat jalan truk langsung terbarui di database utama Cloudflare D1.
                </p>
              </div>
            </div>
          </Card>
        </section>

        <GajahOlingDivider label="Banyuwangi & Dapur Osing" />

        {/* =========================================================================
            5. BANYUWANGI TERROIR & DAPUR OSING (#tentang-busur & #inspirasi-dapur)
            ========================================================================= */}
        <section id="tentang-busur" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 rounded-card overflow-hidden border border-erp-line bg-erp-subtle">
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80"
              alt="Sajian nasi hangat hasil gilingan PP Bumi Mas Banyuwangi"
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-5 lg:pl-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-erp-gold-text font-bold">
              <span>Jejak Panen Tanah Blambangan</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-erp-strong leading-tight">
              Bermitra Langsung dengan Kelompok Tani Lereng Gunung Ijen
            </h2>
            <p className="text-sm text-erp-body leading-relaxed">
              Dari sentra sawah Srono hingga pengairan kaki Gunung Ijen, keluarga PP Bumi Mas merawat rantai panen tanpa perantara berlebih. Gabah dijaga kadar airnya, digiling higienis tanpa bahan kimia, sehingga karakter manis nasi khas Banyuwangi tetap autentik di setiap hidangan.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#pesan-grosir"
                className="min-h-[44px] px-5 py-2.5 rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-semibold text-xs inline-flex items-center transition"
              >
                Ajukan Kerja Sama Pasokan
              </a>
              <a
                href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-control border border-erp-line bg-erp-surface hover:bg-erp-subtle text-erp-strong font-semibold text-xs inline-flex items-center gap-2 transition"
              >
                <Instagram className="w-4 h-4 text-erp-brand-text" />
                <span>@berasbusur.id</span>
              </a>
            </div>
          </div>
        </section>

        <section id="inspirasi-dapur" className="bg-erp-subtle rounded-card p-6 sm:p-8 border border-erp-line space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-erp-strong">
                Dari Sego Tempong Banyuwangi Hingga Dapur Restoran
              </h2>
              <p className="text-xs sm:text-sm text-erp-body mt-1">
                Karakter bulir utuh dan daya serap sambal maupun santan yang konsisten untuk sajian Jawa Timur hingga Bali.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Sego Tempong Banyuwangi',
                note: 'Nasi pulen hangat berpadu pas dengan pedas segar sambal ranti.',
                img: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=500&q=80',
              },
              {
                title: 'Pecel Pitik Desa Kemiren',
                note: 'Sajian pusaka Osing dengan kelapa parut berbumbu dan kemiri sangrai.',
                img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80',
              },
              {
                title: 'Nasi Kuning Tumpeng',
                note: 'Warna kunyit meresap bersih dengan bentuk bulir kepala utuh.',
                img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80',
              },
              {
                title: 'Nasi Goreng Resto',
                note: 'Ketahanan bulir kuat untuk masakan wok api besar berstandar kafe.',
                img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=500&q=80',
              },
            ].map((dish) => (
              <Card key={dish.title} className="rounded-[10px] p-3 space-y-2.5">
                <img src={dish.img} alt={dish.title} className="w-full h-32 object-cover rounded-control" />
                <div>
                  <div className="text-xs font-bold text-erp-strong">{dish.title}</div>
                  <div className="text-[11px] text-erp-muted mt-0.5">{dish.note}</div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* =========================================================================
            6. DIRECT COMMERCIAL B2B QUOTE SECTION (#pesan-grosir)
            ========================================================================= */}
        <section id="pesan-grosir">
          <Card className="p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="text-xs font-mono uppercase tracking-wider text-erp-brand-text font-bold">
                  Penjualan Tangan Pertama Pabrik
                </div>
                <h2 className="font-serif text-3xl text-erp-strong leading-tight">
                  Minta Penawaran Harga Grosir &amp; Kontrak Pasokan
                </h2>
                <p className="text-sm text-erp-body leading-relaxed">
                  Melayani pengiriman langsung dari kilang Wonosobo, Srono untuk distributor, toko beras, jaringan katering, hingga rumah makan di Jawa Timur dan Bali.
                </p>

                <div className="pt-3 border-t border-erp-line space-y-2.5 text-xs text-erp-body">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-erp-brand-text shrink-0 mt-0.5" />
                    <span>Wonosobo, Kec. Srono, Kabupaten Banyuwangi, Jawa Timur 68471</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-erp-brand-text shrink-0" />
                    <span className="font-mono">+62 818-334-998</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-erp-brand-text shrink-0" />
                    <span>Operasional Kantor: Senin - Sabtu, 07:30 - 16:30 WIB</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleQuoteSubmit} className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="quote-name" className="block text-xs font-bold text-erp-strong">
                      Nama Anda / Nama Usaha
                    </label>
                    <Input
                      id="quote-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Contoh: Pak Hendra / Toko Pangan Jaya"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quote-phone" className="block text-xs font-bold text-erp-strong">
                      Nomor WhatsApp Aktif
                    </label>
                    <Input
                      id="quote-phone"
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Contoh: 0812-3456-7890"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quote-city" className="block text-xs font-bold text-erp-strong">
                      Kota Tujuan Pengiriman
                    </label>
                    <Input
                      id="quote-city"
                      type="text"
                      required
                      value={clientCity}
                      onChange={(e) => setClientCity(e.target.value)}
                      placeholder="Contoh: Surabaya / Denpasar / Banyuwangi"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="quote-product" className="block text-xs font-bold text-erp-strong">
                      Pilihan Varian Beras
                    </label>
                    <select
                      id="quote-product"
                      value={selectedGrainPreset}
                      onChange={(e) => setSelectedGrainPreset(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-control border border-erp-line bg-erp-surface text-erp-strong text-xs outline-none focus-visible:ring-2 focus-visible:ring-erp-brand"
                    >
                      <option value="Cap Putri Thailand (Premium 5kg/10kg/25kg)">Cap Putri Thailand (5kg/10kg/25kg)</option>
                      <option value="Pulau Pandan (Beras Punel Mutu Pilihan)">Pulau Pandan (Beras Punel Pilihan)</option>
                      <option value="Sri Arum (Beras Wangi & Pulen)">Sri Arum (Beras Wangi &amp; Pulen)</option>
                      <option value="Cap Betet Super Kepala (10kg/20kg/25kg)">Cap Betet Super Kepala (10kg/20kg/25kg)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-erp-strong">Estimasi Tonase Kirim</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['1 Ton (Pickup)', '5 Ton (Engkel)', '12 Ton (CDD Long)', '25 Ton (Tronton)'].map((vol) => (
                      <button
                        type="button"
                        key={vol}
                        onClick={() => setClientVolume(vol)}
                        className={`min-h-[44px] px-3 py-2 rounded-control text-xs font-bold border transition ${
                          clientVolume === vol
                            ? 'bg-erp-brand text-erp-on-brand border-transparent'
                            : 'bg-erp-subtle text-erp-strong border-erp-line hover:border-erp-line-strong'
                        }`}
                      >
                        {vol}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <Button type="submit" size="lg" disabled={quoteSubmitted} className="w-full sm:w-auto text-xs sm:text-sm">
                    <MessageCircle className="w-4 h-4" />
                    <span>{quoteSubmitted ? 'Membuka WhatsApp Sales...' : 'Kirim Permintaan via WhatsApp'}</span>
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </section>

        {/* =========================================================================
            7. HONEST 3-COLUMN BANYUWANGI FOOTER
            ========================================================================= */}
        <footer className="border-t border-erp-line pt-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <GajahOlingSeal className="w-8 h-8" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-erp-strong">PP BUMI MAS</span>
                    <Badge variant="brand" className="font-mono text-[10px]">BERAS BUSUR</Badge>
                  </div>
                  <div className="text-[11px] font-mono text-erp-muted">Wonosobo · Srono · Banyuwangi</div>
                </div>
              </div>
              <p className="text-xs text-erp-body max-w-sm leading-relaxed">
                Kilang penggilingan dan pengolahan beras di Banyuwangi, Jawa Timur. Dikelola dengan kendali mutu pangan resmi dan pencatatan timbangan digital.
              </p>

              <div className="pt-2 flex flex-wrap gap-2">
                <Badge variant="brand" className="py-1">
                  <KementanLogo className="w-4 h-4 shrink-0" />
                  <span>Izin Edar Kementan RI</span>
                </Badge>
                <Badge>Permentan No. 22/2025</Badge>
                <Badge>Halal &amp; Merek Terdaftar</Badge>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="font-bold text-erp-strong uppercase tracking-wider text-[11px]">Navigasi</div>
              <ul className="space-y-2 text-erp-body">
                <li><a href="#koleksi-beras" className="hover:text-erp-brand-text">Koleksi Beras</a></li>
                <li><a href="#kilang-proses" className="hover:text-erp-brand-text">Kilang &amp; Sistem Digital</a></li>
                <li><a href="#tentang-busur" className="hover:text-erp-brand-text">Asal Padi Ijen</a></li>
                <li><a href="#inspirasi-dapur" className="hover:text-erp-brand-text">Dapur Osing</a></li>
                <li><a href="#pesan-grosir" className="hover:text-erp-brand-text">Penawaran B2B</a></li>
                <li className="pt-2 border-t border-erp-line">
                  <button
                    type="button"
                    onClick={() => {
                      if (currentUser) {
                        setActiveScreen('SCREEN_WORKSTATIONS');
                      } else {
                        setShowLoginModal(true);
                      }
                    }}
                    className="text-erp-brand-text font-bold hover:underline inline-flex items-center gap-1.5 py-1"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{currentUser ? 'Buka Stasiun Kerja ERP' : 'Login Staf Pabrik'}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs text-erp-body">
              <div className="font-bold text-erp-strong uppercase tracking-wider text-[11px]">Lokasi &amp; Kontak Pabrik</div>
              <p className="leading-relaxed">Wonosobo, Kec. Srono, Kabupaten Banyuwangi, Jawa Timur 68471</p>
              <p className="font-mono">WhatsApp: +62 818-334-998</p>
              <p>Instagram: @berasbusur.id</p>
            </div>
          </div>

          <div className="pt-6 border-t border-erp-line flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-erp-muted">
            <div>&copy; {new Date().getFullYear()} PP BUMI MAS / Beras Busur.</div>
            <div>Wonosobo, Srono, Banyuwangi, Jawa Timur</div>
          </div>
        </footer>
      </div>

      {/* Animated Quote Modal */}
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
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="bg-erp-surface text-erp-strong rounded-card max-w-lg w-full p-6 space-y-5 border border-erp-line-strong shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-erp-line pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase text-erp-brand-text font-bold">Penawaran Resmi B2B</span>
                  <h3 className="text-lg font-bold text-erp-strong">Minta Penawaran Beras Busur</h3>
                </div>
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
