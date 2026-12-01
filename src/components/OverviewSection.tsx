import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  GraduationCap,
} from 'lucide-react';
import { useState } from 'react';
import {
  BRAND_ASSETS,
  COMPANY_PROFILE,
  FACILITY_POSTER_LINKS,
  GOOGLE_DRIVE_LINK,
} from '../data/companyLinks';
import { MAJOR_PROFILES, MajorId } from '../data/majors';
import { PERSONNEL_REGISTRY } from '../data/personnel';
import { NativePosterId } from '../data/posters';
import { AttendanceRecord } from '../utils/attendance';
import { ViewerTarget } from './EmbeddedViewerPage';
import { ActiveTab } from './Navbar';

interface OverviewSectionProps {
  todayRecords: AttendanceRecord[];
  cutoffTime: string;
  onNavigate: (tab: ActiveTab) => void;
  onOpenViewer: (target: ViewerTarget) => void;
  onOpenPoster: (posterId: NativePosterId) => void;
  onOpenMajor: (majorId: MajorId) => void;
}

export default function OverviewSection({
  todayRecords,
  cutoffTime,
  onNavigate,
  onOpenViewer,
  onOpenPoster,
  onOpenMajor,
}: OverviewSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [teamImgFailed, setTeamImgFailed] = useState(false);

  const totalPersonnel = PERSONNEL_REGISTRY.length;
  const presentOnTime = todayRecords.filter((r) => r.status === 'Hadir').length;
  const lateCount = todayRecords.filter((r) => r.status === 'Terlambat').length;
  const notYetCount = Math.max(0, totalPersonnel - todayRecords.length);

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-teal-50/75 via-slate-50/70 to-transparent border-b border-slate-200/70 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-1">
              <div>
                <p className="text-xs sm:text-sm font-medium text-teal-800 flex flex-wrap items-center gap-2">
                  <span>Profil Perusahaan</span>
                  <span aria-hidden="true">·</span>
                  <span>Divisi {COMPANY_PROFILE.divisionCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>Portal Operasional Terpadu</span>
                </p>

                <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0F294A] leading-[1.15] text-balance-heading">
                  Pusat Manajemen Operasional, Presensi, dan Identitas Agency 007
                </h1>

                <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
                  Satu platform terpadu untuk manajemen presensi 28 personel PCC 07, direktori
                  identitas digital, eksplorasi prospek karier 4 bidang jurusan, serta akses
                  dokumen fasilitas dalam satu halaman.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('attendance')}
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                >
                  <span>Catat Presensi Hari Ini</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href="#jurusan-prudent"
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[44px] text-sm font-semibold text-[#0F294A] hover:text-teal-900 bg-white border border-slate-200 hover:border-teal-300 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                >
                  <GraduationCap className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>Jelajahi 4 Jurusan</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] sm:min-h-[340px] rounded-xl overflow-hidden border border-teal-200/70 bg-slate-100 shadow-xs">
                {!teamImgFailed ? (
                  <img
                    src={BRAND_ASSETS.teamPhotoUrl}
                    alt="Seluruh anggota tim Agency 007 berkumpul bersama di ruang operasional"
                    referrerPolicy="no-referrer"
                    onError={() => setTeamImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-teal-50 to-slate-100">
                    <p className="font-display text-xl font-bold text-[#0F294A]">
                      Agency 007 · PCC 07
                    </p>
                    <p className="text-sm text-slate-600 mt-1">{COMPANY_PROFILE.tagline}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column operational KPI strip */}
          <div className="mt-10 bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-slate-500">Total Personel Resmi</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F294A] tabular-nums">
                {totalPersonnel}
              </p>
              <p className="mt-1 text-xs text-slate-500">Terdaftar di whitelist & ID Card</p>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-slate-500">Hadir Tepat Waktu</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
                {presentOnTime}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Batas masuk pukul {cutoffTime} WIB
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-slate-500">Terlambat / Belum Absen</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {lateCount} <span className="text-slate-300 font-normal">/</span>{' '}
                <span className="text-amber-700">{notYetCount}</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">Pembaruan otomatis harian</p>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-xs font-medium text-slate-500">Bidang Keahlian</p>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-teal-800 tabular-nums">
                {MAJOR_PROFILES.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">TJKT · DKV · MPLB · Akuntansi</p>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi Agency 007 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 bg-teal-50/45 border border-teal-200/70 rounded-xl p-6 sm:p-8">
            <p className="text-xs font-semibold text-teal-800">Identitas Agensi</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A] text-balance-heading">
              Visi & Misi Agency 007
            </h2>
            <p className="mt-4 text-base text-slate-700 leading-relaxed">
              {COMPANY_PROFILE.vision}
            </p>
            <div className="mt-6 pt-5 border-t border-teal-200/60 flex items-center gap-3">
              <img
                src={BRAND_ASSETS.logoUrl}
                alt="Logo PruMedia Agency 007"
                className="h-9 w-9 object-contain rounded-lg bg-white border border-slate-200 p-0.5 shrink-0"
              />
              <div>
                <p className="text-sm font-semibold text-[#0F294A]">
                  {COMPANY_PROFILE.brandName} · {COMPANY_PROFILE.divisionCode}
                </p>
                <p className="text-xs text-slate-600">{COMPANY_PROFILE.tagline}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              <div className="px-6 py-4 bg-slate-50/80">
                <h3 className="font-display text-sm font-semibold text-[#0F294A]">
                  Lima Pilar Misi Operasional
                </h3>
              </div>
              {COMPANY_PROFILE.missions.map((mission, index) => (
                <div key={index} className="px-6 py-4 flex items-start gap-4">
                  <span className="font-mono text-sm font-semibold text-teal-700 tabular-nums pt-0.5 shrink-0">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <p className="text-[15px] text-slate-700 leading-relaxed">{mission}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section: Profil Jurusan SMK Prudent School Kota Tangerang (Di Atas Google Drive) */}
      <section
        id="jurusan-prudent"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="pt-8 border-t border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-teal-800">
                Fitur Panduan Kompetensi & Karier
              </p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A] text-balance-heading">
                Bidang Jurusan: TJKT, DKV, MPLB & Akuntansi
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
                Pilih salah satu bidang jurusan di bawah ini untuk melihat prospek lulus kerja,
                deskripsi pekerjaan harian, serta daftar aplikasi yang digunakan.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {MAJOR_PROFILES.map((major) => (
              <div
                key={major.id}
                className="bg-white border border-slate-200 hover:border-teal-300 rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className={`${major.accentBg} border-b ${major.accentBorder} px-6 py-4 flex items-center justify-between gap-3`}>
                    <span className={`font-display text-lg font-extrabold tracking-tight ${major.accentText}`}>
                      {major.shortCode}
                    </span>
                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                      {major.careers.length} Prospek Kerja · {major.softwareList.length} Aplikasi
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F294A]">
                      {major.fullName}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-teal-800">
                      {major.tagline}
                    </p>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {major.summary}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
                      <p className="text-slate-700">
                        <strong className="text-[#0F294A]">Lulus Kerja: </strong>
                        {major.careers.slice(0, 3).map((c) => c.roleTitle.split(' / ')[0]).join(', ')}
                      </p>
                      <p className="text-slate-600">
                        <strong className="text-[#0F294A]">Aplikasi Utama: </strong>
                        <span className="font-mono text-teal-900">
                          {major.softwareList.slice(0, 3).map((s) => s.name).join(' · ')}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenMajor(major.id)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Lihat Prospek & Aplikasi {major.shortCode}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section: Poster Fasilitas & SOP (Di Atas) + Sekat Pemisah + Google Drive (Di Bawah) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pt-8 border-t border-slate-200">
          <div>
            <p className="text-xs font-semibold text-teal-800">
              Dokumen & Panduan Operasional
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A]">
              Poster Fasilitas & Panduan Perangkat
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Buka poster SOP fasilitas dan panduan perangkat jaringan langsung di dalam
              halaman web ini tanpa berpindah tab.
            </p>
          </div>

          {/* Bagian Atas: Poster AC, Poster Pintu Harmonika, Poster Sekat Ruangan, Tata Cara Merawat TP-Link */}
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FACILITY_POSTER_LINKS.map((link) => {
              const isCopied = copiedId === link.id;
              return (
                <div
                  key={link.id}
                  className="bg-white border border-slate-200 hover:border-teal-300 rounded-xl p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <p className="text-xs font-medium text-teal-800">{link.category}</p>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#0F294A]">
                      {link.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {link.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (link.nativePosterId) {
                          onOpenPoster(link.nativePosterId);
                        } else {
                          onOpenViewer({
                            title: link.title,
                            category: link.category,
                            url: link.url,
                            embedUrl: link.embedUrl,
                            returnTo: 'overview',
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{link.nativePosterId ? 'Buka Poster' : 'Buka Panduan'}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    {!link.nativePosterId && (
                      <button
                        type="button"
                        onClick={() => handleCopy(link.id, link.url)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            <span className="text-emerald-700">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sekat Pemisah antara Poster/Jurusan (atas) dan Google Drive (bawah) */}
          <div
            className="my-10 flex items-center gap-4"
            role="separator"
            aria-label="Sekat pemisah arsip"
          >
            <div className="flex-1 border-t-2 border-dashed border-slate-300" />
            <span className="text-xs font-semibold text-slate-500 px-2 whitespace-nowrap">
              Arsip & Penyimpanan Terpusat
            </span>
            <div className="flex-1 border-t-2 border-dashed border-slate-300" />
          </div>

          {/* Bagian Bawah: Google Drive Perusahaan */}
          <div className="bg-gradient-to-r from-[#0F294A]/5 via-teal-50/60 to-slate-50 border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#0F294A] text-white flex items-center justify-center shrink-0">
                <FolderOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-teal-800">
                  {GOOGLE_DRIVE_LINK.category} · {GOOGLE_DRIVE_LINK.sourceNote}
                </p>
                <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#0F294A]">
                  {GOOGLE_DRIVE_LINK.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 max-w-2xl leading-relaxed">
                  {GOOGLE_DRIVE_LINK.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onOpenViewer({
                    title: GOOGLE_DRIVE_LINK.title,
                    category: GOOGLE_DRIVE_LINK.category,
                    url: GOOGLE_DRIVE_LINK.url,
                    embedUrl: GOOGLE_DRIVE_LINK.embedUrl,
                    returnTo: 'overview',
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-teal-800 hover:bg-[#0F294A] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Buka Google Drive</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleCopy(GOOGLE_DRIVE_LINK.id, GOOGLE_DRIVE_LINK.url)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedId === GOOGLE_DRIVE_LINK.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Salin Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
