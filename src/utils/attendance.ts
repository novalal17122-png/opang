import { PERSONNEL_REGISTRY, PersonnelMember } from '../data/personnel';
import { OperationalLink } from '../data/companyLinks';

export type AttendanceStatus = 'Hadir' | 'Terlambat';
export type SyncStatus = 'local' | 'pending' | 'synced' | 'error';

export interface AttendanceRecord {
  id: string;
  dateKey: string;
  participantId: number;
  fullName: string;
  email: string;
  status: AttendanceStatus;
  timeDisplay: string;
  lateMinutes: number;
  note: string;
  timestamp: string;
  syncStatus: SyncStatus;
  syncError?: string;
}

export interface AppSettings {
  cutoffTime: string;
  appsScriptUrl: string;
}

const ATTENDANCE_STORAGE_KEY = 'presensiku_attendance_records_v1';
const SETTINGS_STORAGE_KEY = 'presensiku_app_settings_v2';
const LEGACY_SETTINGS_KEY = 'presensiku_app_settings_v1';
const CUSTOM_LINKS_STORAGE_KEY = 'agency007_custom_links_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  cutoffTime: '07:00',
  appsScriptUrl: '',
};

export function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeEmail(value: string): string {
  return value.trim().replace(/\s+/g, '').toLowerCase();
}

export interface ValidationResult {
  valid: boolean;
  participant?: PersonnelMember;
  errorField?: 'name' | 'email' | 'both';
  errorMessage?: string;
}

export function validateParticipant(
  nameInput: string,
  emailInput: string
): ValidationResult {
  const n = normalizeName(nameInput);
  const e = normalizeEmail(emailInput);

  if (!n && !e) {
    return {
      valid: false,
      errorField: 'both',
      errorMessage: 'Nama Lengkap dan Email wajib diisi sesuai daftar 28 personel resmi.',
    };
  }
  if (!n) {
    return {
      valid: false,
      errorField: 'name',
      errorMessage: 'Pilih atau masukkan Nama Lengkap Anda dari daftar personel resmi.',
    };
  }
  if (!e) {
    return {
      valid: false,
      errorField: 'email',
      errorMessage: 'Masukkan alamat Email terdaftar untuk memverifikasi identitas Anda.',
    };
  }

  const byName = PERSONNEL_REGISTRY.find(
    (p) => normalizeName(p.fullName) === n || normalizeName(p.directoryName) === n
  );
  const byEmail = PERSONNEL_REGISTRY.find((p) => normalizeEmail(p.email) === e);

  if (!byName && !byEmail) {
    return {
      valid: false,
      errorField: 'both',
      errorMessage:
        'Nama Lengkap dan Email tidak ditemukan dalam daftar 28 personel resmi. Presensi ditolak.',
    };
  }

  if (!byName) {
    return {
      valid: false,
      errorField: 'name',
      errorMessage:
        'Nama Lengkap tidak terdaftar dalam whitelist personel resmi. Periksa kembali penulisan nama Anda.',
    };
  }

  if (!byEmail) {
    return {
      valid: false,
      errorField: 'email',
      errorMessage:
        'Email tidak terdaftar dalam daftar personel resmi. Pastikan email yang dimasukkan benar.',
    };
  }

  if (byName.presensiId !== byEmail.presensiId) {
    return {
      valid: false,
      errorField: 'email',
      errorMessage: `Email yang dimasukkan tidak cocok dengan akun "${byName.fullName}". Gunakan email resmi milik Anda sendiri.`,
    };
  }

  return { valid: true, participant: byName };
}

export function getDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function getTimeDisplay(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(
    2,
    '0'
  )}:${String(date.getSeconds()).padStart(2, '0')}`;
}

export function formatDateLongId(dateKey: string): string {
  const dt = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return dateKey;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function parseCutoffMinutes(cutoffTime: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(cutoffTime.trim());
  if (!match) return 420;
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = Math.min(59, Math.max(0, Number(match[2])));
  return h * 60 + m;
}

export function computeLateMinutes(date: Date, cutoffTime: string): number {
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  const cutoffMinutes = parseCutoffMinutes(cutoffTime);
  return Math.max(0, nowMinutes - cutoffMinutes);
}

export function loadAttendanceRecords(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAttendanceRecords(records: AttendanceRecord[]): void {
  try {
    localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota failures
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      const legacy = localStorage.getItem(LEGACY_SETTINGS_KEY);
      if (legacy) {
        const legacyParsed = JSON.parse(legacy);
        const migrated: AppSettings = {
          cutoffTime: DEFAULT_SETTINGS.cutoffTime,
          appsScriptUrl:
            typeof legacyParsed?.appsScriptUrl === 'string'
              ? legacyParsed.appsScriptUrl.trim()
              : '',
        };
        saveSettings(migrated);
        return migrated;
      }
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      cutoffTime:
        typeof parsed.cutoffTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.cutoffTime)
          ? parsed.cutoffTime
          : DEFAULT_SETTINGS.cutoffTime,
      appsScriptUrl:
        typeof parsed.appsScriptUrl === 'string' ? parsed.appsScriptUrl.trim() : '',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage failures
  }
}

export function loadCustomLinks(): OperationalLink[] {
  try {
    const raw = localStorage.getItem(CUSTOM_LINKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomLinks(links: OperationalLink[]): void {
  try {
    localStorage.setItem(CUSTOM_LINKS_STORAGE_KEY, JSON.stringify(links));
  } catch {
    // ignore
  }
}

function csvEscape(val: string | number): string {
  const s = String(val ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportAttendanceCsv(dateKey: string, recordsForDate: AttendanceRecord[]): void {
  const byId = new Map<number, AttendanceRecord>();
  for (const r of recordsForDate) {
    byId.set(r.participantId, r);
  }

  const headers = [
    'No PCC',
    'Tanggal',
    'Nama Lengkap',
    'Email',
    'Status Kehadiran',
    'Waktu Presensi',
    'Keterlambatan (Menit)',
    'Catatan / Keterangan',
    'Status Sinkronisasi',
  ];

  const rows = PERSONNEL_REGISTRY.map((p) => {
    const rec = byId.get(p.presensiId);
    if (!rec) {
      return [`PCC-${p.pccNo}`, dateKey, p.fullName, p.email, 'Belum Absen', '-', 0, '-', '-'];
    }
    const syncLabel =
      rec.syncStatus === 'synced'
        ? 'Tersinkron ke Sheets'
        : rec.syncStatus === 'pending'
          ? 'Menunggu Sinkronisasi'
          : rec.syncStatus === 'error'
            ? 'Gagal Sinkronisasi'
            : 'Penyimpanan Lokal';
    return [
      `PCC-${p.pccNo}`,
      rec.dateKey,
      rec.fullName,
      rec.email,
      rec.status,
      rec.timeDisplay,
      rec.lateMinutes || 0,
      rec.note || '-',
      syncLabel,
    ];
  });

  const csvBody =
    '\uFEFF' + [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');
  const blob = new Blob([csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rekap-presensi-${dateKey}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function pingAppsScript(
  url: string
): Promise<{ ok: boolean; message: string }> {
  try {
    const separator = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${separator}action=ping`, { method: 'GET' });
    if (!res.ok) {
      return { ok: false, message: `HTTP ${res.status}` };
    }
    const data = await res.json();
    return {
      ok: Boolean(data?.ok),
      message: data?.message || 'Koneksi Google Apps Script aktif.',
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Gagal terhubung ke URL Apps Script.',
    };
  }
}

export async function syncRecordToSheets(
  url: string,
  record: AttendanceRecord
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ record }),
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    if (!data?.ok) {
      return { ok: false, error: data?.error || 'Respons Apps Script tidak valid' };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Koneksi gagal',
    };
  }
}

export async function fetchRecordsFromSheets(
  url: string,
  dateKey: string
): Promise<{ ok: boolean; records?: AttendanceRecord[]; error?: string }> {
  try {
    const separator = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${separator}action=list&date=${encodeURIComponent(dateKey)}`);
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    if (!data?.ok || !Array.isArray(data.records)) {
      return { ok: false, error: data?.error || 'Format data Sheets tidak sesuai' };
    }
    const mapped: AttendanceRecord[] = data.records.map((r: Record<string, unknown>) => ({
      id: String(r.id || `${dateKey}-${r.participantId}`),
      dateKey: String(r.dateKey || dateKey),
      participantId: Number(r.participantId || 0),
      fullName: String(r.fullName || ''),
      email: String(r.email || ''),
      status: String(r.status) === 'Terlambat' ? 'Terlambat' : 'Hadir',
      timeDisplay: String(r.timeDisplay || ''),
      lateMinutes: Number(r.lateMinutes || 0),
      note: String(r.note || ''),
      timestamp: String(r.timestamp || new Date().toISOString()),
      syncStatus: 'synced',
    }));
    return { ok: true, records: mapped };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal memuat data dari Sheets',
    };
  }
}

export const APPS_SCRIPT_TEMPLATE = `// Tempel kode ini ke Extensions > Apps Script di Google Sheets Anda
// Lalu klik Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone)
const SHEET_NAME = 'Presensi';
const HEADERS = [
  'ID',
  'Tanggal',
  'ID Peserta',
  'Nama Lengkap',
  'Email',
  'Status',
  'Waktu Presensi',
  'Terlambat (Menit)',
  'Catatan',
  'Timestamp ISO'
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'list';
    if (action === 'ping') {
      return jsonResponse({ ok: true, message: 'Google Apps Script Presensi aktif' });
    }
    const dateFilter = (e && e.parameter && e.parameter.date) || '';
    const sheet = getOrCreateSheet();
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse({ ok: true, records: [] });
    }
    const records = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const rowDate = String(row[1] || '').trim();
      if (dateFilter && rowDate !== dateFilter) continue;
      records.push({
        id: String(row[0] || ''),
        dateKey: rowDate,
        participantId: Number(row[2] || 0),
        fullName: String(row[3] || ''),
        email: String(row[4] || ''),
        status: String(row[5] || 'Hadir'),
        timeDisplay: String(row[6] || ''),
        lateMinutes: Number(row[7] || 0),
        note: String(row[8] || ''),
        timestamp: String(row[9] || '')
      });
    }
    return jsonResponse({ ok: true, records: records });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const record = body.record;
    if (!record || !record.dateKey || !record.email) {
      return jsonResponse({ ok: false, error: 'Payload presensi tidak lengkap' });
    }
    const sheet = getOrCreateSheet();
    const values = sheet.getDataRange().getValues();
    const targetDate = String(record.dateKey).trim();
    const targetEmail = String(record.email).trim().toLowerCase();
    for (let i = 1; i < values.length; i++) {
      if (
        String(values[i][1] || '').trim() === targetDate &&
        String(values[i][4] || '').trim().toLowerCase() === targetEmail
      ) {
        return jsonResponse({ ok: false, error: 'Peserta sudah tercatat untuk tanggal ini di Sheets' });
      }
    }
    sheet.appendRow([
      record.id,
      record.dateKey,
      record.participantId,
      record.fullName,
      record.email,
      record.status,
      record.timeDisplay,
      record.lateMinutes || 0,
      record.note || '',
      record.timestamp
    ]);
    return jsonResponse({ ok: true, message: 'Presensi berhasil dicatat ke Google Sheets' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}`;
