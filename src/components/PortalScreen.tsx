import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Instagram,
  MapPin,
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
    <circle cx="50" cy="50" r="48" fill="#1c3a13" stroke="#d3fa99" strokeWidth="2.5" />
    <path d="M 50,82 C 38,76 28,64 27,48 C 26,35 34,24 45,18" stroke="#d3fa99" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <ellipse cx="44" cy="20" rx="3.2" ry="5.5" transform="rotate(-30 44 20)" fill="#d3fa99" />
    <ellipse cx="38" cy="26" rx="3.2" ry="5.8" transform="rotate(-42 38 26)" fill="#d3fa99" />
    <ellipse cx="32" cy="33" rx="3.2" ry="6" transform="rotate(-54 32 33)" fill="#d3fa99" />
    <ellipse cx="28" cy="42" rx="3.2" ry="6" transform="rotate(-68 28 42)" fill="#d3fa99" />
    <ellipse cx="27" cy="51" rx="3.2" ry="6" transform="rotate(-82 27 51)" fill="#d3fa99" />
    <ellipse cx="29" cy="60" rx="3.2" ry="5.8" transform="rotate(-98 29 60)" fill="#d3fa99" />
    <ellipse cx="34" cy="69" rx="3.2" ry="5.5" transform="rotate(-114 34 69)" fill="#d3fa99" />
    <ellipse cx="42" cy="76" rx="3.2" ry="5" transform="rotate(-130 42 76)" fill="#d3fa99" />
    <path d="M 50,82 C 62,76 72,64 73,48 C 74,35 66,24 55,18" stroke="#fcfcf7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <circle cx="56" cy="20" r="4.2" fill="#fcfcf7" />
    <circle cx="63" cy="27" r="4.6" fill="#fcfcf7" />
    <circle cx="70" cy="37" r="5" fill="#fcfcf7" />
    <circle cx="72" cy="49" r="5" fill="#fcfcf7" />
    <circle cx="69" cy="61" r="4.8" fill="#fcfcf7" />
    <circle cx="60" cy="71" r="4.4" fill="#fcfcf7" />
  </svg>
);

const MILLING_PROCESS = [
  { code: 'PROC-01', step: 'Tera & Timbang Digital', desc: 'Pembacaan bobot jembatan timbang RS-232 dan kadar air tercatat otomatis sebelum gabah masuk silo.' },
  { code: 'PROC-02', step: 'Pemisahan De-Stoner', desc: 'Menyingkirkan pasir, batu halus, serta hampa agar kebersihan bahan dasar terjaga.' },
  { code: 'PROC-03', step: 'Sortir Optik CCD', desc: 'Pemindaian optik memisahkan bulir kapur dan kuning secara konsisten pada lini giling.' },
  { code: 'PROC-04', step: 'Mist Polishing Air Murni', desc: 'Kabut air bersih mengilapkan permukaan beras tanpa zat pemutih maupun pewangi kimia.' },
  { code: 'PROC-05', step: 'Karung Segel Kilang', desc: 'Dikemas rapat ukuran 5kg, 10kg, dan 25kg siap muat armada distribusi Jawa Timur dan Bali.' },
];

const CULINARY_OSING_ITEMS = [
  {
    code: 'MENU-01',
    title: 'Sego Tempong Harian',
    img: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=720&q=80',
  },
  {
    code: 'MENU-02',
    title: 'Pecel Pitik Kenduri',
    img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=720&q=80',
  },
  {
    code: 'MENU-03',
    title: 'Nasi Tumpeng Kuning',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=720&q=80',
  },
  {
    code: 'MENU-04',
    title: 'Nasi Goreng Dapur Api',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=720&q=80',
  },
];

// Botanical-clinical card surface accents per Seed palette (muted earthy greens on dark background)
const VARIANT_WELL_BG = ['#234519', '#757c5d', '#9f995b', '#698e79'];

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
          1. SEED BOTANICAL-CLINICAL HERO (Snow White, whisper-light 48px, pills)
          ===================================================================== */}
      <section className="bg-erp-canvas py-12 sm:py-16 lg:py-20">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left 50%: Editorial Whisper-Light Headline + Pill Specimen Controls */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-5">
              <h1
                className="font-light leading-[1.1] tracking-[-0.72px] text-erp-strong"
                style={{ fontSize: 'clamp(36px, 4.4vw, 48px)' }}
              >
                Lumbung Beras Alami, Dari Panen ke Karung.
              </h1>

              <p className="text-base font-normal leading-[1.5] max-w-lg text-erp-body">
                PP Bumi Mas menjaga mutu empat karakter beras unggulan lewat pengawasan kadar air, sortir warna optik, dan pencatatan timbangan pabrik yang terbuka di Srono, Banyuwangi.
              </p>
            </div>

            {/* Specimen Selector Pills (role=tablist) */}
            <div className="space-y-3">
              <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-erp-muted">
                PILIH SPECIMEN BERAS
              </div>
              <div
                className="flex flex-wrap gap-2"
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
                      className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-normal transition-colors border-[1.5px] ${
                        active
                          ? 'bg-erp-brand text-erp-on-brand border-erp-brand'
                          : 'bg-transparent text-erp-strong border-erp-strong hover:bg-erp-subtle'
                      }`}
                    >
                      <span className="font-mono text-[11px] mr-1.5 opacity-80">BM-0{idx + 1}</span>
                      <span>{v.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pill CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#koleksi-beras"
                className="cta-press min-h-[48px] px-6 py-3.5 rounded-full bg-erp-brand text-erp-on-brand hover:bg-erp-brand-hover font-normal text-sm sm:text-base inline-flex items-center gap-2"
              >
                <span>Buka Daftar Beras</span>
              </a>
              <button
                type="button"
                onClick={() => handleOpenQuote(`${activeVariant.name} (${activeVariant.sizes})`)}
                className="min-h-[48px] px-6 py-3.5 rounded-full border-[1.5px] border-erp-strong bg-transparent hover:bg-erp-subtle text-erp-strong font-normal text-sm sm:text-base"
              >
                Pesan Skala Tonase
              </button>
            </div>
          </div>

          {/* Right 50%: Flat 32px Botanical Media Container + Mono Specimen Readout */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative overflow-hidden rounded-large-card h-[360px] sm:h-[440px] lg:h-[480px] bg-erp-subtle">
              <span className="absolute top-4 left-4 z-10 inline-flex items-center px-3 py-1 rounded-full bg-[#d3fa99] text-[#1c3a13] font-mono text-xs font-medium">
                BM-0{selectedIndex + 1} &middot; {activeVariant.subBadge}
              </span>
              <img
                src={activeVariant.image}
                alt={activeVariant.name}
                className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                  activeVariant.image.includes('pulau-pandan') ? 'object-contain p-8' : 'object-cover'
                }`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=900&q=80';
                }}
              />
            </div>

            <dl className="grid grid-cols-3 border-t border-erp-line pt-4 gap-4 text-xs">
              <div>
                <dt className="font-mono text-erp-muted">SPECIMEN</dt>
                <dd className="font-medium mt-1 text-erp-strong text-sm">{activeVariant.name}</dd>
              </div>
              <div>
                <dt className="font-mono text-erp-muted">KARUNG</dt>
                <dd className="font-mono mt-1 text-erp-strong text-sm">{activeVariant.sizes}</dd>
              </div>
              <div>
                <dt className="font-mono text-erp-muted">KARAKTER</dt>
                <dd className="font-normal mt-1 text-erp-strong text-sm">{activeVariant.millingGrade}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. FULL-BLEED FOREST DEPTHS SHOWCASE (#koleksi-beras, #1c3a13)
          ===================================================================== */}
      <section id="koleksi-beras" className="py-20 sm:py-24 bg-[#1c3a13] text-[#fcfcf7]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <h2
                className="font-light leading-[1.1] tracking-[-0.4px] text-[#fcfcf7]"
                style={{ fontSize: 'clamp(32px, 3.6vw, 40px)' }}
              >
                Empat Karakter Beras Harian Kilang
              </h2>
              <p className="text-base font-normal leading-relaxed text-[#fcfcf7]/80">
                Dipilih untuk kebutuhan meja makan rumah tangga, katering, maupun pasokan kontrak toko beras.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowVariantSettings(true)}
              className="self-start md:self-auto min-h-[44px] px-5 py-2.5 rounded-full border-[1.5px] border-[#fcfcf7] bg-transparent hover:bg-[#fcfcf7]/10 text-[#fcfcf7] font-normal text-sm inline-flex items-center gap-2 transition"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Ubah Daftar Varian</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {variants.map((v, idx) => (
              <div
                key={v.id}
                className="p-5 rounded-card bg-[#fcfcf7]/[0.05] flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  {/* Specimen Code Pill + Functional Lime / Frosted Tag */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full border-[1.5px] border-[#fcfcf7] text-[#fcfcf7] font-mono text-[12px] font-medium">
                      BM-0{idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono text-[11px] font-medium ${
                        idx === 0
                          ? 'bg-[#d3fa99] text-[#1c3a13]'
                          : 'bg-[#fcfcf7]/20 text-[#fcfcf7]'
                      }`}
                    >
                      {idx === 0 ? 'Utama' : v.subBadge}
                    </span>
                  </div>

                  <h3 className="text-[24px] font-light leading-[1.2] tracking-[-0.48px] text-[#fcfcf7]">
                    {v.name}
                  </h3>

                  <div
                    className="overflow-hidden rounded-card h-44"
                    style={{ backgroundColor: VARIANT_WELL_BG[idx % VARIANT_WELL_BG.length] }}
                  >
                    <img
                      src={v.image}
                      alt={v.name}
                      className={`w-full h-full transition-transform duration-500 hover:scale-[1.03] ${
                        v.image.includes('pulau-pandan') ? 'object-contain p-3' : 'object-cover'
                      }`}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                  </div>

                  <p className="text-sm font-normal leading-relaxed text-[#fcfcf7]/80">
                    {v.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#fcfcf7]/15">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono uppercase text-[#fcfcf7]/70">KEMASAN</span>
                    <span className="font-mono font-medium text-[#fcfcf7]">{v.sizes}</span>
                  </div>
                  <a
                    href={getWhatsAppHref(v)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-press min-h-[44px] w-full rounded-full bg-[#fcfcf7] text-[#1c3a13] hover:bg-[#d3fa99] font-normal text-sm flex items-center justify-center gap-2 transition"
                  >
                    <span>Tanya Harga &rarr;</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. CLINICAL MILLING SCIENCE & STAGESHOW TELEMETRY (#kilang-proses)
          ===================================================================== */}
      <section id="kilang-proses" className="py-20 sm:py-24 bg-erp-canvas">
        <div className="max-w-[1200px] mx-auto px-6 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2
                className="font-light leading-[1.1] tracking-[-0.4px] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 3.6vw, 40px)' }}
              >
                Dari Gabah Basah ke Beras Segel dalam Satu Alur
              </h2>
              <p className="text-base font-normal leading-relaxed text-erp-body">
                Pengolahan dilakukan langsung tanpa melalui gudang perantara yang panjang, sehingga timbangan suplier, kadar air, hingga muat truk tercatat dalam satu buku digital pabrik.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => (currentUser ? setActiveScreen('SCREEN_WORKSTATIONS') : setShowLoginModal(true))}
                  className="inline-flex items-center gap-2 border-b-[1.5px] border-erp-strong pb-1 text-sm font-medium text-erp-strong hover:opacity-75 transition"
                >
                  <span>{currentUser ? 'Buka Konsol Pabrik' : 'Akses Timbangan Digital'} &rarr;</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {MILLING_PROCESS.map((stage) => (
                <div
                  key={stage.code}
                  className="p-5 rounded-card bg-erp-subtle flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-5"
                >
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border-[1.5px] border-erp-strong font-mono text-[11px] font-medium text-erp-strong shrink-0 self-start">
                    {stage.code}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-[18px] font-normal tracking-[-0.18px] text-erp-strong">
                      {stage.step}
                    </h3>
                    <p className="text-sm font-normal leading-relaxed text-erp-muted">
                      {stage.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <MillWeighbridgeStage />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <h3 className="text-2xl sm:text-[32px] font-light leading-[1.2] tracking-[-0.48px] text-erp-strong">
                Penimbangan Legal &amp; Transfer Terjadwal
              </h3>
              <p className="text-sm sm:text-base font-normal leading-relaxed text-erp-body">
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
          4. WARM STONE DAILY KITCHEN GRID (#inspirasi-dapur)
          ===================================================================== */}
      <section id="inspirasi-dapur" className="py-20 sm:py-24 bg-erp-subtle">
        <div className="max-w-[1200px] mx-auto px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h2
                className="font-light leading-[1.1] tracking-[-0.4px] text-erp-strong"
                style={{ fontSize: 'clamp(32px, 3.6vw, 40px)' }}
              >
                Pulen untuk Masakan Rumahan hingga Dapur Besar
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base font-normal leading-relaxed text-erp-body">
              Dari sajian Sego Tempong harian dan Pecel Pitik kenduri sampai nasi goreng wajan restoran, daya serap air dan ketahanan bulir dijaga tetap seragam.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CULINARY_OSING_ITEMS.map((item) => (
              <div key={item.title} className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-erp-muted">{item.code}</span>
                  <span className="font-medium text-erp-strong">{item.title}</span>
                </div>
                <div className="overflow-hidden rounded-card h-56 bg-erp-canvas">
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
          5. FULL-BLEED FOREST DEPTHS COMMERCIAL ORDER DESK (#pesan-grosir)
          ===================================================================== */}
      <section id="pesan-grosir" className="py-20 sm:py-24 bg-[#1c3a13] text-[#fcfcf7]">
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2
              className="font-light leading-[1.1] tracking-[-0.4px] text-[#fcfcf7]"
              style={{ fontSize: 'clamp(32px, 3.6vw, 40px)' }}
            >
              Permintaan Penawaran Grosir &amp; Kontrak Muat
            </h2>
            <p className="text-base font-normal leading-relaxed text-[#fcfcf7]/80">
              Pengiriman langsung dari pabrik Srono untuk distributor, toko sembako, hotel, dan rumah makan wilayah Jawa Timur serta Bali.
            </p>

            <div className="pt-5 border-t border-[#fcfcf7]/20 space-y-3 text-xs font-mono text-[#fcfcf7]/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#d3fa99]" />
                <span>Desa Wonosobo, Kec. Srono, Banyuwangi</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-[#d3fa99]" />
                <span>+62 818-334-998</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleQuoteSubmit} className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="quote-name" className="block font-mono text-xs uppercase text-[#fcfcf7]/80">
                  Nama Anda / Perusahaan
                </label>
                <input
                  id="quote-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Contoh: Pak Hendra / Toko Pangan"
                  className="w-full min-h-[48px] px-5 py-3.5 rounded-[8px] border-[1.5px] border-[#fcfcf7] bg-transparent text-[#fcfcf7] placeholder:text-[#fcfcf7]/55 text-sm outline-none focus:bg-[#fcfcf7]/[0.06]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quote-phone" className="block font-mono text-xs uppercase text-[#fcfcf7]/80">
                  Nomor WhatsApp Aktif
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full min-h-[48px] px-5 py-3.5 rounded-[8px] border-[1.5px] border-[#fcfcf7] bg-transparent text-[#fcfcf7] placeholder:text-[#fcfcf7]/55 text-sm outline-none focus:bg-[#fcfcf7]/[0.06]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quote-city" className="block font-mono text-xs uppercase text-[#fcfcf7]/80">
                  Kota Tujuan Kirim
                </label>
                <input
                  id="quote-city"
                  type="text"
                  required
                  value={clientCity}
                  onChange={(e) => setClientCity(e.target.value)}
                  placeholder="Surabaya / Denpasar / Jember"
                  className="w-full min-h-[48px] px-5 py-3.5 rounded-[8px] border-[1.5px] border-[#fcfcf7] bg-transparent text-[#fcfcf7] placeholder:text-[#fcfcf7]/55 text-sm outline-none focus:bg-[#fcfcf7]/[0.06]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="quote-product" className="block font-mono text-xs uppercase text-[#fcfcf7]/80">
                  Pilihan Varian Beras
                </label>
                <select
                  id="quote-product"
                  value={selectedGrainPreset}
                  onChange={(e) => setSelectedGrainPreset(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-3 rounded-[8px] border-[1.5px] border-[#fcfcf7] bg-[#1c3a13] text-[#fcfcf7] text-sm outline-none"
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
              <span className="block font-mono text-xs uppercase text-[#fcfcf7]/80">
                Estimasi Tonase Muat
              </span>
              <div className="flex flex-wrap gap-2">
                {['1 Ton (Pickup)', '5 Ton (Engkel)', '12 Ton (CDD Long)', '25 Ton (Tronton)'].map((vol) => {
                  const active = clientVolume === vol;
                  return (
                    <button
                      type="button"
                      key={vol}
                      onClick={() => setClientVolume(vol)}
                      className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-normal border-[1.5px] transition-colors ${
                        active
                          ? 'bg-[#d3fa99] text-[#1c3a13] border-[#d3fa99] font-medium'
                          : 'bg-transparent text-[#fcfcf7] border-[#fcfcf7]/70 hover:border-[#fcfcf7]'
                      }`}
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
                className="cta-press min-h-[48px] w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#fcfcf7] text-[#1c3a13] hover:bg-[#d3fa99] font-normal text-sm sm:text-base inline-flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <span>{quoteSubmitted ? 'Membuka WhatsApp Sales...' : 'Kirim Permintaan Grosir'} &rarr;</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* =====================================================================
          6. FLAT SNOW WHITE FOOTER
          ===================================================================== */}
      <footer className="py-14 bg-erp-canvas text-erp-strong border-t border-erp-line">
        <div className="max-w-[1200px] mx-auto px-6 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-lg font-medium tracking-[-0.02em]">PP Bumi Mas / Beras Busur</span>
                <span className="w-2 h-2 rounded-full bg-erp-brand inline-block" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed max-w-sm text-erp-muted">
                Penggilingan dan pengolahan beras di Kecamatan Srono dengan kendali mutu pangan resmi dan jembatan timbang digital.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-[1.5px] border-erp-strong">
                  <KementanLogo className="w-4 h-4" />
                  <span>Izin Edar Kementan RI</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-[#d3fa99] text-[#1c3a13] font-medium">
                  Permentan No. 22/2025
                </span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <div className="font-mono uppercase text-[11px] text-erp-muted">Navigasi</div>
              <ul className="space-y-2 text-erp-strong">
                <li><a href="#koleksi-beras" className="underline underline-offset-4">Koleksi Beras</a></li>
                <li><a href="#kilang-proses" className="underline underline-offset-4">Alur Kilang</a></li>
                <li><a href="#inspirasi-dapur" className="underline underline-offset-4">Sajian Dapur</a></li>
                <li><a href="#pesan-grosir" className="underline underline-offset-4">Penawaran B2B</a></li>
                <li className="pt-2">
                  <button
                    type="button"
                    onClick={() => (currentUser ? setActiveScreen('SCREEN_WORKSTATIONS') : setShowLoginModal(true))}
                    className="font-medium inline-flex items-center gap-1.5 py-1 underline underline-offset-4"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>{currentUser ? 'Buka Stasiun Kerja ERP' : 'Login Staf Pabrik'}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs text-erp-body">
              <div className="font-mono uppercase text-[11px] text-erp-muted">Kilang &amp; Kontak</div>
              <p>Desa Wonosobo, Kec. Srono, Banyuwangi, Jawa Timur</p>
              <p className="font-mono">+62 818-334-998</p>
              <a
                href="https://www.instagram.com/berasbusur.id?rpxt=MW10dWI3aTFvMjZ2cA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>@berasbusur.id</span>
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-erp-line flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-erp-muted">
            <div>&copy; {new Date().getFullYear()} PP BUMI MAS / BERAS BUSUR</div>
            <div>WONOSOBO · SRONO · BANYUWANGI</div>
          </div>
        </div>
      </footer>

      {/* Flat 16px Seed Quote Modal */}
      <AnimatePresence>
        {quoteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#1c3a13]/55 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Minta Penawaran Resmi"
          >
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="bg-erp-surface text-erp-strong rounded-card max-w-lg w-full p-6 space-y-5 border border-erp-line"
            >
              <div className="flex items-center justify-between border-b border-erp-line pb-3">
                <h3 className="text-2xl font-light tracking-[-0.48px] text-erp-strong">
                  Minta Penawaran Beras Busur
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
                  <label className="block text-xs font-medium text-erp-strong">Nama Lengkap / Perusahaan</label>
                  <Input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Contoh: Pak Anton (UD Pangan Makmur)"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-erp-strong">Nomor WhatsApp Aktif</label>
                  <Input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Contoh: 0812-3456-7890"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-erp-strong">Kota Tujuan Kirim</label>
                  <Input
                    type="text"
                    required
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    placeholder="Contoh: Surabaya / Denpasar / Malang"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-erp-strong">Produk Pilihan</label>
                  <Input
                    type="text"
                    readOnly
                    value={selectedGrainPreset}
                    className="text-xs font-mono opacity-90"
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
