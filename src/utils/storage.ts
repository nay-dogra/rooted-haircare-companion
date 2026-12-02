import { buildDemoState } from '../data/demoData';
import type { RootedAppState } from '../types/rooted';
import { createEmptyWeekLog, getMondayDateStr } from './calculations';

const STORAGE_KEY = 'rooted_hair_care_companion_v1';

export function loadAppState(): RootedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return buildDemoState(false);
    }
    const parsed = JSON.parse(raw) as Partial<RootedAppState>;
    const fallback = buildDemoState(false);

    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return fallback;
    }

    const rawProfile = parsed.profile;
    const sanitizedProfile = {
      ...fallback.profile,
      ...rawProfile,
      name: typeof rawProfile.name === 'string' ? rawProfile.name : fallback.profile.name,
      productName:
        typeof rawProfile.productName === 'string' && rawProfile.productName.trim()
          ? rawProfile.productName
          : fallback.profile.productName,
      productPrice:
        Number.isFinite(Number(rawProfile.productPrice)) && Number(rawProfile.productPrice) > 0
          ? Number(rawProfile.productPrice)
          : fallback.profile.productPrice,
      productSize:
        typeof rawProfile.productSize === 'string'
          ? rawProfile.productSize
          : fallback.profile.productSize,
      estimatedDurationDays:
        Number.isFinite(Number(rawProfile.estimatedDurationDays)) &&
        Number(rawProfile.estimatedDurationDays) >= 1
          ? Math.round(Number(rawProfile.estimatedDurationDays))
          : fallback.profile.estimatedDurationDays,
      preferredWeeklyFrequency:
        Number.isFinite(Number(rawProfile.preferredWeeklyFrequency)) &&
        Number(rawProfile.preferredWeeklyFrequency) >= 1 &&
        Number(rawProfile.preferredWeeklyFrequency) <= 7
          ? Math.round(Number(rawProfile.preferredWeeklyFrequency))
          : fallback.profile.preferredWeeklyFrequency,
      monthlyBudget:
        Number.isFinite(Number(rawProfile.monthlyBudget)) && Number(rawProfile.monthlyBudget) >= 0
          ? Number(rawProfile.monthlyBudget)
          : fallback.profile.monthlyBudget,
      amountSaved:
        Number.isFinite(Number(rawProfile.amountSaved)) && Number(rawProfile.amountSaved) >= 0
          ? Number(rawProfile.amountSaved)
          : fallback.profile.amountSaved,
    };

    const mondayStr = getMondayDateStr();
    const weeklyLogs = parsed.routine?.weeklyLogs ?? {};
    if (!weeklyLogs[mondayStr]) {
      weeklyLogs[mondayStr] = createEmptyWeekLog();
    }

    return {
      profile: sanitizedProfile,
      routine: {
        weeklyLogs,
        weeklyNotes: parsed.routine?.weeklyNotes ?? {},
      },
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
    };
  } catch {
    return buildDemoState(false);
  }
}

export function saveAppState(state: RootedAppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function compressImageFile(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
