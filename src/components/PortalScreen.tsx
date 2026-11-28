import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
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
import { GajahOlingCornerFiligree, GajahOlingSeal } from './banyuwangi/GajahOlingMotif';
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
    <circle cx="50" cy="50" r="48" fill="#1d3540" stroke="#9e6814" strokeWidth="2.5" />
    <circle cx="50" cy="50" r="44" fill="#14262e" stroke="#e2a84b" strokeWidth="1" strokeDasharray="2.5 2" />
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

const MILLING_PROCESS = [
  { step: 'Tera & Timbang Digital', desc: 'Pembacaan bobot jembatan timbang dan kadar air tercatat otomatis sebelum gabah masuk silo.' },
  { step: 'Pemisahan De-Stoner', desc: 'Menyingkirkan pasir, batu halus, serta hampa agar kebersihan bahan dasar terjaga.' },
  { step: 'Sortir Optik CCD', desc: 'Pemindaian optik memisahkan bulir kapur dan kuning secara konsisten pada lini giling.' },
  { step: 'Mist Polishing Air Murni', desc: 'Kabut air bersih mengilapkan permukaan beras tanpa zat pemutih maupun pewangi kimia.' },
  { step: 'Karung Segel Kilang', desc: 'Dikemas rapat ukuran 5kg, 10kg, dan 25kg siap muat armada distribusi Jawa Timur dan Bali.' },
];

const CULINARY_OSING_ITEMS = [
  {
    title: 'Sego Tempong Harian',
    img: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Pecel Pitik Kenduri',
    img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Nasi Tumpeng Kuning',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Nasi Goreng Dapur Api',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=720&q=80',
  },
];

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
          1. LUMBUNG OSING ARCHITECTURAL LEDGER HERO (100svh, zero eyebrow)
          ===================================================================== */}
      <section className="relative border-b border-erp-line bg-erp-canvas min-h-[calc(100svh-64px)] flex items-stretch">
        <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 flex">
          <div className="grid grid-cols-1 lg:grid-cols-12 border-x border-erp-line w-full">
            {/* Left Column: Teak Ledger + Specimen Manifest */}
            <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-erp-line relative overflow-hidden">
              <GajahOlingCornerFiligree className="w-36 h-36 absolute top-0 right-0" />

              <div className="relative z-10 space-y-6 my-auto">
                <h1
                  className="font-serif tracking-[-0.025em] leading-[1.03] text-erp-strong"
                  style={{ fontSize: 'clamp(40px, 4.8vw, 68px)' }}
                >
                  Lumbung Beras Alami, Dari Panen ke Karung.
                </h1>

                <p className="text-sm sm:text-base leading-relaxed max-w-lg text-erp-body">
                  PP Bumi Mas menjaga mutu empat karakter beras unggulan lewat pengawasan kadar air, sortir warna optik, dan pencatatan timbangan pabrik yang terbuka di Srono, Banyuwangi.
                </p>
              </div>

              <div className="relative z-10 space-y-5">
                {/* Tactile 2x2 Specimen Grid (zero ellipsis, instant Emil Kowalski switch) */}
                <div
                  className="grid grid-cols-2 border-t border-l border-erp-line"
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
                        className={`min-h-[46px] px-4 py-2.5 text-left text-xs font-semibold border-r border-b border-erp-line transition-colors ${
                          active
                            ? 'bg-erp-brand text-erp-on-brand'
                            : 'bg-erp-surface text-erp-strong hover:bg-erp-subtle'
                        }`}
                      >
                        <span className="block">{v.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#koleksi-beras"
                    className="cta-press min-h-[46px] px-6 py-3 rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-semibold text-xs sm:text-sm inline-flex items-center gap-2"
                  >
                    <span>Buka Daftar Beras</span>
                    <ChevronRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                    className="min-h-[46px] px-5 py-3 rounded-control border border-erp-line-strong bg-transparent hover:bg-erp-subtle text-erp-strong font-semibold text-xs sm:text-sm"
                  >
                    Pesan Skala Tonase
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Framed Photograph & Tabular Spec Strip */}
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6 bg-erp-surface">
              <div className="overflow-hidden rounded-control h-[340px] sm:h-[440px] lg:h-[500px] border border-erp-line my-auto bg-erp-subtle">
                <img
                  src={activeVariant.image}
                  alt={activeVariant.name}
                  className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                    activeVariant.image.includes('pulau-pandan') ? 'object-contain p-4' : 'object-cover'
                  }`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=900&q=80';
                  }}
                />
              </div>

              <dl className="grid grid-cols-3 border-t border-erp-line pt-4 gap-4 text-xs">
                <div>
                  <dt className="text-erp-muted">Varian Terpilih</dt>
                  <dd className="font-bold mt-1 text-erp-strong">{activeVariant.name}</dd>
                </div>
                <div>
                  <dt className="text-erp-muted">Karung Tersedia</dt>
                  <dd className="font-mono font-bold mt-1 text-erp-strong">{activeVariant.sizes}</dd>
                </div>
                <div>
                  <dt className="text-erp-muted">Karakter Giling</dt>
                  <dd className="font-bold mt-1 text-erp-strong">{activeVariant.millingGrade}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. 4-COLUMN ARCHITECTURAL FOLIO CATALOG (#koleksi-beras)
          ===================================================================== */}
      <section id="koleksi-beras" className="py-16 sm:py-24 border-b border-erp-line bg-erp-canvas">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-xl">
              <h2
                className="font-serif leading-tight tracking-[-0.02em] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 3.8vw, 48px)' }}
              >
                Empat Karakter Beras Harian Kilang
              </h2>
              <p className="text-sm leading-relaxed text-erp-body">
                Dipilih untuk kebutuhan meja makan rumah tangga, katering, maupun pasokan kontrak toko beras.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setShowVariantSettings(true)}
              className="self-start md:self-auto text-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-erp-gold-text" />
              <span>Ubah Daftar Varian</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-erp-line">
            {variants.map((v, idx) => (
              <div
                key={v.id}
                className="p-6 border-r border-b border-erp-line bg-erp-surface flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="font-mono text-xs font-bold text-erp-gold-text">
                    SPEC 0{idx + 1} · {v.subBadge}
                  </div>
                  <div className="overflow-hidden rounded-control h-44 border border-erp-line bg-erp-canvas">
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
                    <h3 className="font-serif text-xl font-bold text-erp-strong">{v.name}</h3>
                    <p className="text-xs leading-relaxed mt-1.5 text-erp-body">{v.description}</p>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-erp-line text-xs">
                  <div className="flex justify-between">
                    <span className="text-erp-muted">Kemasan</span>
                    <span className="font-mono font-bold text-erp-strong">{v.sizes}</span>
                  </div>
                  <a
                    href={getWhatsAppHref(v)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-press min-h-[42px] w-full rounded-control bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-semibold text-xs flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Tanya Harga</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. RULED MILLING PROCESS & STAGESHOW DIGITAL TELEMETRY (#kilang-proses)
          ===================================================================== */}
      <section id="kilang-proses" className="py-16 sm:py-24 border-b border-erp-line bg-erp-surface">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2
                className="font-serif leading-tight tracking-[-0.02em] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 3.8vw, 48px)' }}
              >
                Dari Gabah Basah ke Beras Segel dalam Satu Alur
              </h2>
              <p className="text-sm leading-relaxed text-erp-body">
                Pengolahan dilakukan langsung tanpa melalui gudang perantara yang panjang, sehingga timbangan suplier, kadar air, hingga muat truk tercatat dalam satu buku digital pabrik.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-erp-line border-t border-erp-line">
              {MILLING_PROCESS.map((stage, idx) => (
                <div key={stage.step} className="py-4 grid grid-cols-12 gap-4 items-baseline">
                  <span className="col-span-2 sm:col-span-1 font-mono text-xs font-bold text-erp-gold-text">
                    0{idx + 1}
                  </span>
                  <span className="col-span-10 sm:col-span-4 text-sm font-bold text-erp-strong">
                    {stage.step}
                  </span>
                  <span className="col-span-12 sm:col-span-7 text-xs sm:text-sm leading-relaxed text-erp-body">
                    {stage.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <MillWeighbridgeStage />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-serif text-2xl sm:text-3xl leading-tight text-erp-strong">
                Penimbangan Legal &amp; Transfer Terjadwal
              </h3>
              <p className="text-sm leading-relaxed text-erp-body">
                Setiap truk yang menimbang di pos masuk terhubung langsung ke jadwal harga beli dan transfer bank oleh bagian keuangan tanpa kertas tercecer.
              </p>
              <div className="pt-2">
                <MillingFlowStage />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. OSING & NUSANTARA KITCHEN MOSAIC (#inspirasi-dapur)
          ===================================================================== */}
      <section id="inspirasi-dapur" className="py-16 sm:py-24 border-b border-erp-line bg-erp-canvas">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h2
                className="font-serif leading-tight tracking-[-0.02em] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 3.8vw, 48px)' }}
              >
                Pulen untuk Masakan Rumahan hingga Dapur Besar
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm leading-relaxed text-erp-body">
              Dari sajian Sego Tempong harian dan Pecel Pitik kenduri sampai nasi goreng wajan restoran, daya serap air dan ketahanan bulir dijaga tetap seragam.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CULINARY_OSING_ITEMS.map((item) => (
              <div key={item.title} className="space-y-3">
                <div className="text-sm font-bold text-erp-strong">{item.title}</div>
                <div className="overflow-hidden rounded-control h-52 border border-erp-line bg-erp-subtle">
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
          5. COMMERCIAL B2B ORDER DESK (#pesan-grosir)
          ===================================================================== */}
      <section id="pesan-grosir" className="py-16 sm:py-24 border-b border-erp-line bg-erp-surface">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2
              className="font-serif leading-tight tracking-[-0.02em] text-erp-strong"
              style={{ fontSize: 'clamp(30px, 3.5vw, 44px)' }}
            >
              Permintaan Penawaran Grosir &amp; Kontrak Muat
            </h2>
            <p className="text-sm leading-relaxed text-erp-body">
              Pengiriman langsung dari pabrik Srono untuk distributor, toko sembako, hotel, dan rumah makan wilayah Jawa Timur serta Bali.
            </p>

            <div className="pt-4 border-t border-erp-line space-y-2.5 text-xs text-erp-body">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-erp-gold-text" />
                <span>Desa Wonosobo, Kec. Srono, Banyuwangi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-erp-gold-text" />
                <span className="font-mono">+62 818-334-998</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleQuoteSubmit} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="quote-name" className="block text-xs font-bold text-erp-strong">
                  Nama Anda / Perusahaan
                </label>
                <Input
                  id="quote-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Contoh: Pak Hendra / Toko Pangan"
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
                  placeholder="0812-xxxx-xxxx"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quote-city" className="block text-xs font-bold text-erp-strong">
                  Kota Tujuan Kirim
                </label>
                <Input
                  id="quote-city"
                  type="text"
                  required
                  value={clientCity}
                  onChange={(e) => setClientCity(e.target.value)}
                  placeholder="Surabaya / Denpasar / Jember"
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
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-control border border-erp-line bg-erp-canvas text-erp-strong text-xs outline-none focus-visible:ring-2 focus-visible:ring-erp-brand"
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
              <span className="block text-xs font-bold text-erp-strong">Estimasi Tonase Muat</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['1 Ton (Pickup)', '5 Ton (Engkel)', '12 Ton (CDD Long)', '25 Ton (Tronton)'].map((vol) => {
                  const active = clientVolume === vol;
                  return (
                    <button
                      type="button"
                      key={vol}
                      onClick={() => setClientVolume(vol)}
                      className={`min-h-[44px] px-3 py-2 rounded-control text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-erp-brand text-erp-on-brand border-erp-brand'
                          : 'bg-erp-canvas text-erp-strong border-erp-line hover:bg-erp-subtle'
                      }`}
                    >
                      {vol}
                    </button>
                  );
                })}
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
      </section>

      {/* =====================================================================
          6. ARCHITECTURAL 3-COLUMN FOOTER
          ===================================================================== */}
      <footer className="py-12 bg-erp-canvas text-erp-strong">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <GajahOlingSeal className="w-8 h-8" />
                <span className="text-base font-bold">PP BUMI MAS / BERAS BUSUR</span>
              </div>
              <p className="text-xs leading-relaxed max-w-sm text-erp-body">
                Penggilingan dan pengolahan beras di Kecamatan Srono dengan kendali mutu pangan resmi dan jembatan timbang digital.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-control border border-erp-line bg-erp-surface">
                  <KementanLogo className="w-4 h-4" />
                  <span>Izin Edar Kementan RI</span>
                </span>
                <span className="px-2.5 py-1 rounded-control border border-erp-line bg-erp-surface">
                  Permentan No. 22/2025
                </span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="font-bold uppercase tracking-wider text-[11px]">Navigasi</div>
              <ul className="space-y-2 text-erp-body">
                <li><a href="#koleksi-beras" className="hover:underline">Koleksi Beras</a></li>
                <li><a href="#kilang-proses" className="hover:underline">Alur Kilang</a></li>
                <li><a href="#inspirasi-dapur" className="hover:underline">Sajian Dapur</a></li>
                <li><a href="#pesan-grosir" className="hover:underline">Penawaran B2B</a></li>
                <li className="pt-2 border-t border-erp-line">
                  <button
                    type="button"
                    onClick={() => (currentUser ? setActiveScreen('SCREEN_WORKSTATIONS') : setShowLoginModal(true))}
                    className="font-bold inline-flex items-center gap-1.5 py-1 text-erp-brand-text hover:underline"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{currentUser ? 'Buka Stasiun Kerja ERP' : 'Login Staf Pabrik'}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs text-erp-body">
              <div className="font-bold uppercase tracking-wider text-[11px] text-erp-strong">
                Kilang &amp; Kontak
              </div>
              <p>Desa Wonosobo, Kec. Srono, Banyuwangi, Jawa Timur</p>
              <p className="font-mono">WhatsApp: +62 818-334-998</p>
              <a
                href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-erp-strong hover:underline"
              >
                <Instagram className="w-3.5 h-3.5" />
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
