import { NativePosterId } from './posters';

export interface OperationalLink {
  id: string;
  title: string;
  category: 'Poster Fasilitas' | 'SOP Perangkat' | 'Arsip & Dokumen';
  description: string;
  url: string;
  embedUrl?: string;
  nativePosterId?: NativePosterId;
  sourceNote: string;
}

export const BRAND_ASSETS = {
  logoUrl: '/assets/aistudio/910a1fc1-472a-48a7-9594-a4698e2de314_a862ca53.jpg',
  teamPhotoUrl: '/assets/aistudio/foto_ruagan_edf5c6b5.jpg',
};

export const COMPANY_PROFILE = {
  brandName: 'Agency 007',
  divisionCode: 'PCC 07',
  tagline: 'Agensi Kreatif & Promosi Pendidikan Terintegrasi',
  supportEmail: 'supportcsdevelop07@gmail.com',
  vision:
    'Menjadi agensi kreatif yang inovatif dan terpercaya dalam mengembangkan citra serta meningkatkan daya tarik sekolah melalui strategi promosi yang kreatif dan efektif.',
  missions: [
    'Mengembangkan strategi promosi sekolah yang kreatif, inovatif, dan tepat sasaran.',
    'Menghasilkan media promosi visual dan digital yang menarik serta informatif.',
    'Membantu sekolah memperkenalkan identitas, potensi, fasilitas, dan prestasinya kepada masyarakat.',
    'Mengoptimalkan teknologi dan media digital sebagai sarana komunikasi dan pemasaran.',
    'Membangun kerja sama yang profesional serta mengutamakan kualitas pelayanan dan kepuasan klien.',
  ],
};

// Bagian Atas (di atas sekat Google Drive): Poster AC, Poster Pintu, Poster Sekat Ruangan & SOP TP-Link
export const FACILITY_POSTER_LINKS: OperationalLink[] = [
  {
    id: 'qr-poster-ac',
    title: 'Poster AC',
    category: 'Poster Fasilitas',
    description:
      'Prosedur penggunaan, pengaturan suhu standar 24°C–25°C, dan penghematan energi pendingin ruangan.',
    url: 'https://lovable.dev/projects/58471424-a6e8-43e9-a874-907e89a7842a?view=files&file=poster-ac.pdf',
    nativePosterId: 'poster-ac',
    sourceNote: 'Poster Interaktif Internal',
  },
  {
    id: 'qr-poster-pintu',
    title: 'Poster Pintu Harmonika',
    category: 'Poster Fasilitas',
    description:
      'Standar operasional pengoperasian, penguncian ganda, dan perawatan berkala pintu harmonika.',
    url: 'https://lovable.dev/projects/58471424-a6e8-43e9-a874-907e89a7842a?view=files&file=poster-pintu-harmonika.pdf',
    nativePosterId: 'poster-pintu',
    sourceNote: 'Poster Interaktif Internal',
  },
  {
    id: 'qr-sekat-ruangan',
    title: 'Poster Sekat Ruangan',
    category: 'Poster Fasilitas',
    description:
      'Panduan tata ruang, jalur evakuasi, dan perawatan sekat partisi untuk mendukung efektivitas kerja.',
    url: 'https://lovable.dev/projects/58471424-a6e8-43e9-a874-907e89a7842a?view=files&file=poster-sekat-ruangan.pdf',
    nativePosterId: 'poster-sekat',
    sourceNote: 'Poster Interaktif Internal',
  },
  {
    id: 'qr-tplink',
    title: 'Tata Cara Merawat TP-Link',
    category: 'SOP Perangkat',
    description:
      'Panduan pemeliharaan perangkat jaringan, pengecekan konektivitas, dan perawatan router TP-Link.',
    url: 'https://wifi-home-spotter.lovable.app',
    sourceNote: 'Panduan Perangkat Jaringan',
  },
];

// Bagian Bawah (di bawah sekat pemisah): Google Drive Perusahaan
export const GOOGLE_DRIVE_LINK: OperationalLink = {
  id: 'qr-gdrive',
  title: 'Google Drive Perusahaan',
  category: 'Arsip & Dokumen',
  description:
    'Repositori terpusat seluruh dokumen operasional, materi promosi sekolah, template desain, dan arsip kerja tim Agency 007.',
  url: 'https://drive.google.com/drive/folders/1xNPGU06jL0pJ0PrGO-IozGHzwDFz6zU9',
  embedUrl:
    'https://drive.google.com/embeddedfolderview?id=1xNPGU06jL0pJ0PrGO-IozGHzwDFz6zU9#grid',
  sourceNote: 'Penyimpanan Cloud Terpusat',
};

export const ALL_OPERATIONAL_LINKS: OperationalLink[] = [
  ...FACILITY_POSTER_LINKS,
  GOOGLE_DRIVE_LINK,
];
