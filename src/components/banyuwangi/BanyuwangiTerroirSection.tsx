import React, { useState } from 'react';
import { Compass, Droplets, Factory, Truck, MapPin, ShieldCheck } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { BentoGrid, BentoCard } from '../magicui/bento-grid';
import { BlurFade } from '../magicui/blur-fade';
import { NumberTicker } from '../magicui/number-ticker';
import { BanyuwangiElevationProfile, GajahOlingCornerFiligree } from './GajahOlingMotif';

interface ElevationStop {
  id: string;
  tabLabel: string;
  elevation: string;
  zone: string;
  headline: string;
  summary: string;
  telemetryLabel: string;
  telemetryValue: string;
  image: string;
  imageAlt: string;
}

const BANYUWANGI_STOPS: ElevationStop[] = [
  {
    id: 'hulu-ijen',
    tabLabel: '01 Hulu Ijen',
    elevation: '1.150 mdpl',
    zone: 'Kaldera & Sumber Air Licin',
    headline: 'Irigasi Aliran Pegunungan Vulkanik Timur Jawa',
    summary:
      'Varietas padi unggul Banyuwangi menyerap mineral abu vulkanik Gunung Ijen dan air pegunungan jernih sepanjang musim tanam.',
    telemetryLabel: 'Sumber Panen',
    telemetryValue: 'Licin, Glagah & Songgon',
    image: '/images/kawah-ijen.jpg',
    imageAlt: 'Kawah Ijen Banyuwangi di ujung timur Pulau Jawa',
  },
  {
    id: 'kilang-srono',
    tabLabel: '02 Kilang Srono',
    elevation: '+42 mdpl',
    zone: 'Wonosobo, Kec. Srono',
    headline: 'Jembatan Timbang Tera & Pengolahan Mist Polishing',
    summary:
      'Setiap truk suplier ditimbang secara digital di Srono, dikontrol kadar airnya di bawah 14%, lalu disortir menggunakan sensor optik CCD.',
    telemetryLabel: 'Koordinat Pabrik',
    telemetryValue: "8\u00B023'S 114\u00B016'E",
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Bulir beras putih bening hasil penggilingan Srono',
  },
  {
    id: 'mutu-beras',
    tabLabel: '03 Mutu Beras',
    elevation: '0% Kimia',
    zone: 'Standar Permentan 22/2025',
    headline: 'Sosoh 95% Bening Alami Tanpa Pemutih & Pewangi',
    summary:
      'Pemolesan kabut air murni menghasilkan permukaan butir kepala yang utuh dan berkilau alami, menjaga rasa manis nasi khas tanah Blambangan.',
    telemetryLabel: 'Kemasan Niaga',
    telemetryValue: '5kg · 10kg · 25kg',
    image: '/images/pulau-pandan.jpg',
    imageAlt: 'Kemasan resmi beras Pulau Pandan Banyuwangi',
  },
  {
    id: 'armada-bali',
    tabLabel: '04 Jalur Bali-Jawa',
    elevation: 'Lintas Selat',
    zone: 'Pelabuhan Ketapang -> Jawa & Bali',
    headline: 'Pengiriman Harian Armada Terjadwal hingga 25 Ton',
    summary:
      'Dari Srono, armada truk mengirim stok segar ke Denpasar, Singaraja, Jember, hingga Surabaya dengan surat jalan DO tercatat di Cloudflare D1.',
    telemetryLabel: 'Kapasitas Armada',
    telemetryValue: 'Pickup 1T · Tronton 25T',
    image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Sajian nasi pulen siap saji untuk restoran Jawa Timur dan Bali',
  },
];

/**
 * Interactive Banyuwangi Terroir & Sunrise of Java Elevation Atlas.
 * Combines real local Banyuwangi photography (/images/kawah-ijen.jpg),
 * Magic UI BentoGrid, shadcn Tabs, and Batik Gajah Oling geometry.
 */
export const BanyuwangiTerroirSection: React.FC = () => {
  const [activeStopId, setActiveStopId] = useState<string>('hulu-ijen');
  const activeStop = BANYUWANGI_STOPS.find((s) => s.id === activeStopId) || BANYUWANGI_STOPS[0];

  return (
    <section id="terroir-banyuwangi" className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-erp-gold-text font-bold">
            <Compass className="w-3.5 h-3.5" />
            <span>Identitas Tanah Blambangan · Sunrise of Java</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-erp-strong leading-tight">
            Perjalanan Bulir dari Kaki Gunung Ijen Menuju Kilang Srono
          </h2>
          <p className="text-sm text-erp-body leading-relaxed">
            Banyuwangi menyimpan ekosistem padi yang unik: air dingin kaldera Ijen, dataran subur Srono, dan jalur logistik langsung ke Bali maupun Jawa Timur.
          </p>
        </div>

        <Badge variant="brand" className="font-mono self-start lg:self-auto py-1.5 px-3">
          <span>Jejak Geografis · Timur Pulau Jawa</span>
        </Badge>
      </div>

      {/* Magic UI Bento Grid featuring Real Kawah Ijen Photography + Cultural Telemetry */}
      <BlurFade>
        <BentoGrid>
          {/* Major Left Card: Interactive Elevation Atlas */}
          <BentoCard className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <GajahOlingCornerFiligree className="w-28 h-28 absolute top-0 right-0" />

            <div className="relative z-10 space-y-4">
              <Tabs value={activeStopId} onValueChange={setActiveStopId} layoutId="banyuwangi-atlas-tab">
                <TabsList className="w-full justify-start">
                  {BANYUWANGI_STOPS.map((stop) => (
                    <TabsTrigger key={stop.id} value={stop.id}>
                      {stop.tabLabel}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {BANYUWANGI_STOPS.map((stop) => (
                  <TabsContent key={stop.id} value={stop.id} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-5 rounded-control overflow-hidden border border-erp-line bg-erp-subtle h-44 sm:h-48">
                        <img
                          src={stop.image}
                          alt={stop.imageAlt}
                          className={`w-full h-full ${
                            stop.image.includes('pulau-pandan') ? 'object-contain p-2' : 'object-cover'
                          }`}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/images/kawah-ijen.jpg';
                          }}
                        />
                      </div>

                      <div className="sm:col-span-7 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <Badge variant="gold">{stop.elevation}</Badge>
                          <span className="text-erp-muted">{stop.zone}</span>
                        </div>
                        <h3 className="font-serif text-2xl text-erp-strong leading-snug">
                          {stop.headline}
                        </h3>
                        <p className="text-xs sm:text-sm text-erp-body leading-relaxed">
                          {stop.summary}
                        </p>
                        <div className="pt-2 border-t border-erp-line flex items-center justify-between text-xs font-mono">
                          <span className="text-erp-muted">{stop.telemetryLabel}</span>
                          <span className="font-bold text-erp-brand-text">{stop.telemetryValue}</span>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </div>

            {/* Interactive Elevation SVG Profile */}
            <div className="relative z-10 pt-2 border-t border-erp-line">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-erp-muted mb-1">
                <span>Profil Ketinggian Terroir ({activeStop.zone})</span>
                <span className="text-erp-brand-text font-bold">Kaldera Ijen 2.386m -&gt; Srono +42m -&gt; Selat Bali</span>
              </div>
              <BanyuwangiElevationProfile />
            </div>
          </BentoCard>

          {/* Right Stacked Craft Columns */}
          <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4 sm:gap-5">
            {/* Cultural Motif & Osing Terroir Spotlight */}
            <BentoCard className="p-5 flex flex-col justify-between gap-4 bg-[#143325] text-[#F2EFE7] border-erp-brand/30">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#FDE047]">
                    Identitas Budaya Osing
                  </div>
                  <h3 className="font-serif text-2xl text-white leading-tight">
                    Filosofi Batik Gajah Oling
                  </h3>
                </div>
                <Droplets className="w-5 h-5 text-[#FDE047] shrink-0" />
              </div>

              <p className="text-xs text-[#D8E6DD] leading-relaxed">
                Motif tertua Banyuwangi yang melambangkan ingatan pada alam dan kesungguhan menjaga rezeki panen tetap murni tanpa bahan kimia tambahan.
              </p>

              <div className="pt-3 border-t border-white/15 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[10px] font-mono text-[#B7CEC0] uppercase">Pusat Kilang</div>
                  <div className="font-bold text-white mt-0.5">Wonosobo, Srono</div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-[#B7CEC0] uppercase">Lumbung Padi</div>
                  <div className="font-bold text-white mt-0.5">Banyuwangi Selatan</div>
                </div>
              </div>
            </BentoCard>

            {/* Operational Readiness Strip */}
            <BentoCard className="p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-erp-brand-text">
                  <Factory className="w-4 h-4" />
                  <span>KAPASITAS &amp; DISTRIBUSI</span>
                </div>
                <ShieldCheck className="w-4 h-4 text-erp-gold-text" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold text-erp-strong">
                    <NumberTicker value={4} suffix=" Varian" />
                  </div>
                  <div className="text-[11px] text-erp-muted">Lini Beras Busur</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-erp-strong">
                    <NumberTicker value={25} suffix=" Ton" />
                  </div>
                  <div className="text-[11px] text-erp-muted">Maks Muat Tronton</div>
                </div>
              </div>

              <div className="pt-3 border-t border-erp-line flex items-center justify-between text-xs text-erp-body">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-erp-brand-text" />
                  <span>Koridor Banyuwangi - Bali - Surabaya</span>
                </span>
                <Truck className="w-4 h-4 text-erp-muted shrink-0" />
              </div>
            </BentoCard>
          </div>
        </BentoGrid>
      </BlurFade>
    </section>
  );
};
