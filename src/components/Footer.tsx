import { Mail } from 'lucide-react';
import { BRAND_ASSETS, COMPANY_PROFILE } from '../data/companyLinks';
import { ActiveTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: ActiveTab) => void;
}

export default function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_ASSETS.logoUrl}
              alt="Logo Agency 007"
              className="h-9 w-9 object-contain rounded-lg border border-slate-200 bg-white p-0.5 shrink-0"
            />
            <div>
              <p className="font-display text-base font-bold text-[#0F294A]">
                {COMPANY_PROFILE.brandName}
              </p>
              <p className="text-xs sm:text-sm text-slate-500">
                {COMPANY_PROFILE.tagline} · Divisi {COMPANY_PROFILE.divisionCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <button
              type="button"
              onClick={() => onSelectTab('overview')}
              className="hover:text-[#0F294A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('attendance')}
              className="hover:text-[#0F294A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Presensi Online
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('directory')}
              className="hover:text-[#0F294A] transition-colors cursor-pointer whitespace-nowrap"
            >
              Direktori Tim
            </button>
          </div>

          <a
            href={`mailto:${COMPANY_PROFILE.supportEmail}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-teal-800 transition-colors whitespace-nowrap"
          >
            <Mail className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>{COMPANY_PROFILE.supportEmail}</span>
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Agency 007 · PCC 07. Seluruh hak cipta dilindungi.</p>
          <p>Portal Operasional Terintegrasi · Profil, Presensi, dan Direktori Digital</p>
        </div>
      </div>
    </footer>
  );
}
