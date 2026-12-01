export type MajorId = 'tjkt' | 'dkv' | 'mplb' | 'akuntansi';

export interface MajorCareer {
  id: string;
  roleTitle: string;
  track: string;
  description: string;
  dailyTasks: string[];
  toolsUsed: string[];
}

export interface MajorSoftware {
  name: string;
  category: string;
  purpose: string;
}

export interface MajorProfile {
  id: MajorId;
  shortCode: string;
  fullName: string;
  tagline: string;
  summary: string;
  teachingFactoryNote: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  coreCompetencies: string[];
  careers: MajorCareer[];
  softwareList: MajorSoftware[];
}

export const MAJOR_PROFILES: MajorProfile[] = [
  {
    id: 'tjkt',
    shortCode: 'TJKT',
    fullName: 'Teknik Jaringan Komputer dan Telekomunikasi',
    tagline: 'Infrastruktur Jaringan, Server, Keamanan Siber Dasar & Cloud',
    summary:
      'Mempersiapkan tenaga ahli di bidang perancangan, instalasi, konfigurasi, hingga pemeliharaan jaringan komputer lokal (LAN/WLAN), fiber optik, server administrasi, serta layanan telekomunikasi modern.',
    teachingFactoryNote:
      'Praktik lapangan meliputi pengelolaan jaringan operasional, konfigurasi router TP-Link & MikroTik secara langsung, serta troubleshooting perangkat keras.',
    accentBg: 'bg-sky-50/70',
    accentText: 'text-sky-900',
    accentBorder: 'border-sky-200',
    coreCompetencies: [
      'Instalasi & Troubleshooting Perangkat Keras PC/Laptop',
      'Konfigurasi Routing, Switching, & Manajemen Bandwidth MikroTik',
      'Instalasi Kabel LAN, Fiber Optik (FTTH), & Akses Point Wi-Fi',
      'Administrasi Sistem Operasi Server Linux & Virtualisasi',
    ],
    careers: [
      {
        id: 'tjkt-net-tech',
        roleTitle: 'Network Technician / Teknisi Jaringan',
        track: 'Infrastruktur Jaringan',
        description:
          'Bertanggung jawab memasang, menguji, dan memelihara infrastruktur jaringan kabel maupun nirkabel di perkantoran, sekolah, maupun penyedia layanan internet (ISP).',
        dailyTasks: [
          'Melakukan crimping kabel UTP, penyambungan fiber optik, dan pemasangan access point.',
          'Mendiagnosis gangguan koneksi internet dan mengganti perangkat jaringan yang rusak.',
          'Mendokumentasikan topologi jaringan dan IP addressing gedung.',
        ],
        toolsUsed: ['MikroTik Winbox', 'Cisco Packet Tracer', 'Wireshark'],
      },
      {
        id: 'tjkt-it-support',
        roleTitle: 'IT Support & Helpdesk Specialist',
        track: 'Dukungan Teknis',
        description:
          'Menangani kendala teknis harian pengguna terkait komputer, printer, jaringan lokal, serta pembaruan sistem operasi dan perangkat lunak kantor.',
        dailyTasks: [
          'Melakukan instalasi sistem operasi, driver, dan aplikasi kerja karyawan.',
          'Menangani tiket gangguan perangkat keras maupun konektivitas Wi-Fi.',
          'Melakukan perawatan rutin (preventive maintenance) perangkat IT kantor.',
        ],
        toolsUsed: ['Windows & Linux OS', 'VirtualBox', 'AnyDesk / Remote Desktop'],
      },
      {
        id: 'tjkt-sysadmin',
        roleTitle: 'Junior System & Server Administrator',
        track: 'Server & Cloud',
        description:
          'Mengelola server lokal atau cloud, mengatur hak akses pengguna, menjaga ketersediaan layanan web/database internal, dan melakukan pencadangan data berkala.',
        dailyTasks: [
          'Mengonfigurasi layanan DNS, DHCP, Web Server, dan firewall dasar pada Linux.',
          'Memantau performa server, penggunaan CPU/RAM, dan log keamanan.',
          'Menjalankan jadwal backup otomatis untuk keamanan data perusahaan.',
        ],
        toolsUsed: ['Ubuntu Server / Debian', 'Putty / SSH', 'Proxmox / VirtualBox'],
      },
      {
        id: 'tjkt-noc',
        roleTitle: 'NOC Operator (Network Operations Center)',
        track: 'Telekomunikasi & ISP',
        description:
          'Memantau stabilitas jaringan pelanggan secara real-time di perusahaan telekomunikasi atau ISP serta melakukan eskalasi cepat saat terjadi downtime.',
        dailyTasks: [
          'Memantau trafik jaringan dan status perangkat router/OLT melalui dashboard monitoring.',
          'Melakukan konfigurasi ulang bandwidth atau VLAN sesuai permintaan klien.',
          'Berkoordinasi dengan teknisi lapangan untuk perbaikan jalur putus.',
        ],
        toolsUsed: ['The Dude / Zabbix', 'MikroTik Winbox', 'PuTTY'],
      },
    ],
    softwareList: [
      {
        name: 'MikroTik Winbox',
        category: 'Konfigurasi Router',
        purpose: 'Mengatur routing, hotspot, firewall, dan pembagian bandwidth jaringan.',
      },
      {
        name: 'Cisco Packet Tracer',
        category: 'Simulasi Jaringan',
        purpose: 'Merancang dan menguji simulasi topologi jaringan skala kecil hingga enterprise.',
      },
      {
        name: 'Ubuntu Server & Debian',
        category: 'Sistem Operasi Server',
        purpose: 'Membangun layanan web server, DHCP, DNS, dan file sharing berbasis Linux.',
      },
      {
        name: 'Oracle VirtualBox / VMware',
        category: 'Virtualisasi',
        purpose: 'Menjalankan berbagai sistem operasi virtual untuk praktik server dan jaringan.',
      },
      {
        name: 'Wireshark',
        category: 'Analisis Trafik',
        purpose: 'Menganalisis paket data jaringan untuk mendeteksi masalah koneksi dan keamanan.',
      },
      {
        name: 'Visual Studio Code & PuTTY',
        category: 'Scripting & Remote CLI',
        purpose: 'Mengelola konfigurasi server jarak jauh via SSH serta menulis skrip otomatisasi.',
      },
    ],
  },
  {
    id: 'dkv',
    shortCode: 'DKV',
    fullName: 'Desain Komunikasi Visual',
    tagline: 'Desain Grafis, Branding, Fotografi, Video Editing & Konten Digital',
    summary:
      'Membekali siswa dengan kemampuan menyampaikan pesan visual secara efektif melalui desain grafis, ilustrasi digital, fotografi komersial, videografi, hingga pengelolaan media promosi digital.',
    teachingFactoryNote:
      'Praktik kreatif melalui tim Agency 007 dalam merancang poster promosi, identitas merek, konten media sosial, dan produksi video profil.',
    accentBg: 'bg-teal-50/70',
    accentText: 'text-teal-900',
    accentBorder: 'border-teal-200',
    coreCompetencies: [
      'Prinsip Tipografi, Warna, Tata Letak & Identitas Merek',
      'Desain Vektor, Manipulasi Foto & Materi Cetak Komersial',
      'Fotografi Produk/Dokumentasi & Teknik Pencahayaan Studio',
      'Pengambilan Gambar Video, Motion Graphics & Editing Konten',
    ],
    careers: [
      {
        id: 'dkv-graphic',
        roleTitle: 'Graphic Designer / Desainer Grafis',
        track: 'Desain & Branding',
        description:
          'Merancang identitas visual, logo, brosur, kemasan produk, materi cetak, hingga aset kampanye promosi bagi agensi kreatif atau perusahaan.',
        dailyTasks: [
          'Membuat konsep visual dan layout poster, banner, serta katalog produk.',
          'Menyiapkan file desain siap cetak (pre-press) sesuai standar warna CMYK.',
          'Menjaga konsistensi panduan merek (brand guidelines) klien.',
        ],
        toolsUsed: ['Adobe Illustrator', 'CorelDRAW', 'Adobe Photoshop'],
      },
      {
        id: 'dkv-social',
        roleTitle: 'Social Media Visual & Content Creator',
        track: 'Media Digital',
        description:
          'Memproduksi konten visual interaktif seperti carousel Instagram, thumbnail YouTube, dan video pendek (Reels/TikTok) untuk meningkatkan daya tarik merek.',
        dailyTasks: [
          'Merancang template feed, story, dan infografis harian sesuai kalender konten.',
          'Mengedit video vertikal berdurasi singkat dengan teks dinamis dan transisi rapi.',
          'Menganalisis performa visual konten untuk meningkatkan engagement audiens.',
        ],
        toolsUsed: ['Canva Pro', 'CapCut', 'Adobe Photoshop'],
      },
      {
        id: 'dkv-video',
        roleTitle: 'Video Editor & Motion Designer',
        track: 'Produksi Audio Visual',
        description:
          'Mengolah rekaman mentah menjadi video company profile, iklan digital, maupun dokumentasi acara lengkap dengan color grading dan animasi teks.',
        dailyTasks: [
          'Melakukan penyuntingan alur cerita (cutting), sinkronisasi audio, dan sound mixing.',
          'Membuat animasi judul, lower third, dan transisi grafis (motion graphics).',
          'Melakukan color correction dan ekspor video multi-resolusi.',
        ],
        toolsUsed: ['Adobe Premiere Pro', 'Adobe After Effects', 'CapCut'],
      },
      {
        id: 'dkv-ui',
        roleTitle: 'Junior UI/UX & Web Visual Designer',
        track: 'Produk Digital',
        description:
          'Merancang tampilan antarmuka aplikasi web dan mobile yang ramah pengguna, mulai dari wireframe hingga prototipe interaktif.',
        dailyTasks: [
          'Menyusun wireframe tata letak halaman web dan alur navigasi pengguna.',
          'Membuat komponen desain (button, card, form) yang konsisten di Figma.',
          'Berkolaborasi dengan developer dalam menyerahkan aset visual aplikasi.',
        ],
        toolsUsed: ['Figma', 'Adobe Illustrator', 'Canva'],
      },
    ],
    softwareList: [
      {
        name: 'Adobe Photoshop',
        category: 'Raster & Retouching',
        purpose: 'Manipulasi foto, koreksi warna, retouching, dan pembuatan poster digital.',
      },
      {
        name: 'Adobe Illustrator & CorelDRAW',
        category: 'Desain Vektor',
        purpose: 'Membuat logo, ilustrasi vektor presisi, ikon, dan tata letak media cetak.',
      },
      {
        name: 'Figma',
        category: 'UI/UX & Kolaborasi Desain',
        purpose: 'Merancang antarmuka website, aplikasi mobile, dan prototipe interaktif.',
      },
      {
        name: 'Adobe Premiere Pro & CapCut',
        category: 'Video Editing',
        purpose: 'Menyunting video dokumenter, iklan, company profile, dan konten media sosial.',
      },
      {
        name: 'Adobe After Effects',
        category: 'Motion Graphics',
        purpose: 'Membuat animasi tipografi, intro video, dan efek visual dinamis.',
      },
      {
        name: 'Canva',
        category: 'Desain Cepat & Presentasi',
        purpose: 'Menyusun materi presentasi bisnis, infografis, dan template kolaborasi tim.',
      },
    ],
  },
  {
    id: 'mplb',
    shortCode: 'MPLB',
    fullName: 'Manajemen Perkantoran dan Layanan Bisnis',
    tagline: 'Tata Kelola Administrasi Modern, Korespondensi, Kearsipan & Pelayanan Prima',
    summary:
      'Mencetak tenaga administrasi perkantoran profesional yang terampil dalam pengelolaan dokumen digital, korespondensi bisnis, layanan pelanggan, administrasi HR dasar, serta operasional kantor virtual.',
    teachingFactoryNote:
      'Praktik operasional perkantoran meliputi surat-menyurat, manajemen jadwal kerja, kearsipan digital, dan pelayanan tamu maupun klien.',
    accentBg: 'bg-amber-50/70',
    accentText: 'text-amber-900',
    accentBorder: 'border-amber-200',
    coreCompetencies: [
      'Korespondensi Bahasa Indonesia & Inggris Bisnis',
      'Sistem Kearsipan Digital & Pengelolaan Dokumen Cloud',
      'Komunikasi Bisnis, Protokoler & Pelayanan Prima (Service Excellence)',
      'Pengelolaan Jadwal Rapat, Perjalanan Dinas & Administrasi SDM',
    ],
    careers: [
      {
        id: 'mplb-admin',
        roleTitle: 'Staff Administrasi Perkantoran (Office Admin)',
        track: 'Operasional Kantor',
        description:
          'Mengelola alur dokumen harian perusahaan, menginput data operasional, menyusun laporan rutin, serta memastikan perlengkapan dan jadwal kantor berjalan tertib.',
        dailyTasks: [
          'Membuat surat dinas, memo internal, nota dinas, dan berita acara rapat.',
          'Mengelola arsip fisik dan digital agar mudah dicari saat audit atau dibutuhkan.',
          'Mengatur inventaris ATK serta mendata kebutuhan operasional divisi.',
        ],
        toolsUsed: ['Microsoft Word', 'Microsoft Excel', 'Google Workspace'],
      },
      {
        id: 'mplb-sec',
        roleTitle: 'Sekretaris Eksekutif / Personal Assistant',
        track: 'Kesekretariatan',
        description:
          'Mendampingi manajemen atau pimpinan perusahaan dalam mengatur agenda harian, koordinasi rapat lintas divisi, korespondensi resmi, hingga pengaturan perjalanan dinas.',
        dailyTasks: [
          'Mengelola kalender pimpinan, pengingat rapat, dan pemesanan akomodasi dinas.',
          'Menyusun notulen rapat (MoU/Minutes of Meeting) dan mendistribusikan tindak lanjut.',
          'Menyaring komunikasi masuk (email/telepon) dan menyambut tamu eksternal.',
        ],
        toolsUsed: ['Google Calendar', 'Microsoft PowerPoint', 'Zoom / Google Meet'],
      },
      {
        id: 'mplb-hr',
        roleTitle: 'HR & General Affairs (GA) Admin',
        track: 'SDM & Fasilitas',
        description:
          'Membantu departemen HRD dalam mengelola data kehadiran karyawan, berkas kepegawaian, jadwal rekrutmen, serta pemeliharaan fasilitas gedung kantor.',
        dailyTasks: [
          'Merekap data presensi harian, pengajuan cuti, dan lembur karyawan.',
          'Memelihara database karyawan serta menyiapkan dokumen kontrak atau surat tugas.',
          'Berkoordinasi terkait perawatan fasilitas ruang kerja dan logistik kantor.',
        ],
        toolsUsed: ['Microsoft Excel', 'Google Sheets', 'Notion / Trello'],
      },
      {
        id: 'mplb-cs',
        roleTitle: 'Customer Service & Front Office Executive',
        track: 'Layanan Bisnis',
        description:
          'Menjadi garda terdepan pelayanan perusahaan dalam menangani pertanyaan klien, pencatatan keluhan, serta menjaga kepuasan pelanggan secara profesional.',
        dailyTasks: [
          'Merespons pertanyaan pelanggan melalui telepon, email, maupun meja layanan.',
          'Mencatat log keluhan atau permintaan layanan ke sistem CRM/database.',
          'Memberikan informasi produk dan mengarahkan klien ke unit terkait.',
        ],
        toolsUsed: ['Google Forms & Sheets', 'WhatsApp Business', 'CRM / Helpdesk'],
      },
    ],
    softwareList: [
      {
        name: 'Microsoft Word & Google Docs',
        category: 'Pengolah Kata & Surat',
        purpose: 'Menyusun surat resmi, proposal, laporan manajerial, dan mail merge massal.',
      },
      {
        name: 'Microsoft Excel & Google Sheets',
        category: 'Pengolah Data & Rekap',
        purpose: 'Mengelola database karyawan, rekap presensi, inventaris, dan rumus analisis.',
      },
      {
        name: 'Microsoft PowerPoint & Canva',
        category: 'Presentasi Bisnis',
        purpose: 'Membuat materi presentasi eksekutif dan laporan rapat yang komunikatif.',
      },
      {
        name: 'Google Drive & Cloud Filing',
        category: 'Kearsipan Digital',
        purpose: 'Mengorganisasi struktur folder, hak akses dokumen, dan arsip surat elektronik.',
      },
      {
        name: 'Google Calendar, Meet & Zoom',
        category: 'Kantor Virtual & Agenda',
        purpose: 'Mengatur jadwal rapat pimpinan, undangan kalender, dan konferensi jarak jauh.',
      },
      {
        name: 'Trello / Notion',
        category: 'Manajemen Tugas Tim',
        purpose: 'Memantau progres pekerjaan operasional, daftar tugas harian, dan SOP kantor.',
      },
    ],
  },
  {
    id: 'akuntansi',
    shortCode: 'AKL',
    fullName: 'Akuntansi dan Keuangan Lembaga',
    tagline: 'Pembukuan Keuangan, Perpajakan, Audit Dasar & Software Akuntansi',
    summary:
      'Mempersiapkan calon profesional di bidang pencatatan transaksi keuangan perusahaan jasa, dagang, dan manufaktur, penyusunan laporan keuangan akurat, administrasi perpajakan, serta penguasaan aplikasi akuntansi modern.',
    teachingFactoryNote:
      'Praktik pembukuan transaksi nyata, penyusunan jurnal hingga neraca saldo, rekonsiliasi bank, dan pelaporan keuangan digital terkomputerisasi.',
    accentBg: 'bg-emerald-50/70',
    accentText: 'text-emerald-900',
    accentBorder: 'border-emerald-200',
    coreCompetencies: [
      'Siklus Akuntansi Perusahaan Jasa, Dagang, dan Manufaktur',
      'Penyusunan Laporan Laba Rugi, Neraca & Arus Kas',
      'Administrasi Perpajakan (PPh, PPN) & Rekonsiliasi Bank',
      'Komputerisasi Akuntansi & Spreadsheet Keuangan Tingkat Lanjut',
    ],
    careers: [
      {
        id: 'akl-acc',
        roleTitle: 'Junior Accounting / Staff Pembukuan',
        track: 'Akuntansi Perusahaan',
        description:
          'Mencatat seluruh transaksi keuangan harian perusahaan ke dalam sistem akuntansi, melakukan verifikasi bukti transaksi, dan membantu penyusunan laporan keuangan bulanan.',
        dailyTasks: [
          'Menginput jurnal umum, jurnal kas masuk/keluar, dan transaksi penjualan/pembelian.',
          'Melakukan rekonsiliasi saldo kas kecil (petty cash) dan rekening koran bank.',
          'Menyiapkan laporan neraca lajur, laba rugi, dan neraca akhir periode.',
        ],
        toolsUsed: ['MYOB / ABSS Accounting', 'Accurate Accounting', 'Microsoft Excel'],
      },
      {
        id: 'akl-tax',
        roleTitle: 'Staff Administrasi Perpajakan (Tax Admin)',
        track: 'Perpajakan',
        description:
          'Mengelola dokumen faktur pajak, menghitung kewajiban pajak bulanan perusahaan (PPh dan PPN), serta membantu proses pelaporan pajak tepat waktu.',
        dailyTasks: [
          'Membuat dan memvalidasi faktur pajak keluaran serta mencatat faktur masukan.',
          'Menghitung potongan PPh Pasal 21, 23, dan PPh Final sesuai aturan berlaku.',
          'Mengarsipkan bukti potong dan SPT masa untuk keperluan audit pajak.',
        ],
        toolsUsed: ['e-Faktur / Coretax DJP', 'Microsoft Excel', 'Accurate Accounting'],
      },
      {
        id: 'akl-fin',
        roleTitle: 'Finance & Accounts Payable/Receivable Staff',
        track: 'Keuangan & Kas',
        description:
          'Mengawasi arus kas keluar-masuk, memproses pembayaran tagihan vendor (AP), serta memantau penagihan piutang pelanggan (AR) agar likuiditas perusahaan terjaga.',
        dailyTasks: [
          'Memeriksa kelengkapan invoice, surat jalan, dan purchase order sebelum pembayaran.',
          'Membuat invoice penagihan ke klien dan memantau jatuh tempo piutang.',
          'Menyusun laporan proyeksi arus kas mingguan untuk manajemen.',
        ],
        toolsUsed: ['Microsoft Excel', 'Google Sheets', 'Accurate / Jurnal'],
      },
      {
        id: 'akl-bank',
        roleTitle: 'Teller, Kasir & Junior Auditor Support',
        track: 'Perbankan & Audit',
        description:
          'Menangani transaksi keuangan secara akurat pada lembaga keuangan/koperasi maupun membantu tim audit internal memeriksa kesesuaian bukti pembukuan.',
        dailyTasks: [
          'Melayani transaksi setoran, penarikan, dan verifikasi nominal secara teliti.',
          'Melakukan sampling pemeriksaan dokumen transaksi dan stok opname gudang.',
          'Memastikan kepatuhan terhadap SOP pengendalian internal kas.',
        ],
        toolsUsed: ['Microsoft Excel', 'Core Banking / POS', 'MYOB Accounting'],
      },
    ],
    softwareList: [
      {
        name: 'MYOB / ABSS Accounting',
        category: 'Software Akuntansi Klasik',
        purpose: 'Mengelola jurnal transaksi, buku besar, persediaan barang, dan laporan keuangan.',
      },
      {
        name: 'Accurate Accounting',
        category: 'Software Akuntansi Bisnis',
        purpose: 'Pencatatan akuntansi terintegrasi stok gudang, faktur, multi-cabang, dan pajak.',
      },
      {
        name: 'Microsoft Excel (Rumus Keuangan)',
        category: 'Analisis & Spreadsheet',
        purpose: 'Mengolah data keuangan kompleks memakai PivotTable, VLOOKUP/XLOOKUP, dan IF.',
      },
      {
        name: 'Aplikasi Pajak (e-Faktur / e-Bupot)',
        category: 'Administrasi Pajak',
        purpose: 'Praktik pembuatan faktur pajak elektronik, bukti potong PPh, dan pelaporan SPT.',
      },
      {
        name: 'Google Sheets',
        category: 'Laporan Kolaboratif',
        purpose: 'Berbagi pencatatan kas kecil, anggaran kegiatan, dan rekap keuangan real-time.',
      },
      {
        name: 'Zahra / Zahir Accounting',
        category: 'Komputerisasi Akuntansi UMKM',
        purpose: 'Alternatif software akuntansi Indonesia untuk pembukuan jasa dan dagang.',
      },
    ],
  },
];
