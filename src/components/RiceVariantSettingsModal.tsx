import React, { useEffect, useState } from 'react';
import { X, Check, RotateCcw, Image, Tag, DollarSign, Package, ShoppingBag } from 'lucide-react';

export interface RiceVariant {
  id: string;
  name: string;
  categoryBadge: string;
  subBadge: string;
  image: string;
  description: string;
  sizes: string;
  millingGrade: string;
  price: string;
  unit: string;
  tokopediaUrl?: string;
  shopeeUrl?: string;
  availableOnMarketplace: boolean;
}

export const DEFAULT_RICE_VARIANTS: RiceVariant[] = [
  {
    id: 'putri-thailand',
    name: 'Cap Putri Thailand',
    categoryBadge: 'Beras Pilihan',
    subBadge: 'Super Premium',
    image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80',
    description: 'Beras kristal putih bening, sosoh 95%, broken maks 5%. Nasi lembut pulen istimewa favorit keluarga.',
    sizes: '5kg, 10kg, 25kg',
    millingGrade: '95% Bening Kristal',
    price: 'Rp 14.800',
    unit: '/ kg',
    tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=beras%20cap%20putri%20thailand',
    shopeeUrl: 'https://shopee.co.id/search?keyword=beras%20cap%20putri%20thailand',
    availableOnMarketplace: true,
  },
  {
    id: 'pulau-pandan',
    name: 'Pulau Pandan',
    categoryBadge: 'Beras Pilihan',
    subBadge: 'Beras Punel',
    image: '/images/pulau-pandan.jpg',
    description: 'Beras punel mutu pilihan dengan kemurnian bulir padi. Wangi pandan alami untuk sajian istimewa.',
    sizes: '5kg, 10kg, 25kg',
    millingGrade: 'Punel & Pandan Alami',
    price: 'Rp 14.900',
    unit: '/ kg',
    tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=beras%20pulau%20pandan',
    shopeeUrl: 'https://shopee.co.id/search?keyword=beras%20pulau%20pandan',
    availableOnMarketplace: true,
  },
  {
    id: 'sri-arum',
    name: 'Sri Arum',
    categoryBadge: 'Beras Pilihan',
    subBadge: 'Premium Punel',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    description: 'Beras wangi alami dari kesuburan tanah Banyuwangi. Tekstur pulen, putih bersih, dan nikmat disajikan hangat.',
    sizes: '5kg, 10kg, 25kg',
    millingGrade: '95% Harum & Bersih',
    price: 'Rp 14.500',
    unit: '/ kg',
    tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=beras%20sri%20arum',
    shopeeUrl: 'https://shopee.co.id/search?keyword=beras%20sri%20arum',
    availableOnMarketplace: true,
  },
  {
    id: 'cap-betet',
    name: 'Cap Betet Super Kepala',
    categoryBadge: 'Beras Pilihan',
    subBadge: 'Super Kepala',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    description: 'Beras kepala pilihan rumah makan dan katering. Tekstur butir utuh padat pulen dan tidak mudah basi.',
    sizes: '10kg, 20kg, 25kg',
    millingGrade: '90% Standar Kepala',
    price: 'Rp 13.900',
    unit: '/ kg',
    tokopediaUrl: 'https://www.tokopedia.com/search?st=product&q=beras%20cap%20betet',
    shopeeUrl: 'https://shopee.co.id/search?keyword=beras%20cap%20betet',
    availableOnMarketplace: true,
  },
];

interface RiceVariantSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  variants: RiceVariant[];
  onSave: (updated: RiceVariant[]) => void;
  onReset: () => void;
}

export const RiceVariantSettingsModal: React.FC<RiceVariantSettingsModalProps> = ({
  isOpen,
  onClose,
  variants,
  onSave,
  onReset,
}) => {
  const [draftVariants, setDraftVariants] = useState<RiceVariant[]>(variants);
  const [activeTab, setActiveTab] = useState<number>(0);

  useEffect(() => {
    if (isOpen) {
      setDraftVariants(variants);
    }
  }, [isOpen, variants]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const current = draftVariants[activeTab] || draftVariants[0];

  const updateCurrent = (field: keyof RiceVariant, value: string | boolean) => {
    setDraftVariants((prev) => {
      const copy = [...prev];
      copy[activeTab] = {
        ...copy[activeTab],
        [field]: value,
      };
      return copy;
    });
  };

  const handleSave = () => {
    onSave(draftVariants);
  };

  const handleResetToDefault = () => {
    if (window.confirm('Kembalikan semua teks, foto, ukuran, dan harga ke pengaturan awal?')) {
      setDraftVariants(DEFAULT_RICE_VARIANTS);
      onReset();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Varian Beras"
    >
      <div className="bg-[var(--bg-surface)] text-[var(--text-strong)] rounded-[12px] border border-[var(--border-strong)] shadow-2xl max-w-2xl w-full my-auto overflow-hidden">
        <div className="bg-[var(--brand-primary)] text-[var(--on-brand)] px-5 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Package className="w-5 h-5" />
              <span>Pengaturan Varian Beras</span>
            </h3>
            <p className="text-xs opacity-90">
              Atur nama, foto produk, ukuran kemasan, dan harga panduan katalog publik
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-[8px] hover:bg-white/15 flex items-center justify-center transition"
            aria-label="Tutup pengaturan varian"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[var(--bg-subtle)] px-4 sm:px-6 pt-3 border-b border-[var(--border-line)] flex gap-2 overflow-x-auto">
          {draftVariants.map((item, idx) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setActiveTab(idx)}
              className={`px-3 py-2 text-xs font-bold rounded-t-[8px] transition whitespace-nowrap border-b-2 ${
                activeTab === idx
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-text)] border-[var(--brand-primary)]'
                  : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-strong)]'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="bg-[var(--bg-subtle)] rounded-[10px] p-3.5 border border-[var(--border-line)] flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[8px] overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-line)] shrink-0 flex items-center justify-center p-1">
              <img
                src={current.image}
                alt={current.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80';
                }}
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-[6px] bg-[var(--brand-soft)] text-[var(--brand-text)]">
                  {current.categoryBadge || 'Katalog'}
                </span>
                <span className="text-xs font-semibold text-[var(--text-muted)]">{current.subBadge}</span>
              </div>
              <h4 className="text-sm sm:text-base font-bold text-[var(--text-strong)] truncate">{current.name}</h4>
              <div className="text-xs font-mono font-bold text-[var(--brand-text)]">
                {current.price} <span className="font-normal text-[var(--text-muted)]">{current.unit}</span>
                <span className="mx-1.5 text-[var(--text-muted)]">|</span>
                <span className="text-[var(--text-body)] font-sans font-normal">Ukuran: {current.sizes}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-strong)] flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-[var(--brand-text)]" />
                <span>Nama Varian Beras</span>
              </label>
              <input
                type="text"
                value={current.name}
                onChange={(e) => updateCurrent('name', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 erp-input text-xs font-bold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-strong)] flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-[var(--brand-text)]" />
                <span>Harga per KG</span>
              </label>
              <input
                type="text"
                value={current.price}
                onChange={(e) => updateCurrent('price', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 erp-input font-mono text-xs font-bold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-strong)] flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-[var(--brand-text)]" />
                <span>Ukuran Kemasan</span>
              </label>
              <input
                type="text"
                value={current.sizes}
                onChange={(e) => updateCurrent('sizes', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 erp-input text-xs font-semibold outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-strong)]">Spesifikasi / Derajat Sosoh</label>
              <input
                type="text"
                value={current.millingGrade}
                onChange={(e) => updateCurrent('millingGrade', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 erp-input text-xs outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-strong)]">Label Kategori</label>
              <input
                type="text"
                value={current.categoryBadge}
                onChange={(e) => updateCurrent('categoryBadge', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 erp-input text-xs outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-strong)]">Sub-Kategori</label>
              <input
                type="text"
                value={current.subBadge}
                onChange={(e) => updateCurrent('subBadge', e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 erp-input text-xs outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-strong)] flex items-center gap-1">
              <Image className="w-3.5 h-3.5 text-[var(--brand-text)]" />
              <span>URL / Path Foto Produk</span>
            </label>
            <input
              type="text"
              value={current.image}
              onChange={(e) => updateCurrent('image', e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 erp-input font-mono text-xs outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-strong)]">Deskripsi Varian</label>
            <textarea
              rows={2}
              value={current.description}
              onChange={(e) => updateCurrent('description', e.target.value)}
              className="w-full px-3 py-2 erp-input text-xs outline-none"
            />
          </div>

          <div className="bg-[var(--bg-subtle)] p-3.5 rounded-[10px] border border-[var(--border-line)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-[var(--brand-text)] shrink-0" />
              <div>
                <div className="text-xs font-bold text-[var(--text-strong)]">Tersedia di Shopee dan Tokopedia</div>
                <div className="text-[11px] text-[var(--text-muted)]">Tampilkan keterangan marketplace pada kartu produk</div>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-[var(--brand-text)] cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={current.availableOnMarketplace}
                onChange={(e) => updateCurrent('availableOnMarketplace', e.target.checked)}
              />
              <span>{current.availableOnMarketplace ? 'Aktif' : 'Nonaktif'}</span>
            </label>
          </div>
        </div>

        <div className="bg-[var(--bg-subtle)] px-5 sm:px-6 py-3.5 border-t border-[var(--border-line)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetToDefault}
            className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--status-danger)] inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Awal</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 erp-btn-secondary text-xs"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[40px] px-5 py-2 erp-btn-primary text-xs inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
