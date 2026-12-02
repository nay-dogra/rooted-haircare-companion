export type NavSection =
  | 'overview'
  | 'routine'
  | 'budget'
  | 'journal'
  | 'replenishment';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type RoutineFollowedStatus = 'Yes' | 'Partially' | 'No';

export interface UserProfile {
  name: string;
  productName: string;
  productPrice: number;
  productSize: string;
  purchaseDate: string; // YYYY-MM-DD
  estimatedDurationDays: number;
  preferredWeeklyFrequency: number; // 1-7
  monthlyBudget: number;
  desiredNextPurchaseDate: string; // YYYY-MM-DD
  amountSaved: number;
  hasCompletedOnboarding: boolean;
  isDemoMode: boolean;
}

export interface RoutineDayEntry {
  completed: boolean;
  note: string;
  updatedAt: string;
}

export type WeekLogMap = Record<DayKey, RoutineDayEntry>;

export interface RoutineData {
  weeklyLogs: Record<string, WeekLogMap>; // keyed by Monday YYYY-MM-DD
  weeklyNotes: Record<string, string>; // optional note for the week
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  routineFollowed: RoutineFollowedStatus;
  observation: string;
  productExperience: string;
  textureExperience: string;
  photoDataUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RootedAppState {
  profile: UserProfile;
  routine: RoutineData;
  journal: JournalEntry[];
}
