import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BudgetView } from './components/BudgetView';
import { JournalView } from './components/JournalView';
import { OnboardingView } from './components/OnboardingView';
import { OverviewView } from './components/OverviewView';
import { ReplenishmentView } from './components/ReplenishmentView';
import { RoutineView } from './components/RoutineView';
import { SidebarLayout } from './components/SidebarLayout';
import { buildDemoState } from './data/demoData';
import type {
  DayKey,
  JournalEntry,
  NavSection,
  RootedAppState,
  UserProfile,
} from './types/rooted';
import {
  createEmptyWeekLog,
  formatINR,
  getMondayDateStr,
  getTodayDayKey,
} from './utils/calculations';
import { loadAppState, saveAppState } from './utils/storage';

export default function App() {
  const [appState, setAppState] = useState<RootedAppState>(() => loadAppState());
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [isEditingSetup, setIsEditingSetup] = useState(false);
  const [onboardingKey, setOnboardingKey] = useState(0);
  const [openJournalComposer, setOpenJournalComposer] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    const saved = saveAppState(appState);
    if (!saved) {
      showToast('Browser storage is full. Try removing an older photo so your changes save.');
    }
  }, [appState, showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleCompleteOnboarding = (updatedProfile: UserProfile) => {
    setAppState((prev) => ({
      ...prev,
      profile: updatedProfile,
    }));
    setIsEditingSetup(false);
    setActiveSection('overview');
    showToast('Your ROOTED plan has been saved.');
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  };

  const handleToggleRoutineDay = (
    mondayStr: string,
    dayKey: DayKey,
    completed: boolean
  ) => {
    setAppState((prev) => {
      const existingWeek = prev.routine.weeklyLogs[mondayStr] ?? createEmptyWeekLog();
      const existingDay = existingWeek[dayKey] ?? {
        completed: false,
        note: '',
        updatedAt: '',
      };

      return {
        ...prev,
        routine: {
          ...prev.routine,
          weeklyLogs: {
            ...prev.routine.weeklyLogs,
            [mondayStr]: {
              ...existingWeek,
              [dayKey]: {
                ...existingDay,
                completed,
                updatedAt: new Date().toISOString(),
              },
            },
          },
        },
      };
    });
    showToast(completed ? 'Routine session logged.' : 'Routine check-in undone.');
  };

  const handleLogTodayRoutineFromOverview = () => {
    const mondayStr = getMondayDateStr();
    const todayKey = getTodayDayKey();
    const currentWeek = appState.routine.weeklyLogs[mondayStr] ?? createEmptyWeekLog();
    const currentlyLogged = Boolean(currentWeek[todayKey]?.completed);
    handleToggleRoutineDay(mondayStr, todayKey, !currentlyLogged);
  };

  const handleUpdateDayNote = (mondayStr: string, dayKey: DayKey, note: string) => {
    setAppState((prev) => {
      const existingWeek = prev.routine.weeklyLogs[mondayStr] ?? createEmptyWeekLog();
      const existingDay = existingWeek[dayKey] ?? {
        completed: false,
        note: '',
        updatedAt: '',
      };
      return {
        ...prev,
        routine: {
          ...prev.routine,
          weeklyLogs: {
            ...prev.routine.weeklyLogs,
            [mondayStr]: {
              ...existingWeek,
              [dayKey]: {
                ...existingDay,
                note,
                updatedAt: new Date().toISOString(),
              },
            },
          },
        },
      };
    });
    showToast('Routine note saved.');
  };

  const handleUpdateWeeklyNote = (mondayStr: string, note: string) => {
    setAppState((prev) => ({
      ...prev,
      routine: {
        ...prev.routine,
        weeklyNotes: {
          ...prev.routine.weeklyNotes,
          [mondayStr]: note,
        },
      },
    }));
  };

  const handleUpdateFrequency = (frequency: number) => {
    handleUpdateProfile({ preferredWeeklyFrequency: frequency, isDemoMode: false });
    showToast(`Weekly goal updated to ${frequency} ${frequency === 1 ? 'time' : 'times'} per week.`);
  };

  const handleRecordSavings = (amount: number) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        amountSaved: Math.round((prev.profile.amountSaved + amount) * 100) / 100,
        isDemoMode: false,
      },
    }));
    showToast(`Added ${formatINR(amount)} to your savings.`);
  };

  const handleSaveJournalEntry = (
    entryInput: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>,
    editId?: string
  ) => {
    const nowIso = new Date().toISOString();
    if (editId) {
      setAppState((prev) => ({
        ...prev,
        journal: prev.journal.map((item) =>
          item.id === editId
            ? {
                ...item,
                ...entryInput,
                updatedAt: nowIso,
              }
            : item
        ),
      }));
      showToast('Journal entry updated.');
    } else {
      const newEntry: JournalEntry = {
        ...entryInput,
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `entry-${Date.now()}`,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setAppState((prev) => ({
        ...prev,
        journal: [newEntry, ...prev.journal],
      }));
      showToast('Journal entry saved.');
    }
  };

  const handleDeleteJournalEntry = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      journal: prev.journal.filter((item) => item.id !== id),
    }));
    showToast('Journal entry deleted.');
  };

  const handleResetDemoData = () => {
    const freshDemo = buildDemoState(appState.profile.hasCompletedOnboarding && !isEditingSetup);
    setAppState(freshDemo);
    setActiveSection('overview');
    showToast('Sample demo data restored.');
  };

  const handleNavigate = (section: NavSection, openJournal = false) => {
    setActiveSection(section);
    setOpenJournalComposer(openJournal);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreDemo = () => {
    const freshDemo = buildDemoState(true);
    setAppState(freshDemo);
    setIsEditingSetup(false);
    setActiveSection('overview');
    showToast('Pre-filled demo account loaded. Explore any section.');
  };

  const handleOpenWelcomeGuide = () => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        hasCompletedOnboarding: false,
      },
    }));
    setIsEditingSetup(false);
    setOnboardingKey((k) => k + 1);
  };

  if (!appState.profile.hasCompletedOnboarding || isEditingSetup) {
    return (
      <OnboardingView
        key={onboardingKey}
        initialProfile={appState.profile}
        isEditingExisting={isEditingSetup && appState.profile.hasCompletedOnboarding}
        onComplete={handleCompleteOnboarding}
        onExploreDemo={handleExploreDemo}
        onCancelEdit={() => setIsEditingSetup(false)}
        onResetDemo={() => {
          const fresh = buildDemoState(false);
          setAppState(fresh);
          setOnboardingKey((k) => k + 1);
          showToast('Sample demo defaults restored.');
        }}
      />
    );
  }

  return (
    <SidebarLayout
      activeSection={activeSection}
      onSelectSection={(section) => handleNavigate(section, false)}
      profile={appState.profile}
      onEditSetup={() => setIsEditingSetup(true)}
      onResetDemoData={handleResetDemoData}
      onOpenWelcomeGuide={handleOpenWelcomeGuide}
      toastMessage={toastMessage}
    >
      {activeSection === 'overview' && (
        <OverviewView
          profile={appState.profile}
          routine={appState.routine}
          journal={appState.journal}
          onLogTodayRoutine={handleLogTodayRoutineFromOverview}
          onNavigate={handleNavigate}
        />
      )}

      {activeSection === 'routine' && (
        <RoutineView
          profile={appState.profile}
          routine={appState.routine}
          onToggleDay={handleToggleRoutineDay}
          onUpdateDayNote={handleUpdateDayNote}
          onUpdateWeeklyNote={handleUpdateWeeklyNote}
          onUpdateFrequency={handleUpdateFrequency}
        />
      )}

      {activeSection === 'budget' && (
        <BudgetView
          profile={appState.profile}
          onUpdateProfile={handleUpdateProfile}
          onRecordSavings={handleRecordSavings}
        />
      )}

      {activeSection === 'journal' && (
        <JournalView
          entries={appState.journal}
          openComposerInitially={openJournalComposer}
          onComposerOpened={() => setOpenJournalComposer(false)}
          onSaveEntry={handleSaveJournalEntry}
          onDeleteEntry={handleDeleteJournalEntry}
        />
      )}

      {activeSection === 'replenishment' && (
        <ReplenishmentView
          profile={appState.profile}
          onUpdateProfile={handleUpdateProfile}
        />
      )}
    </SidebarLayout>
  );
}
