export type DesignChoiceId =
  | 'sawah-fajar'
  | 'lumbung-osing'
  | 'batik-pesisir'
  | 'kilang-vulkanik';

export interface DesignChoiceMeta {
  id: DesignChoiceId;
  code: string;
  name: string;
  subtitle: string;
  register: string;
  paletteNote: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  onAccent: string;
  secondaryAccent: string;
  border: string;
}

export const DESIGN_CHOICES: DesignChoiceMeta[] = [
  {
    id: 'sawah-fajar',
    code: '01',
    name: 'Sawah Fajar',
    subtitle: 'Editorial kabut pagi sawah: kertas gabah hangat, hijau lumut dalam, tanpa bingkai kartu berlebih.',
    register: 'Organic Quiet Luxury',
    paletteNote: 'Mineral Linen #F4EFE6 · Deep Leaf #18392B · Harvest Ember #B86B28',
    bg: '#F4EFE6',
    surface: '#FAF7F0',
    ink: '#171C18',
    muted: '#576058',
    accent: '#18392B',
    onAccent: '#F8F5EC',
    secondaryAccent: '#B86B28',
    border: 'rgba(23, 28, 24, 0.12)',
  },
  {
    id: 'lumbung-osing',
    code: '02',
    name: 'Lumbung Osing',
    subtitle: 'Arsitektur kayu jati lumbung, kisi anyaman bambu, dan aksen batik Gajah Oling di atas linen kapok.',
    register: 'Architectural Heritage Spec Sheet',
    paletteNote: 'Kapok #F7F2E7 · Jati Gelap #231A14 · Vedel Indigo #1D3540 · Emas Gabah #9E6814',
    bg: '#F7F2E7',
    surface: '#EFE8D8',
    ink: '#231A14',
    muted: '#615246',
    accent: '#1D3540',
    onAccent: '#FAF6ED',
    secondaryAccent: '#9E6814',
    border: 'rgba(35, 26, 20, 0.16)',
  },
  {
    id: 'batik-pesisir',
    code: '03',
    name: 'Batik Pesisir',
    subtitle: 'Split monolit indigo batik pesisir berpadu batu kapur cerah dan tipografi grotesk tegas.',
    register: 'Contemporary Studio Split',
    paletteNote: 'Limestone #F5F6F2 · Batik Indigo #132338 · Sun Resin #C47A19',
    bg: '#F5F6F2',
    surface: '#FFFFFF',
    ink: '#132338',
    muted: '#536273',
    accent: '#132338',
    onAccent: '#F8F8F4',
    secondaryAccent: '#C47A19',
    border: 'rgba(19, 35, 56, 0.13)',
  },
  {
    id: 'kilang-vulkanik',
    code: '04',
    name: 'Kilang Vulkanik',
    subtitle: 'Atmosfer shift malam mesin sortir optik di atas batu basal gelap dan kilau sekam keemasan.',
    register: 'Night-Shift Industrial Atelier',
    paletteNote: 'Basalt #121413 · Iron Slate #1A1D1B · Parchment #EDE8DC · Amber #E5A93B',
    bg: '#121413',
    surface: '#1A1D1B',
    ink: '#EDE8DC',
    muted: '#9CA39B',
    accent: '#E5A93B',
    onAccent: '#121413',
    secondaryAccent: '#52B788',
    border: 'rgba(237, 232, 220, 0.13)',
  },
];

export const CULINARY_OSING_ITEMS = [
  {
    title: 'Sego Tempong Harian',
    detail: 'Nasi pulen hangat bersanding sambal ranti segar tanpa mudah kering.',
    img: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Pecel Pitik Kenduri',
    detail: 'Serapan santan dan kemiri sangrai merata di setiap butir utuh.',
    img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Nasi Tumpeng Kuning',
    detail: 'Bening alami saat dikukus bersama kunyit dan daun pandan.',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=720&q=80',
  },
  {
    title: 'Nasi Goreng Dapur Api',
    detail: 'Karakter bulir kuat saat diolah cepat dengan wajan bersuhu tinggi.',
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=720&q=80',
  },
];
