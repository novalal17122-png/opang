import { ArrowLeft, ExternalLink, Home, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { ActiveTab } from './Navbar';

export interface ViewerTarget {
  title: string;
  category: string;
  url: string;
  embedUrl?: string;
  returnTo: ActiveTab;
}

interface EmbeddedViewerPageProps {
  target: ViewerTarget;
  onGoHome: () => void;
  onGoBack: (tab: ActiveTab) => void;
}

export default function EmbeddedViewerPage({
  target,
  onGoHome,
  onGoBack,
}: EmbeddedViewerPageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const frameSrc = target.embedUrl || target.url;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      {/* Top Action Bar with Ke Beranda button */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ke Beranda</span>
          </button>

          {target.returnTo !== 'overview' && (
            <button
              type="button"
              onClick={() => onGoBack(target.returnTo)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali</span>
            </button>
          )}

          <div className="min-w-0 pl-1">
            <p className="text-xs font-medium text-teal-800">{target.category}</p>
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
              {target.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={target.url}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#0F294A] bg-teal-50/70 hover:bg-teal-100/80 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>Buka Halaman Penuh</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Embedded Viewport */}
      <div className="relative mt-4 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        {isLoading && (
          <div className="absolute inset-0 z-10 bg-white/90 flex flex-col items-center justify-center gap-2 text-sm text-slate-600">
            <Loader2 className="w-5 h-5 animate-spin text-teal-700" aria-hidden="true" />
            <span>Memuat halaman di dalam portal...</span>
          </div>
        )}
        <iframe
          src={frameSrc}
          title={target.title}
          onLoad={() => setIsLoading(false)}
          className="w-full h-[74vh] min-h-[520px] border-0 bg-slate-50"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </section>
  );
}
