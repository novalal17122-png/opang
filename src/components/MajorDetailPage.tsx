import { Briefcase, CheckCircle2, Home, Laptop, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MAJOR_PROFILES, MajorId } from '../data/majors';

type SectionViewFilter = 'all' | 'careers' | 'software';

interface MajorDetailPageProps {
  majorId: MajorId;
  onSelectMajor: (id: MajorId) => void;
  onGoHome: () => void;
}

export default function MajorDetailPage({
  majorId,
  onSelectMajor,
  onGoHome,
}: MajorDetailPageProps) {
  const [viewFilter, setViewFilter] = useState<SectionViewFilter>('all');
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const major = useMemo(
    () => MAJOR_PROFILES.find((m) => m.id === majorId) || MAJOR_PROFILES[0],
    [majorId]
  );

  const tracks = useMemo(() => {
    const unique = Array.from(new Set(major.careers.map((c) => c.track)));
    return ['all', ...unique];
  }, [major]);

  const handleSwitchMajor = (id: MajorId) => {
    setSelectedTrack('all');
    setSearchQuery('');
    onSelectMajor(id);
  };

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return major.careers.filter((c) => {
      if (selectedTrack !== 'all' && c.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        c.roleTitle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.track.toLowerCase().includes(q) ||
        c.toolsUsed.some((t) => t.toLowerCase().includes(q)) ||
        c.dailyTasks.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [major, selectedTrack, searchQuery]);

  const filteredSoftware = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return major.softwareList;
    return major.softwareList.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.purpose.toLowerCase().includes(q)
    );
  }, [major, searchQuery]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
      {/* Top Bar with Ke Beranda + Major Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ke Beranda</span>
          </button>

          <div className="text-xs text-slate-600 flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#0F294A]">Agency 007</span>
            <span aria-hidden="true">·</span>
            <span className="text-teal-800 font-medium">Panduan Bidang Keahlian & Karier</span>
          </div>
        </div>

        {/* Switcher Tabs between the 4 Majors */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
          {MAJOR_PROFILES.map((item) => {
            const isActive = item.id === major.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchMajor(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.shortCode}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Header for Selected Major */}
      <div className={`mt-6 rounded-xl border ${major.accentBorder} ${major.accentBg} p-6 sm:p-10`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <p className={`text-xs font-semibold ${major.accentText} flex flex-wrap items-center gap-2`}>
              <span>Bidang Keahlian {major.shortCode}</span>
              <span aria-hidden="true">·</span>
              <span>Agency 007</span>
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0F294A] text-balance-heading">
              {major.fullName}
            </h1>
            <p className="mt-2 text-sm sm:text-base font-medium text-teal-900">
              {major.tagline}
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
              {major.summary}
            </p>
            <p className="mt-4 text-xs sm:text-sm text-slate-600 leading-relaxed bg-white/80 border border-slate-200/80 rounded-lg p-3.5">
              <strong className="text-[#0F294A]">Fokus Praktik Lapangan:</strong>{' '}
              {major.teachingFactoryNote}
            </p>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <h2 className="font-display text-sm font-bold text-[#0F294A]">
              Kompetensi Utama Lulusan
            </h2>
            <ul className="mt-4 space-y-3">
              {major.coreCompetencies.map((comp, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2
                    className="w-4 h-4 text-teal-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{comp}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Editorial Filter Toolbar (Career & Software Filter) */}
      <div className="mt-8 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Cari prospek kerja atau aplikasi di ${major.shortCode}...`}
              className="w-full pl-10 pr-4 py-2 min-h-[40px] text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          {/* Section View Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'careers', label: 'Lulus Kerja & Deskripsi' },
                { id: 'software', label: 'Aplikasi yang Dipakai' },
              ] as { id: SectionViewFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewFilter === opt.id
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Career Track Filter */}
        {viewFilter !== 'software' && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Filter Jalur Karier:</span>
            {tracks.map((trk) => {
              const active = selectedTrack === trk;
              return (
                <button
                  key={trk}
                  type="button"
                  onClick={() => setSelectedTrack(trk)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0F294A] text-white border-[#0F294A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {trk === 'all' ? 'Semua Jalur' : trk}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 1: Lulus Kerja Apa & Deskripsi Pekerjaan */}
      {viewFilter !== 'software' && (
        <div className="mt-10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Briefcase className="w-5 h-5 text-teal-700" aria-hidden="true" />
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F294A]">
                Prospek Kerja & Deskripsi Pekerjaan ({major.shortCode})
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {filteredCareers.length} karier
            </span>
          </div>

          {filteredCareers.length === 0 ? (
            <div className="mt-4 bg-white border border-slate-200 rounded-xl p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Tidak ada prospek kerja yang cocok dengan filter pencarian.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedTrack('all');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredCareers.map((career, idx) => (
                <article
                  key={career.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-teal-800">{career.track}</span>
                      <span className="font-mono tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-[#0F294A]">
                      {career.roleTitle}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {career.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-800 mb-2">
                        Deskripsi Tugas Harian:
                      </p>
                      <ul className="space-y-1.5 text-sm text-slate-700">
                        {career.dailyTasks.map((task, tIdx) => (
                          <li key={tIdx} className="flex items-start gap-2">
                            <span className="text-teal-700 font-bold" aria-hidden="true">
                              ·
                            </span>
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Aplikasi Utama: </span>
                    <span className="font-mono text-teal-900">
                      {career.toolsUsed.join(' · ')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Section 2: Aplikasi yang Dipakai */}
      {viewFilter !== 'careers' && (
        <div className="mt-12 pt-8 border-t border-slate-200">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Laptop className="w-5 h-5 text-teal-700" aria-hidden="true" />
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F294A]">
                Aplikasi & Perangkat Lunak yang Dipelajari
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {filteredSoftware.length} aplikasi
            </span>
          </div>

          {filteredSoftware.length === 0 ? (
            <div className="mt-4 bg-white border border-slate-200 rounded-xl p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">
                Aplikasi yang dicari tidak ditemukan pada jurusan {major.shortCode}.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSoftware.map((app) => (
                <div
                  key={app.name}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-teal-800">{app.category}</p>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#0F294A]">
                      {app.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {app.purpose}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
