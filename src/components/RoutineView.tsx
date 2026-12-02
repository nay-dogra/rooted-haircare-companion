import React, { useState } from 'react';
import { Check, Undo2 } from 'lucide-react';
import type { DayKey, RoutineData, UserProfile } from '../types/rooted';
import {
  createEmptyWeekLog,
  formatDisplayDate,
  getCurrentWeekDays,
  getMondayDateStr,
} from '../utils/calculations';
import { BotanicalSprigAccent, ProgressRing } from './BrandMark';

interface RoutineViewProps {
  profile: UserProfile;
  routine: RoutineData;
  onToggleDay: (mondayStr: string, dayKey: DayKey, completed: boolean) => void;
  onUpdateDayNote: (mondayStr: string, dayKey: DayKey, note: string) => void;
  onUpdateWeeklyNote: (mondayStr: string, note: string) => void;
  onUpdateFrequency: (frequency: number) => void;
}

export function RoutineView({
  profile,
  routine,
  onToggleDay,
  onUpdateDayNote,
  onUpdateWeeklyNote,
  onUpdateFrequency,
}: RoutineViewProps) {
  const mondayStr = getMondayDateStr();
  const weekDays = getCurrentWeekDays();
  const weekLog = routine.weeklyLogs[mondayStr] ?? createEmptyWeekLog();
  const weeklyNote = routine.weeklyNotes[mondayStr] ?? '';

  const [editingNoteDay, setEditingNoteDay] = useState<DayKey | null>(null);
  const [draftDayNote, setDraftDayNote] = useState('');

  const completedCount = weekDays.filter((d) => weekLog[d.key]?.completed).length;
  const preferredFreq = Math.max(1, profile.preferredWeeklyFrequency || 1);
  const completionPct = Math.min(100, Math.round((completedCount / preferredFreq) * 100));

  const startEditingDayNote = (dayKey: DayKey) => {
    setEditingNoteDay(dayKey);
    setDraftDayNote(weekLog[dayKey]?.note ?? '');
  };

  const saveDayNote = (dayKey: DayKey) => {
    onUpdateDayNote(mondayStr, dayKey, draftDayNote.trim());
    setEditingNoteDay(null);
  };

  return (
    <div className="space-y-9">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7A6A58] tabular-nums">
            My Routine · Week of {formatDisplayDate(weekDays[0].dateStr)}
          </p>
          <h1 className="font-serif text-3xl sm:text-[40px] font-medium tracking-[-0.02em] text-[#344E41] mt-1.5 leading-tight">
            Weekly Routine Tracker
          </h1>
          <p className="text-sm text-[#7A6A58] mt-2 max-w-xl leading-relaxed">
            Define your own pace for <span className="text-[#344E41] font-medium">{profile.productName}</span>.
            Always follow the usage directions printed on your product label.
          </p>
        </div>
      </header>

      {/* Weekly Progress & Self-Defined Frequency */}
      <section className="wellness-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <BotanicalSprigAccent className="hidden sm:block w-24 h-24 absolute -top-2 right-2 pointer-events-none opacity-45" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center relative z-10">
          <div className="md:col-span-7 flex flex-col sm:flex-row sm:items-center gap-6">
            <ProgressRing
              percentage={completionPct}
              size={88}
              strokeWidth={7}
              trackColor="#E9E3D5"
              progressColor="#344E41"
              label={`${completionPct}%`}
            />

            <div className="flex-1 space-y-3">
              <div>
                <p className="text-xs text-[#7A6A58]">This week&apos;s completion</p>
                <p className="font-serif text-2xl sm:text-[28px] font-medium text-[#344E41] mt-1 tabular-nums">
                  {completedCount} of {preferredFreq} planned {preferredFreq === 1 ? 'session' : 'sessions'}
                </p>
              </div>

              <div className="w-full h-2.5 bg-[#F7F5EF] border border-[#E9E3D5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#344E41] rounded-full transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>

              <p className="text-xs text-[#7A6A58] leading-relaxed">
                {completedCount === 0
                  ? 'No sessions logged yet this week. Mark any day below when you apply your routine.'
                  : completedCount >= preferredFreq
                  ? 'You have met your self-defined weekly routine target.'
                  : `${preferredFreq - completedCount} more ${preferredFreq - completedCount === 1 ? 'session' : 'sessions'} to reach your weekly goal.`}
              </p>
            </div>
          </div>

          <div className="md:col-span-5 md:pl-7 md:border-l border-[#E9E3D5] space-y-4">
            <div>
              <label
                htmlFor="routine-frequency"
                className="block text-xs font-medium text-[#344E41] mb-1.5"
              >
                Preferred weekly frequency
              </label>
              <select
                id="routine-frequency"
                value={preferredFreq}
                onChange={(e) => onUpdateFrequency(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'time' : 'times'} per week
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="routine-weekly-note"
                className="block text-xs font-medium text-[#344E41] mb-1.5"
              >
                Weekly intention or note
              </label>
              <input
                id="routine-weekly-note"
                type="text"
                value={weeklyNote}
                onChange={(e) => onUpdateWeeklyNote(mondayStr, e.target.value)}
                placeholder="e.g. Apply lightly after evening hair wash"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Monday to Sunday Interactive List */}
      <section className="wellness-card rounded-3xl overflow-hidden">
        <div className="px-6 sm:px-8 py-5 border-b border-[#E9E3D5] flex items-center justify-between gap-4 bg-[#FBF9F5]">
          <h2 className="font-serif text-xl font-medium text-[#344E41]">
            Monday to Sunday Check-Ins
          </h2>
          <span className="text-xs text-[#7A6A58] tabular-nums">
            {completedCount} of 7 days marked
          </span>
        </div>

        <div className="divide-y divide-[#E9E3D5]">
          {weekDays.map((day) => {
            const entry = weekLog[day.key] ?? { completed: false, note: '', updatedAt: '' };
            const isEditingNote = editingNoteDay === day.key;

            return (
              <div
                key={day.key}
                className={`px-6 sm:px-8 py-5 transition-colors ${
                  entry.completed ? 'bg-[#A3B18A]/12' : 'bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleDay(mondayStr, day.key, !entry.completed)}
                      aria-label={
                        entry.completed
                          ? `Undo routine for ${day.fullLabel}`
                          : `Mark routine completed for ${day.fullLabel}`
                      }
                      className={`mt-0.5 w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        entry.completed
                          ? 'bg-[#344E41] border-[#344E41] text-white shadow-xs'
                          : 'bg-[#F7F5EF] border-[#7A6A58]/35 hover:border-[#344E41]'
                      }`}
                    >
                      {entry.completed && <Check className="w-4 h-4" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#344E41]">
                          {day.fullLabel}
                        </span>
                        <span className="text-xs text-[#7A6A58] tabular-nums">
                          · {day.shortDate}
                        </span>
                        {day.isToday && (
                          <span className="text-xs font-medium text-[#344E41]">
                            · Today
                          </span>
                        )}
                      </div>

                      {!isEditingNote && (
                        <p className="text-xs text-[#7A6A58] mt-1 leading-relaxed">
                          {entry.note ? entry.note : 'No note added for this day.'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:shrink-0 pl-11 sm:pl-0">
                    <button
                      type="button"
                      onClick={() =>
                        isEditingNote ? setEditingNoteDay(null) : startEditingDayNote(day.key)
                      }
                      className="px-3.5 py-2 text-xs font-medium text-[#7A6A58] hover:text-[#344E41] border border-[#E9E3D5] bg-white rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isEditingNote ? 'Cancel' : entry.note ? 'Edit note' : 'Add note'}
                    </button>

                    {entry.completed ? (
                      <button
                        type="button"
                        onClick={() => onToggleDay(mondayStr, day.key, false)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#344E41] bg-white border border-[#E9E3D5] rounded-xl hover:bg-[#F7F5EF] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        Undo
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleDay(mondayStr, day.key, true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Mark completed
                      </button>
                    )}
                  </div>
                </div>

                {isEditingNote && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveDayNote(day.key);
                    }}
                    className="mt-3.5 pl-11 flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="text"
                      value={draftDayNote}
                      onChange={(e) => setDraftDayNote(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setEditingNoteDay(null);
                        }
                      }}
                      placeholder="Short note (e.g. Applied before sleep)"
                      maxLength={140}
                      autoFocus
                      className="flex-1 px-3.5 py-2.5 text-xs bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 text-xs font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Save note
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
