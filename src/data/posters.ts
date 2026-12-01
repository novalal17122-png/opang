export type NativePosterId = 'poster-ac' | 'poster-pintu' | 'poster-sekat';

export interface NativePosterProfile {
  id: NativePosterId;
  title: string;
  subtitle: string;
  category: string;
  area: string;
  highlightSummary: string;
  primaryRules: {
    heading: string;
    detail: string;
  }[];
  checklist: string[];
  safetyOrEnergyNote: string;
  originalUrl: string;
}

export const NATIVE_POSTERS: NativePosterProfile[] = [
  {
    id: 'poster-ac',
    title: 'Poster AC & Penghematan Energi',
    subtitle: 'Standar Operasional Penggunaan Pendingin Ruangan Studio & Kelas',
    category: 'Poster Fasilitas',
    area: 'Ruang Studio & Kelas Operasional',
    highlightSummary: 'Suhu standar 24°C – 25°C · Matikan 15 menit sebelum ruangan kosong.',
    primaryRules: [
      {
        heading: '01. Atur Suhu Optimal (24°C – 25°C)',
        detail:
          'Hindari menyetel suhu di bawah 20°C karena memaksa kompresor bekerja terus-menerus dan mempercepat kerusakan komponen.',
      },
      {
        heading: '02. Pastikan Pintu & Jendela Tertutup Rapat',
        detail:
          'Udara dingin akan cepat terbuang jika pintu atau sekat ruangan dibiarkan terbuka saat unit pendingin menyala.',
      },
      {
        heading: '03. Bersihkan Filter Secara Berkala',
        detail:
          'Pembersihan filter udara setiap 2 minggu menjaga sirkulasi tetap lancar, bebas debu, dan hemat konsumsi listrik.',
      },
      {
        heading: '04. Prosedur Mematikan Unit',
        detail:
          'Personel piket atau pengguna terakhir wajib mematikan AC melalui remote dan memastikan lampu indikator mati sebelum meninggalkan ruangan.',
      },
    ],
    checklist: [
      'Cek suhu remote berada di rentang 24°C – 25°C',
      'Mode operasional berada pada posisi Cool (bukan Dry/Fan tanpa tujuan)',
      'Pintu utama & jendela tertutup rapat selama AC beroperasi',
      'Remote diletakkan kembali pada tempat penyimpanan resmi setelah digunakan',
      'Unit dipastikan mati total saat jam operasional berakhir',
    ],
    safetyOrEnergyNote:
      'Jika terdengar bunyi berisik, tetesan air dari unit indoor, atau AC tidak dingin setelah 15 menit, segera matikan unit dan laporkan ke tim General Affairs / Teknisi.',
    originalUrl:
      'https://lovable.dev/projects/58471424-a6e8-43e9-a874-907e89a7842a?view=files&file=poster-ac.pdf',
  },
  {
    id: 'poster-pintu',
    title: 'Poster Pintu Harmonika',
    subtitle: 'Panduan Pengoperasian, Keamanan, & Perawatan Pintu Lipat Besi',
    category: 'Poster Fasilitas',
    area: 'Akses Utama & Area Operasional',
    highlightSummary: 'Buka/tutup perlahan sejajar rel · Pastikan rel bebas kerikil & gembok terkunci ganda.',
    primaryRules: [
      {
        heading: '01. Geser Perlahan & Sejajar Rel',
        detail:
          'Dorong atau tarik daun pintu dari bagian pegangan tengah dengan tenaga seimbang agar roda bearing tidak keluar dari jalur rel bawah.',
      },
      {
        heading: '02. Bersihkan Jalur Rel Bawah',
        detail:
          'Pastikan tidak ada kerikil, sampah plastik, atau benda keras mengganjal rel sebelum menggeser pintu untuk mencegah roda macet atau bengkok.',
      },
      {
        heading: '03. Hindari Membanting Saat Menutup',
        detail:
          'Menutup pintu dengan hentakan keras dapat merusak engsel silang (harmonika), menggeser posisi slot kunci, dan menimbulkan kebisingan.',
      },
      {
        heading: '04. Penguncian Ganda di Akhir Hari',
        detail:
          'Pasang kunci slot tengah sekaligus gembok pengaman luar, lalu periksa kembali tarikan pintu sebelum tim meninggalkan lokasi.',
      },
    ],
    checklist: [
      'Rel lantai bebas dari debu tebal, kerikil, dan kabel melintang',
      'Roda bawah berputar halus tanpa tersendat saat pintu digeser',
      'Engsel silang dilumasi cairan pelumas (WD-40 / oli ringan) sebulan sekali',
      'Slot pengunci atas-bawah masuk sempurna saat pintu ditutup',
      'Gembok utama terpasang dan terkunci rapat di akhir jam kerja',
    ],
    safetyOrEnergyNote:
      'Jauhkan jari tangan dari sela-sela lipatan besi silang saat pintu sedang dibuka atau ditutup untuk mencegah risiko terjepit.',
    originalUrl:
      'https://lovable.dev/projects/58471424-a6e8-43e9-a874-907e89a7842a?view=files&file=poster-pintu-harmonika.pdf',
  },
  {
    id: 'poster-sekat',
    title: 'Poster Sekat Ruangan',
    subtitle: 'Pedoman Tata Letak, Perawatan, & Keamanan Sekat Partisi Ruang Kerja',
    category: 'Poster Fasilitas',
    area: 'Ruang Studio & Area Kerja Bersama',
    highlightSummary: 'Jaga jalur evakuasi minimal 90 cm · Jangan sandarkan beban berat pada panel partisi.',
    primaryRules: [
      {
        heading: '01. Pertahankan Jalur Akses & Evakuasi',
        detail:
          'Penempatan atau penggeseran sekat ruangan tidak boleh menutup jalur keluar-masuk utama, kotak MCB listrik, maupun alat pemadam api ringan (APAR).',
      },
      {
        heading: '02. Larangan Menempel Beban Berat',
        detail:
          'Panel sekat bukan dinding permanen; hindari menyandarkan meja berat, lemari, atau menggantung peralatan berat langsung pada rangka partisi.',
      },
      {
        heading: '03. Penataan Kabel di Sekitar Sekat',
        detail:
          'Gunakan cable tray atau pengikat kabel rapi agar kabel stopkontak tidak terjepit oleh kaki penyangga atau roda sekat partisi.',
      },
      {
        heading: '04. Kebersihan Permukaan & Penguncian Roda',
        detail:
          'Kunci rem roda (jika menggunakan sekat portabel) setelah posisi ditetapkan, dan bersihkan permukaan panel memakai lap mikrofiber kering.',
      },
    ],
    checklist: [
      'Lebar lorong akses di antara sekat tetap lega dan aman dilewati',
      'Kaki penyangga dan pengunci partisi berdiri stabil di lantai rata',
      'Tidak ada kabel listrik tertekuk atau terjepit di bawah rangka sekat',
      'Penataan sekat mendukung pembagian zona fokus kerja & diskusi tim',
      'Permukaan partisi bersih dari coretan atau tempelan selotip permanen',
    ],
    safetyOrEnergyNote:
      'Setiap perubahan konfigurasi tata letak sekat ruangan wajib dikoordinasikan dengan penanggung jawab ruangan agar sirkulasi udara AC dan pencahayaan tetap merata.',
    originalUrl:
      'https://lovable.dev/projects/58471424-a6e8-43e9-a874-907e89a7842a?view=files&file=poster-sekat-ruangan.pdf',
  },
];
