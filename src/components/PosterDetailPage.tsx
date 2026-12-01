import { AlertTriangle, CheckSquare, Home, Printer, Square } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NATIVE_POSTERS, NativePosterId } from '../data/posters';

interface PosterDetailPageProps {
  posterId: NativePosterId;
  onSelectPoster: (id: NativePosterId) => void;
  onGoHome: () => void;
}

export default function PosterDetailPage({
  posterId,
  onSelectPoster,
  onGoHome,
}: PosterDetailPageProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const poster = useMemo(
    () => NATIVE_POSTERS.find((p) => p.id === posterId) || NATIVE_POSTERS[0],
    [posterId]
  );

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
      {/* Top Action Bar with Ke Beranda + Poster Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ke Beranda</span>
          </button>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
            {NATIVE_POSTERS.map((item) => {
              const isActive = item.id === poster.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPoster(item.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#0F294A] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.title.replace(' & Penghematan Energi', '')}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>Cetak Poster SOP</span>
        </button>
      </div>

      {/* Visual Poster Document Canvas */}
      <article className="mt-6 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        {/* Poster Header Banner */}
        <div className="bg-gradient-to-r from-[#0F294A] to-teal-900 text-white p-6 sm:p-10">
          <p className="text-xs font-medium text-teal-200 flex flex-wrap items-center gap-2">
            <span>{poster.category}</span>
            <span aria-hidden="true">·</span>
            <span>{poster.area}</span>
            <span aria-hidden="true">·</span>
            <span>Agency 007 · PCC 07</span>
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-balance-heading">
            {poster.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-2xl">
            {poster.subtitle}
          </p>
          <div className="mt-5 inline-block bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-xs sm:text-sm font-medium text-white">
            Ringkasan Utama: {poster.highlightSummary}
          </div>
        </div>

        {/* Poster Rules Grid */}
        <div className="p-6 sm:p-10 space-y-8">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F294A]">
              Pedoman Operasional Standar
            </h2>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
              {poster.primaryRules.map((rule) => (
                <div
                  key={rule.heading}
                  className="bg-slate-50/80 border border-slate-200 rounded-xl p-5"
                >
                  <h3 className="font-display text-base font-bold text-[#0F294A]">
                    {rule.heading}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {rule.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Inspection Checklist */}
          <div className="pt-6 border-t border-slate-200">
            <h2 className="font-display text-lg font-bold text-[#0F294A]">
              Daftar Periksa Harian (Checklist Piket)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Klik item di bawah ini untuk menandai pemeriksaan fasilitas hari ini.
            </p>
            <ul className="mt-4 divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {poster.checklist.map((item, idx) => {
                const key = `${poster.id}-${idx}`;
                const checked = Boolean(checkedItems[key]);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => toggleCheck(key)}
                      className={`w-full px-4 py-3.5 text-left flex items-center gap-3 text-sm transition-colors cursor-pointer ${
                        checked
                          ? 'bg-emerald-50/60 text-emerald-950'
                          : 'bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare
                          className="w-4 h-4 text-emerald-700 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Square
                          className="w-4 h-4 text-slate-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className={checked ? 'line-through opacity-80' : ''}>
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Safety / Maintenance Callout */}
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-amber-900">Perhatian & Keselamatan</p>
              <p className="mt-1 text-sm text-amber-950 leading-relaxed">
                {poster.safetyOrEnergyNote}
              </p>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
