import { Check, Copy, ExternalLink, LayoutGrid, Search, Table2, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getInitials, PERSONNEL_REGISTRY, PersonnelMember } from '../data/personnel';
import { AttendanceRecord } from '../utils/attendance';
import { ViewerTarget } from './EmbeddedViewerPage';

type AlphaGroupFilter = 'ALL' | 'A-G' | 'J-N' | 'P-S';
type PresenceFilter = 'ALL' | 'SUDAH' | 'BELUM';
type ViewMode = 'grid' | 'table';

interface DirectoryModuleProps {
  todayRecords: AttendanceRecord[];
  onQuickCheckInMember: (member: PersonnelMember) => void;
  onOpenViewer: (target: ViewerTarget) => void;
}

export default function DirectoryModule({
  todayRecords,
  onQuickCheckInMember,
  onOpenViewer,
}: DirectoryModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [alphaFilter, setAlphaFilter] = useState<AlphaGroupFilter>('ALL');
  const [presenceFilter, setPresenceFilter] = useState<PresenceFilter>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const attendanceMap = useMemo(() => {
    const map = new Map<number, AttendanceRecord>();
    for (const r of todayRecords) {
      map.set(r.participantId, r);
    }
    return map;
  }, [todayRecords]);

  const filteredPersonnel = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PERSONNEL_REGISTRY.filter((p) => {
      if (alphaFilter !== 'ALL' && p.alphaGroup !== alphaFilter) return false;
      const rec = attendanceMap.get(p.presensiId);
      if (presenceFilter === 'SUDAH' && !rec) return false;
      if (presenceFilter === 'BELUM' && rec) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.directoryName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.pccNo.includes(q) ||
        `pcc-${p.pccNo}`.includes(q)
      );
    });
  }, [searchQuery, alphaFilter, presenceFilter, attendanceMap]);

  const handleCopyCardUrl = async (pccNo: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(pccNo);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-teal-800">
            Database Personel · PCC 07 Verified Digital Identity
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A]">
            Direktori 28 Personel & ID Card Digital
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Akses terpusat kartu identitas digital resmi seluruh tim yang terhubung langsung
            dengan status kehadiran hari ini.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Tampilan kartu"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kartu</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Tampilan tabel"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white text-[#0F294A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tabel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, email, atau nomor PCC..."
            className="w-full pl-10 pr-4 py-2 min-h-[40px] text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Alphabetical Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['ALL', 'A-G', 'J-N', 'P-S'] as AlphaGroupFilter[]).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setAlphaFilter(grp)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  alphaFilter === grp
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grp === 'ALL' ? 'Semua (28)' : grp}
              </button>
            ))}
          </div>

          {/* Attendance Status Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'ALL', label: 'Semua Status' },
                { id: 'SUDAH', label: 'Sudah Absen' },
                { id: 'BELUM', label: 'Belum Absen' },
              ] as { id: PresenceFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPresenceFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  presenceFilter === opt.id
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500 tabular-nums">
        Menampilkan {filteredPersonnel.length} dari {PERSONNEL_REGISTRY.length} data personel
        terverifikasi
      </p>

      {/* Empty State */}
      {filteredPersonnel.length === 0 ? (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            Data Personel Tidak Ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Tidak ada personel yang sesuai dengan kata kunci pencarian atau filter status Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setAlphaFilter('ALL');
              setPresenceFilter('ALL');
            }}
            className="mt-4 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            Tampilkan Semua Personel
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPersonnel.map((person) => {
            const initials = getInitials(person.directoryName);
            const rec = attendanceMap.get(person.presensiId);
            const isCopied = copiedId === person.pccNo;

            return (
              <div
                key={person.pccNo}
                className="bg-white border border-slate-200 hover:border-teal-300 rounded-xl p-5 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-500 tabular-nums">
                      PCC-{person.pccNo} · ID #{person.presensiId}
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${
                        rec
                          ? rec.status === 'Hadir'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {rec ? `${rec.status} · ${rec.timeDisplay.slice(0, 5)}` : 'Belum Absen'}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-lg bg-[#0F294A] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2
                        className="font-display text-base font-bold text-slate-900 truncate"
                        title={person.fullName}
                      >
                        {person.fullName}
                      </h2>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{person.email}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenViewer({
                        title: `ID Card Digital — ${person.fullName}`,
                        category: `PCC-${person.pccNo} · Identitas Resmi`,
                        url: person.idCardUrl,
                        returnTo: 'directory',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Buka ID Card</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-1">
                    {!rec && (
                      <button
                        type="button"
                        onClick={() => onQuickCheckInMember(person)}
                        title="Catat presensi personel ini"
                        className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[38px] text-xs font-semibold text-teal-800 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Presensi</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyCardUrl(person.pccNo, person.idCardUrl)}
                      title="Salin tautan ID Card"
                      className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[38px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Kode</th>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4">Email Resmi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kehadiran Hari Ini</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredPersonnel.map((person) => {
                  const rec = attendanceMap.get(person.presensiId);
                  const isCopied = copiedId === person.pccNo;
                  return (
                    <tr key={person.pccNo} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        PCC-{person.pccNo}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {person.fullName}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600 font-mono">
                        {person.email}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap text-xs font-semibold tabular-nums">
                        {rec ? (
                          <span
                            className={
                              rec.status === 'Hadir' ? 'text-emerald-700' : 'text-amber-700'
                            }
                          >
                            {rec.status} ({rec.timeDisplay.slice(0, 5)})
                          </span>
                        ) : (
                          <span className="text-slate-400">Belum Absen</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-3">
                        {!rec && (
                          <button
                            type="button"
                            onClick={() => onQuickCheckInMember(person)}
                            className="text-xs font-semibold text-teal-800 hover:underline cursor-pointer"
                          >
                            Catat Presensi
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyCardUrl(person.pccNo, person.idCardUrl)}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          {isCopied ? 'Tersalin' : 'Salin Link'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenViewer({
                              title: `ID Card Digital — ${person.fullName}`,
                              category: `PCC-${person.pccNo} · Identitas Resmi`,
                              url: person.idCardUrl,
                              returnTo: 'directory',
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F294A] hover:text-teal-800 cursor-pointer"
                        >
                          <span>ID Card</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
