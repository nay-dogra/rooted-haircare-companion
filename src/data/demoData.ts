import type { RootedAppState, WeekLogMap } from '../types/rooted';
import {
  addDaysToDateStr,
  createEmptyWeekLog,
  DAY_KEYS,
  getMondayDateStr,
  getTodayDateStr,
} from '../utils/calculations';

export function buildDemoState(hasCompletedOnboarding = false): RootedAppState {
  const todayStr = getTodayDateStr();
  const purchaseDate = addDaysToDateStr(todayStr, -14);
  const desiredNextPurchaseDate = addDaysToDateStr(todayStr, 31);
  const mondayStr = getMondayDateStr(todayStr);

  const demoWeek: WeekLogMap = createEmptyWeekLog();
  const todayIndex = DAY_KEYS.findIndex(
    (_, idx) => addDaysToDateStr(mondayStr, idx) === todayStr
  );

  // Pre-fill up to two realistic sample check-ins earlier in the current week
  if (todayIndex >= 0) {
    demoWeek.mon = {
      completed: true,
      note: 'Applied lightly along crown parting in the evening.',
      updatedAt: new Date().toISOString(),
    };
  }
  if (todayIndex >= 2) {
    demoWeek.wed = {
      completed: true,
      note: 'Quick 2-minute roll-on application after towel-drying.',
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    profile: {
      name: '',
      productName: 'Be Bodywise Rosemary Hair Growth Serum Roll-On',
      productPrice: 599,
      productSize: '25 ml',
      purchaseDate,
      estimatedDurationDays: 45,
      preferredWeeklyFrequency: 3,
      monthlyBudget: 300,
      desiredNextPurchaseDate,
      amountSaved: 180,
      hasCompletedOnboarding,
      isDemoMode: true,
    },
    routine: {
      weeklyLogs: {
        [mondayStr]: demoWeek,
      },
      weeklyNotes: {
        [mondayStr]: 'Focusing on steady evening sessions three times this week.',
      },
    },
    journal: [
      {
        id: 'demo-entry-1',
        date: addDaysToDateStr(todayStr, -2),
        routineFollowed: 'Yes',
        observation:
          'Keeping the roll-on bottle on my nightstand made it easy to remember before bed.',
        productExperience: 'Clean herbal rosemary scent, no dripping from the roller ball.',
        textureExperience: 'Water-light consistency; absorbed cleanly without leaving residue on pillow.',
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      },
      {
        id: 'demo-entry-2',
        date: addDaysToDateStr(todayStr, -6),
        routineFollowed: 'Partially',
        observation:
          'Missed one planned evening due to travel, resumed after Sunday wash.',
        productExperience: 'Roll-on tip feels cooling and easy to portion.',
        textureExperience: 'Light and non-sticky even on humid evenings.',
        createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
      },
    ],
  };
}
