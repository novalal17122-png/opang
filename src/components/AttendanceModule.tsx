import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Search,
  Settings2,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { PERSONNEL_REGISTRY, PersonnelMember } from '../data/personnel';
import {
  APPS_SCRIPT_TEMPLATE,
  AppSettings,
  AttendanceRecord,
  computeLateMinutes,
  exportAttendanceCsv,
  fetchRecordsFromSheets,
  formatDateLongId,
  getDateKey,
  getTimeDisplay,
  pingAppsScript,
  syncRecordToSheets,
  validateParticipant,
} from '../utils/attendance';
import { ViewerTarget } from './EmbeddedViewerPage';

type SubTab = 'form' | 'recap' | 'settings';
type StatusFilter = 'all' | 'Hadir' | 'Terlambat' | 'Belum Absen';

interface AttendanceModuleProps {
  records: AttendanceRecord[];
  onAddRecord: (record: AttendanceRecord) => void;
  onUpdateRecordSync: (
    recordId: string,
    syncStatus: AttendanceRecord['syncStatus'],
    syncError?: string
  ) => void;
  onMergeSheetsRecords: (dateKey: string, sheetsRecords: AttendanceRecord[]) => void;
  settings: AppSettings;
  onSaveSettings: (next: AppSettings) => void;
  prefillMember: PersonnelMember | null;
  onClearPrefill: () => void;
  onOpenViewer: (target: ViewerTarget) => void;
}

export default function AttendanceModule({
  records,
  onAddRecord,
  onUpdateRecordSync,
  onMergeSheetsRecords,
  settings,
  onSaveSettings,
  prefillMember,
  onClearPrefill,
  onOpenViewer,
}: AttendanceModuleProps) {
  const [subTab, setSubTab] = useState<SubTab>('form');
  const [selectedDate, setSelectedDate] = useState<string>(() => getDateKey());
  const [now, setNow] = useState<Date>(() => new Date());

  // Form states
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    title: string;
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Recap filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isBatchSyncing, setIsBatchSyncing] = useState(false);
  const [recapMessage, setRecapMessage] = useState<string | null>(null);

  // Settings states
  const [cutoffDraft, setCutoffDraft] = useState(settings.cutoffTime);
  const [scriptUrlDraft, setScriptUrlDraft] = useState(settings.appsScriptUrl);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [isPullingSheets, setIsPullingSheets] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (prefillMember) {
      setSubTab('form');
      setNameInput(prefillMember.fullName);
      setEmailInput(prefillMember.email);
      setFormFeedback(null);
      setShowSuggestions(false);
      onClearPrefill();
    }
  }, [prefillMember, onClearPrefill]);

  useEffect(() => {
    setCutoffDraft(settings.cutoffTime);
    setScriptUrlDraft(settings.appsScriptUrl);
  }, [settings]);

  const recordsForDate = useMemo(
    () => records.filter((r) => r.dateKey === selectedDate),
    [records, selectedDate]
  );

  const recordByParticipantId = useMemo(() => {
    const map = new Map<number, AttendanceRecord>();
    for (const r of recordsForDate) {
      map.set(r.participantId, r);
    }
    return map;
  }, [recordsForDate]);

  const stats = useMemo(() => {
    const hadir = recordsForDate.filter((r) => r.status === 'Hadir').length;
    const terlambat = recordsForDate.filter((r) => r.status === 'Terlambat').length;
    const belum = Math.max(0, PERSONNEL_REGISTRY.length - recordsForDate.length);
    const pendingSync = recordsForDate.filter(
      (r) => r.syncStatus === 'pending' || r.syncStatus === 'error' || r.syncStatus === 'local'
    ).length;
    return { hadir, terlambat, belum, pendingSync };
  }, [recordsForDate]);

  const filteredSuggestions = useMemo(() => {
    const q = nameInput.trim().toLowerCase();
    if (!q) return PERSONNEL_REGISTRY;
    return PERSONNEL_REGISTRY.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.directoryName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        `pcc-${p.pccNo}`.includes(q)
    );
  }, [nameInput]);

  const filteredRecapRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PERSONNEL_REGISTRY.map((person) => ({
      person,
      record: recordByParticipantId.get(person.presensiId) || null,
    })).filter(({ person, record }) => {
      const currentStatus: StatusFilter = record ? record.status : 'Belum Absen';
      if (statusFilter !== 'all' && currentStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        person.fullName.toLowerCase().includes(q) ||
        person.directoryName.toLowerCase().includes(q) ||
        person.email.toLowerCase().includes(q) ||
        `pcc-${person.pccNo}`.includes(q)
      );
    });
  }, [recordByParticipantId, searchQuery, statusFilter]);

  const handleSelectSuggestion = (person: PersonnelMember) => {
    setNameInput(person.fullName);
    setEmailInput(person.email);
    setShowSuggestions(false);
    setFormFeedback(null);
  };

  const handleSubmitAttendance = async (e: FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    const validation = validateParticipant(nameInput, emailInput);
    if (!validation.valid || !validation.participant) {
      setFormFeedback({
        type: 'error',
        title: 'Validasi Identitas Gagal',
        message: validation.errorMessage || 'Data peserta tidak valid.',
      });
      return;
    }

    const participant = validation.participant;
    const existing = records.find(
      (r) => r.dateKey === selectedDate && r.participantId === participant.presensiId
    );
    if (existing) {
      setFormFeedback({
        type: 'warning',
        title: 'Presensi Ditolak (Duplikat)',
        message: `${participant.fullName} sudah tercatat ${existing.status} pada ${existing.timeDisplay} untuk tanggal ini.`,
      });
      return;
    }

    setIsSubmitting(true);
    const submitTime = new Date();
    const lateMinutes = computeLateMinutes(submitTime, settings.cutoffTime);
    const status = lateMinutes > 0 ? 'Terlambat' : 'Hadir';
    const timeDisplay = getTimeDisplay(submitTime);
    const hasSheets = Boolean(settings.appsScriptUrl.trim());

    const newRecord: AttendanceRecord = {
      id: `${selectedDate}-${participant.presensiId}`,
      dateKey: selectedDate,
      participantId: participant.presensiId,
      fullName: participant.fullName,
      email: participant.email,
      status,
      timeDisplay,
      lateMinutes,
      note: noteInput.trim(),
      timestamp: submitTime.toISOString(),
      syncStatus: hasSheets ? 'pending' : 'local',
    };

    onAddRecord(newRecord);
    setNoteInput('');

    if (hasSheets) {
      const res = await syncRecordToSheets(settings.appsScriptUrl.trim(), newRecord);
      if (res.ok) {
        onUpdateRecordSync(newRecord.id, 'synced');
        setFormFeedback({
          type: 'success',
          title: `Presensi ${status} Tersinkron`,
          message: `${participant.fullName} tercatat pukul ${timeDisplay}${
            lateMinutes > 0 ? ` (terlambat ${lateMinutes} menit)` : ''
          } dan terkirim ke Google Sheets.`,
        });
      } else {
        onUpdateRecordSync(newRecord.id, 'error', res.error);
        setFormFeedback({
          type: 'warning',
          title: 'Tersimpan Lokal (Sheets Tertunda)',
          message: `Data ${participant.fullName} tersimpan di perangkat, namun gagal kirim ke Sheets (${res.error}).`,
        });
      }
    } else {
      setFormFeedback({
        type: 'success',
        title: `Presensi ${status} Tercatat`,
        message: `${participant.fullName} berhasil absen pada ${timeDisplay}${
          lateMinutes > 0 ? ` (terlambat ${lateMinutes} menit)` : ''
        }.`,
      });
    }

    setIsSubmitting(false);
  };

  const handleSyncSingleRecord = async (record: AttendanceRecord) => {
    if (!settings.appsScriptUrl.trim()) {
      setSubTab('settings');
      return;
    }
    onUpdateRecordSync(record.id, 'pending');
    const res = await syncRecordToSheets(settings.appsScriptUrl.trim(), record);
    if (res.ok) {
      onUpdateRecordSync(record.id, 'synced');
      setRecapMessage(`Presensi ${record.fullName} berhasil dikirim ke Google Sheets.`);
    } else {
      onUpdateRecordSync(record.id, 'error', res.error);
      setRecapMessage(`Gagal mengirim data ${record.fullName}: ${res.error}`);
    }
  };

  const handleSyncAllPending = async () => {
    const url = settings.appsScriptUrl.trim();
    if (!url) {
      setSubTab('settings');
      return;
    }
    const targets = recordsForDate.filter((r) => r.syncStatus !== 'synced');
    if (targets.length === 0) return;

    setIsBatchSyncing(true);
    let successCount = 0;
    for (const rec of targets) {
      const res = await syncRecordToSheets(url, rec);
      if (res.ok) {
        onUpdateRecordSync(rec.id, 'synced');
        successCount += 1;
      } else {
        onUpdateRecordSync(rec.id, 'error', res.error);
      }
    }
    setIsBatchSyncing(false);
    setRecapMessage(
      `Sinkronisasi massal selesai: ${successCount} dari ${targets.length} data berhasil dikirim ke Google Sheets.`
    );
  };

  const handleSaveSettingsForm = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: AppSettings = {
      cutoffTime: /^\d{2}:\d{2}$/.test(cutoffDraft) ? cutoffDraft : '07:00',
      appsScriptUrl: scriptUrlDraft.trim(),
    };
    onSaveSettings(cleaned);
    setSettingsFeedback({
      ok: true,
      message: 'Pengaturan jam masuk dan URL Google Sheets berhasil disimpan.',
    });
  };

  const handleTestConnection = async () => {
    const url = scriptUrlDraft.trim();
    if (!url) {
      setSettingsFeedback({
        ok: false,
        message: 'Masukkan URL Web App Google Apps Script terlebih dahulu.',
      });
      return;
    }
    setIsTestingConnection(true);
    const res = await pingAppsScript(url);
    setSettingsFeedback(res);
    setIsTestingConnection(false);
  };

  const handlePullSheets = async () => {
    const url = scriptUrlDraft.trim() || settings.appsScriptUrl.trim();
    if (!url) {
      setSettingsFeedback({
        ok: false,
        message: 'URL Web App Google Apps Script belum diisi.',
      });
      return;
    }
    setIsPullingSheets(true);
    const res = await fetchRecordsFromSheets(url, selectedDate);
    if (res.ok && res.records) {
      onMergeSheetsRecords(selectedDate, res.records);
      setSettingsFeedback({
        ok: true,
        message: `${res.records.length} catatan presensi tanggal ${selectedDate} dimuat dari Google Sheets.`,
      });
    } else {
      setSettingsFeedback({
        ok: false,
        message: res.error || 'Gagal menarik data dari Google Sheets.',
      });
    }
    setIsPullingSheets(false);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      // ignore
    }
  };

  const currentLatePreview = computeLateMinutes(now, settings.cutoffTime);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
      {/* Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="mt-1.5 font-display text-xs font-semibold text-teal-800">
            PresensiKu · Sistem Kehadiran Whitelist
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A]">
            Manajemen Presensi Harian Tim
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {formatDateLongId(selectedDate)} · Batas tepat waktu pukul{' '}
            <span className="font-mono font-medium text-slate-900">{settings.cutoffTime}</span>{' '}
            WIB
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-lg">
            <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {getTimeDisplay(now)}
            </span>
          </div>

          <input
            type="date"
            aria-label="Pilih tanggal presensi"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || getDateKey())}
            className="px-3 py-2 min-h-[40px] text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />

          {/* Segmented control for Presensi views */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80">
            <button
              type="button"
              onClick={() => setSubTab('form')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'form'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Form Presensi
            </button>
            <button
              type="button"
              onClick={() => setSubTab('recap')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'recap'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rekap Harian ({recordsForDate.length}/28)
            </button>
            <button
              type="button"
              onClick={() => setSubTab('settings')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === 'settings'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Integrasi Sheets
            </button>
          </div>
        </div>
      </div>

      {/* View 1: Form Presensi */}
      {subTab === 'form' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmitAttendance}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Formulir Pencatatan Kehadiran
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Pilih atau ketik nama sesuai daftar resmi 28 personel Agency 007.
                </p>
              </div>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-md border whitespace-nowrap shrink-0 ${
                  currentLatePreview > 0
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {currentLatePreview > 0
                  ? `Status saat ini: Terlambat +${currentLatePreview}m`
                  : 'Status saat ini: Tepat Waktu'}
              </span>
            </div>

            {formFeedback && (
              <div
                role="alert"
                className={`p-4 rounded-lg border flex items-start gap-3 text-sm ${
                  formFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : formFeedback.type === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {formFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold">{formFeedback.title}</p>
                  <p className="mt-0.5 opacity-90">{formFeedback.message}</p>
                </div>
              </div>
            )}

            <div className="relative">
              <label
                htmlFor="presensi-nama"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Nama Lengkap Personel
              </label>
              <div className="flex gap-2">
                <input
                  id="presensi-nama"
                  type="text"
                  value={nameInput}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="Ketik atau pilih nama peserta..."
                  autoComplete="off"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                />
                <button
                  type="button"
                  onClick={() => setShowSuggestions((prev) => !prev)}
                  className="px-3.5 py-2 min-h-[44px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showSuggestions ? 'Tutup Daftar' : 'Pilih dari 28'}
                </button>
              </div>

              {showSuggestions && (
                <div className="absolute z-20 left-0 right-0 mt-1.5 max-h-60 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100">
                  {filteredSuggestions.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-slate-500">
                      Nama tidak ditemukan pada daftar 28 personel resmi.
                    </p>
                  ) : (
                    filteredSuggestions.map((person) => {
                      const alreadyCheckedIn = recordByParticipantId.has(person.presensiId);
                      return (
                        <button
                          key={person.presensiId}
                          type="button"
                          onClick={() => handleSelectSuggestion(person)}
                          className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {person.fullName}
                            </p>
                            <p className="text-xs text-slate-500 font-mono truncate">
                              PCC-{person.pccNo} · {person.email}
                            </p>
                          </div>
                          {alreadyCheckedIn && (
                            <span className="text-xs font-medium text-emerald-700 shrink-0">
                              Sudah Absen
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="presensi-email"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Email Resmi Terdaftar
              </label>
              <input
                id="presensi-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="nama@gmail.com"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Sistem memverifikasi kesesuaian pasangan Nama dan Email terhadap whitelist PCC 07.
              </p>
            </div>

            <div>
              <label
                htmlFor="presensi-note"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Catatan / Keterangan (Opsional)
              </label>
              <input
                id="presensi-note"
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Contoh: Tugas lapangan sekolah mitra, WFO studio, dll."
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 min-h-[44px] text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
              >
                {isSubmitting ? 'Memproses...' : 'Kirim Presensi'}
              </button>

              <button
                type="button"
                onClick={() => setSubTab('recap')}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
              >
                Lihat Rekap Hari Ini →
              </button>
            </div>
          </form>

          {/* Right column: Daily Live Summary + Recent Check-ins */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-base font-bold text-slate-900">
                Ringkasan Kehadiran ({selectedDate})
              </h3>
              <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 rounded-lg">
                <div className="p-3.5">
                  <p className="text-xs text-slate-500">Hadir</p>
                  <p className="mt-1 font-display text-2xl font-bold text-emerald-700 tabular-nums">
                    {stats.hadir}
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-xs text-slate-500">Terlambat</p>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-700 tabular-nums">
                    {stats.terlambat}
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="text-xs text-slate-500">Belum Absen</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-700 tabular-nums">
                    {stats.belum}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Integrasi Sheets:{' '}
                  <strong className="text-slate-800">
                    {settings.appsScriptUrl ? 'Terhubung' : 'Mode Lokal'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSubTab('settings')}
                  className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:text-[#0F294A] cursor-pointer"
                >
                  <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Atur</span>
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Aktivitas Terbaru
                </h3>
                <span className="text-xs text-slate-500 tabular-nums">
                  {recordsForDate.length} tercatat
                </span>
              </div>

              {recordsForDate.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  Belum ada personel yang mencatat presensi pada tanggal {selectedDate}.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {recordsForDate
                    .slice()
                    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
                    .slice(0, 6)
                    .map((rec) => (
                      <li
                        key={rec.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{rec.fullName}</p>
                          <p className="text-xs text-slate-500 font-mono tabular-nums">
                            {rec.timeDisplay}
                            {rec.lateMinutes > 0 ? ` · +${rec.lateMinutes}m` : ''}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            rec.status === 'Hadir' ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View 2: Rekap Harian */}
      {subTab === 'recap' && (
        <div className="mt-8 space-y-5">
          {recapMessage && (
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-900 flex items-center justify-between gap-3">
              <span>{recapMessage}</span>
              <button
                type="button"
                onClick={() => setRecapMessage(null)}
                className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Filter & Action Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, email, atau PCC-01..."
                  className="w-full pl-9 pr-3 py-2 min-h-[40px] text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['all', 'Hadir', 'Terlambat', 'Belum Absen'] as StatusFilter[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'all' ? 'Semua' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {settings.appsScriptUrl && stats.pendingSync > 0 && (
                <button
                  type="button"
                  onClick={handleSyncAllPending}
                  disabled={isBatchSyncing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CloudUpload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isBatchSyncing
                      ? 'Mengirim...'
                      : `Sinkronkan (${stats.pendingSync})`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => exportAttendanceCsv(selectedDate, recordsForDate)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Ekspor CSV</span>
              </button>
            </div>
          </div>

          {/* High-Density Data Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 whitespace-nowrap">Kode</th>
                    <th className="py-3 px-4">Personel</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status Kehadiran</th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">Waktu</th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">Telat</th>
                    <th className="py-3 px-4">Catatan</th>
                    <th className="py-3 px-4 whitespace-nowrap">Sinkronisasi</th>
                    <th className="py-3 px-4 whitespace-nowrap text-right">ID Card</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredRecapRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 px-4 text-center text-slate-500">
                        Tidak ada catatan kehadiran yang sesuai dengan filter atau pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredRecapRows.map(({ person, record }) => {
                      const statusLabel = record ? record.status : 'Belum Absen';
                      return (
                        <tr
                          key={person.presensiId}
                          className="hover:bg-slate-50/70 transition-colors"
                        >
                          <td className="py-2.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                            PCC-{person.pccNo}
                          </td>
                          <td className="py-2.5 px-4">
                            <p className="font-semibold text-slate-900 leading-tight">
                              {person.fullName}
                            </p>
                            <p className="text-xs text-slate-500 truncate max-w-[240px]">
                              {person.email}
                            </p>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <span
                              className={`text-xs font-semibold ${
                                statusLabel === 'Hadir'
                                  ? 'text-emerald-700'
                                  : statusLabel === 'Terlambat'
                                    ? 'text-amber-700'
                                    : 'text-slate-500'
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 font-mono text-xs text-slate-700 text-right whitespace-nowrap tabular-nums">
                            {record ? record.timeDisplay : '-'}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-xs text-slate-700 text-right whitespace-nowrap tabular-nums">
                            {record && record.lateMinutes > 0 ? `${record.lateMinutes}m` : '-'}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-slate-600 max-w-[200px] truncate">
                            {record?.note || '-'}
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap text-xs">
                            {!record ? (
                              <span className="text-slate-400">-</span>
                            ) : record.syncStatus === 'synced' ? (
                              <span className="text-emerald-700 font-medium">Tersinkron</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSyncSingleRecord(record)}
                                className="font-medium text-blue-800 hover:underline cursor-pointer"
                              >
                                {record.syncStatus === 'error' ? 'Coba Kirim' : 'Kirim ke Sheets'}
                              </button>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                onOpenViewer({
                                  title: `ID Card Digital — ${person.fullName}`,
                                  category: `PCC-${person.pccNo} · Identitas Resmi`,
                                  url: person.idCardUrl,
                                  returnTo: 'attendance',
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F294A] hover:text-teal-800 cursor-pointer"
                            >
                              <span>Buka</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View 3: Integrasi Google Sheets & Pengaturan */}
      {subTab === 'settings' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveSettingsForm}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Pengaturan Jam Masuk & Google Sheets
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Atur batas waktu keterlambatan dan hubungkan endpoint Google Apps Script untuk
                sinkronisasi otomatis.
              </p>
            </div>

            {settingsFeedback && (
              <div
                className={`p-3.5 rounded-lg border text-sm ${
                  settingsFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {settingsFeedback.message}
              </div>
            )}

            <div>
              <label
                htmlFor="cutoff-time"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Jam Batas Tepat Waktu (WIB)
              </label>
              <input
                id="cutoff-time"
                type="time"
                value={cutoffDraft}
                onChange={(e) => setCutoffDraft(e.target.value)}
                className="px-3.5 py-2.5 min-h-[44px] text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label
                htmlFor="apps-script-url"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                URL Web App Google Apps Script
              </label>
              <input
                id="apps-script-url"
                type="url"
                value={scriptUrlDraft}
                onChange={(e) => setScriptUrlDraft(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#0F294A] hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Simpan Pengaturan
              </button>

              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTestingConnection}
                className="px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isTestingConnection ? 'Menguji...' : 'Uji Koneksi'}
              </button>

              <button
                type="button"
                onClick={handlePullSheets}
                disabled={isPullingSheets}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{isPullingSheets ? 'Memuat...' : 'Tarik Data Sheets'}</span>
              </button>
            </div>
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Template Kode Google Apps Script
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tempel di Extensions → Apps Script lalu Deploy sebagai Web App.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedScript ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-700">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin Kode</span>
                  </>
                )}
              </button>
            </div>

            <pre className="mt-4 p-4 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
              <code>{APPS_SCRIPT_TEMPLATE}</code>
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
