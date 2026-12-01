import { useCallback, useEffect, useMemo, useState } from 'react';
import AttendanceModule from './components/AttendanceModule';
import DirectoryModule from './components/DirectoryModule';
import EmbeddedViewerPage, { ViewerTarget } from './components/EmbeddedViewerPage';
import Footer from './components/Footer';
import MajorDetailPage from './components/MajorDetailPage';
import Navbar, { ActiveTab } from './components/Navbar';
import OverviewSection from './components/OverviewSection';
import PosterDetailPage from './components/PosterDetailPage';
import { MajorId } from './data/majors';
import { PersonnelMember } from './data/personnel';
import { NativePosterId } from './data/posters';
import {
  AppSettings,
  AttendanceRecord,
  getDateKey,
  loadAttendanceRecords,
  loadSettings,
  saveAttendanceRecords,
  saveSettings,
} from './utils/attendance';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [viewerTarget, setViewerTarget] = useState<ViewerTarget | null>(null);
  const [selectedPosterId, setSelectedPosterId] = useState<NativePosterId | null>(null);
  const [selectedMajorId, setSelectedMajorId] = useState<MajorId | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>(() => loadAttendanceRecords());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [prefillMember, setPrefillMember] = useState<PersonnelMember | null>(null);

  useEffect(() => {
    saveAttendanceRecords(records);
  }, [records]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const todayKey = getDateKey();
  const todayRecords = useMemo(
    () => records.filter((r) => r.dateKey === todayKey),
    [records, todayKey]
  );

  const clearSubPages = useCallback(() => {
    setViewerTarget(null);
    setSelectedPosterId(null);
    setSelectedMajorId(null);
  }, []);

  const handleSelectTab = useCallback(
    (tab: ActiveTab) => {
      clearSubPages();
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [clearSubPages]
  );

  const handleOpenViewer = useCallback(
    (target: ViewerTarget) => {
      setSelectedPosterId(null);
      setSelectedMajorId(null);
      setViewerTarget(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleOpenPoster = useCallback((posterId: NativePosterId) => {
    setViewerTarget(null);
    setSelectedMajorId(null);
    setSelectedPosterId(posterId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenMajor = useCallback((majorId: MajorId) => {
    setViewerTarget(null);
    setSelectedPosterId(null);
    setSelectedMajorId(majorId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoHome = useCallback(() => {
    clearSubPages();
    setActiveTab('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearSubPages]);

  const handleGoBackFromViewer = useCallback(
    (tab: ActiveTab) => {
      clearSubPages();
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [clearSubPages]
  );

  const handleAddRecord = useCallback((newRecord: AttendanceRecord) => {
    setRecords((prev) => [...prev, newRecord]);
  }, []);

  const handleUpdateRecordSync = useCallback(
    (recordId: string, syncStatus: AttendanceRecord['syncStatus'], syncError?: string) => {
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === recordId ? { ...rec, syncStatus, syncError } : rec
        )
      );
    },
    []
  );

  const handleMergeSheetsRecords = useCallback(
    (dateKey: string, sheetsRecords: AttendanceRecord[]) => {
      setRecords((prev) => {
        const remaining = prev.filter((r) => r.dateKey !== dateKey);
        return [...remaining, ...sheetsRecords];
      });
    },
    []
  );

  const handleQuickCheckInMember = useCallback(
    (member: PersonnelMember) => {
      clearSubPages();
      setPrefillMember(member);
      setActiveTab('attendance');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [clearSubPages]
  );

  const handleClearPrefill = useCallback(() => {
    setPrefillMember(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onQuickCheckIn={() => handleSelectTab('attendance')}
      />

      <main className="flex-1">
        {selectedMajorId ? (
          <MajorDetailPage
            majorId={selectedMajorId}
            onSelectMajor={handleOpenMajor}
            onGoHome={handleGoHome}
          />
        ) : selectedPosterId ? (
          <PosterDetailPage
            posterId={selectedPosterId}
            onSelectPoster={handleOpenPoster}
            onGoHome={handleGoHome}
          />
        ) : viewerTarget ? (
          <EmbeddedViewerPage
            target={viewerTarget}
            onGoHome={handleGoHome}
            onGoBack={handleGoBackFromViewer}
          />
        ) : activeTab === 'overview' ? (
          <OverviewSection
            todayRecords={todayRecords}
            cutoffTime={settings.cutoffTime}
            onNavigate={handleSelectTab}
            onOpenViewer={handleOpenViewer}
            onOpenPoster={handleOpenPoster}
            onOpenMajor={handleOpenMajor}
          />
        ) : activeTab === 'attendance' ? (
          <AttendanceModule
            records={records}
            onAddRecord={handleAddRecord}
            onUpdateRecordSync={handleUpdateRecordSync}
            onMergeSheetsRecords={handleMergeSheetsRecords}
            settings={settings}
            onSaveSettings={setSettings}
            prefillMember={prefillMember}
            onClearPrefill={handleClearPrefill}
            onOpenViewer={handleOpenViewer}
          />
        ) : (
          <DirectoryModule
            todayRecords={todayRecords}
            onQuickCheckInMember={handleQuickCheckInMember}
            onOpenViewer={handleOpenViewer}
          />
        )}
      </main>

      <Footer onSelectTab={handleSelectTab} />
    </div>
  );
}
