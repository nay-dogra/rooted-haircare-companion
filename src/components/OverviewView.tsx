import React from 'react';
import { ArrowRight, BookOpen, Check, CheckSquare, Wallet } from 'lucide-react';
import type { JournalEntry, NavSection, RoutineData, UserProfile } from '../types/rooted';
import {
  calculateBudgetMetrics,
  calculateReplenishmentMetrics,
  createEmptyWeekLog,
  formatDisplayDate,
  formatINR,
  getCurrentWeekDays,
  getMondayDateStr,
  getTodayDayKey,
} from '../utils/calculations';
import { BotanicalSprigAccent, ProgressRing, ResilientImage } from './BrandMark';

interface OverviewViewProps {
  profile: UserProfile;
  routine: RoutineData;
  journal: JournalEntry[];
  onLogTodayRoutine: () => void;
  onNavigate: (section: NavSection, openJournalComposer?: boolean) => void;
}

export function OverviewView({
  profile,
  routine,
  journal,
  onLogTodayRoutine,
  onNavigate,
}: OverviewViewProps) {
  const mondayStr = getMondayDateStr();
  const weekDays = getCurrentWeekDays();
  const todayKey = getTodayDayKey();
  const weekLog = routine.weeklyLogs[mondayStr] ?? createEmptyWeekLog();

  const completedThisWeek = weekDays.filter((d) => weekLog[d.key]?.completed).length;
  const targetFreq = Math.max(1, profile.preferredWeeklyFrequency || 1);
  const routinePct = Math.min(100, Math.round((completedThisWeek / targetFreq) * 100));
  const isTodayLogged = Boolean(weekLog[todayKey]?.completed);

  const budgetMetrics = calculateBudgetMetrics(profile);
  const replenishmentMetrics = calculateReplenishmentMetrics(profile);

  const bottleDuration = Math.max(1, profile.estimatedDurationDays || 1);
  const bottleElapsedPct = Math.min(
    100,
    Math.max(0, Math.round((replenishmentMetrics.daysSincePurchase / bottleDuration) * 100))
  );

  const sortedJournal = [...journal].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
  const latestJournal = sortedJournal[0] ?? null;

  const greetingText = profile.name
    ? `Welcome back, ${profile.name}!`
    : 'Welcome back!';

  return (
    <div className="space-y-9">
      {/* Editorial Greeting Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7A6A58] tabular-nums">
            Overview · {formatDisplayDate(weekDays[0].dateStr)} – {formatDisplayDate(weekDays[6].dateStr)}
          </p>
          <h1 className="font-serif text-3xl sm:text-[40px] font-medium tracking-[-0.02em] text-[#344E41] mt-1.5 leading-tight">
            {greetingText}
          </h1>
        </div>

        <p className="text-sm text-[#7A6A58] max-w-xs sm:text-right">
          Your routine. Your budget. Your progress.
        </p>
      </header>

      {/* Featured Wellness Plan Card */}
      <section className="wellness-card rounded-3xl overflow-hidden relative">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-7 relative">
            <BotanicalSprigAccent className="hidden sm:block w-28 h-28 absolute top-2 right-2 pointer-events-none opacity-55" />

            <div className="relative z-10 max-w-lg">
              <p className="text-xs font-medium text-[#7A6A58]">Daily Continuity</p>
              <h2 className="font-serif text-2xl sm:text-[32px] font-medium tracking-[-0.015em] text-[#344E41] mt-2 leading-[1.18] [text-wrap:balance]">
                Consistency starts with a plan.
              </h2>
              <p className="text-sm text-[#7A6A58] leading-relaxed mt-3">
                Small, steady habits keep your hair-care spending predictable and your weekly
                check-ins effortless—without pressure.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLogTodayRoutine}
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-2xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isTodayLogged
                    ? 'bg-[#A3B18A]/25 text-[#344E41] border border-[#A3B18A]'
                    : 'bg-[#344E41] text-white hover:bg-[#2a4035] shadow-xs'
                }`}
              >
                {isTodayLogged ? (
                  <>
                    <Check className="w-4 h-4" />
                    Today&apos;s routine logged
                  </>
                ) : (
                  <>
                    <CheckSquare className="w-4 h-4" />
                    Log today&apos;s routine
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('journal', true)}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#344E41] bg-[#F7F5EF] border border-[#E9E3D5] rounded-2xl hover:bg-[#E9E3D5]/65 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#7A6A58]" />
                Add a journal entry
              </button>

              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#344E41] bg-[#F7F5EF] border border-[#E9E3D5] rounded-2xl hover:bg-[#E9E3D5]/65 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wallet className="w-4 h-4 text-[#7A6A58]" />
                Update my budget
              </button>
            </div>
          </div>

          <div className="md:col-span-5 min-h-[210px] bg-[#E9E3D5]/35 border-t md:border-t-0 md:border-l border-[#E9E3D5]">
            <ResilientImage
              src="/src/assets/images/botanical_ritual_banner_1796179951736.jpg"
              alt="Fresh rosemary stems, wooden wide-tooth comb, and ceramic dish on warm linen"
              className="w-full h-full object-cover"
              fallbackTitle="ROOTED Rituals"
            />
          </div>
        </div>
      </section>

      {/* Compact Wellness Snapshot Grid (Progress Rings + Continuity Cards) */}
      <section aria-label="Continuity snapshot" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Active Product */}
        <div className="wellness-card wellness-card-hover rounded-3xl p-6 flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#E9E3D5] bg-[#F7F5EF] shrink-0">
            <ResilientImage
              src="/src/assets/images/hero_botanical_serum_1796179952216.jpg"
              alt={profile.productName}
              className="w-full h-full object-cover"
              fallbackTitle={profile.productName}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#7A6A58]">Product currently tracked</p>
            <h3 className="font-serif text-lg font-medium text-[#344E41] mt-1 leading-snug line-clamp-2">
              {profile.productName}
            </h3>
            <p className="text-xs text-[#7A6A58] mt-2 tabular-nums">
              {formatINR(profile.productPrice)}
              {profile.productSize ? ` · ${profile.productSize}` : ''} · Day {replenishmentMetrics.daysSincePurchase + 1} of bottle
            </p>
          </div>
        </div>

        {/* Card 2: Weekly Routine Ring */}
        <div className="wellness-card wellness-card-hover rounded-3xl p-6 flex items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#7A6A58]">This week&apos;s routine completion</p>
            <p className="font-serif text-2xl sm:text-[26px] font-medium text-[#344E41] mt-1 tabular-nums">
              {completedThisWeek} of {targetFreq}{' '}
              <span className="text-sm font-sans font-normal text-[#7A6A58]">
                {targetFreq === 1 ? 'session' : 'sessions'}
              </span>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#344E41] hover:underline mt-2.5 cursor-pointer"
            >
              Open weekly tracker <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <ProgressRing
            percentage={routinePct}
            size={76}
            strokeWidth={6}
            trackColor="#E9E3D5"
            progressColor="#344E41"
            label={`${routinePct}%`}
          />
        </div>

        {/* Card 3: Savings Progress Ring */}
        <div className="wellness-card wellness-card-hover rounded-3xl p-6 flex items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[#7A6A58]">Current savings progress</p>
            <p className="font-serif text-2xl sm:text-[26px] font-medium text-[#344E41] mt-1 tabular-nums">
              {formatINR(budgetMetrics.amountSaved)}
              <span className="text-sm font-sans font-normal text-[#7A6A58] ml-1.5">
                of {formatINR(budgetMetrics.productPrice)}
              </span>
            </p>
            <p className="text-xs text-[#7A6A58] mt-2 tabular-nums">
              {formatINR(budgetMetrics.amountRemaining)} remaining ·{' '}
              <button
                type="button"
                onClick={() => onNavigate('budget')}
                className="font-medium text-[#344E41] hover:underline cursor-pointer"
              >
                Manage budget
              </button>
            </p>
          </div>

          <ProgressRing
            percentage={budgetMetrics.clampedProgressPct}
            size={76}
            strokeWidth={6}
            trackColor="#E9E3D5"
            progressColor="#A3B18A"
            label={`${Math.round(budgetMetrics.savingsProgressPct)}%`}
          />
        </div>

        {/* Card 4: Estimated Replenishment */}
        <div className="wellness-card wellness-card-hover rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#7A6A58]">Estimated next replenishment</p>
              <p className="font-serif text-2xl sm:text-[26px] font-medium text-[#344E41] mt-1 tabular-nums">
                {formatDisplayDate(replenishmentMetrics.estimatedRunOutDate)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('replenishment')}
              className="text-xs font-medium text-[#344E41] hover:underline whitespace-nowrap cursor-pointer"
            >
              Adjust plan
            </button>
          </div>

          <div className="space-y-2">
            <div className="w-full h-2 bg-[#F7F5EF] rounded-full overflow-hidden border border-[#E9E3D5]">
              <div
                className="h-full bg-[#A3B18A] rounded-full transition-all duration-300"
                style={{ width: `${bottleElapsedPct}%` }}
              />
            </div>
            <p className="text-xs text-[#7A6A58] tabular-nums">
              {replenishmentMetrics.daysRemainingUntilRunOut >= 0
                ? `${replenishmentMetrics.daysRemainingUntilRunOut} days remaining in current ${bottleDuration}-day estimate`
                : `${Math.abs(replenishmentMetrics.daysRemainingUntilRunOut)} days past initial ${bottleDuration}-day estimate`}
            </p>
          </div>
        </div>
      </section>

      {/* Weekly Activity Summary & Personal Reflection */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 wellness-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E9E3D5]">
              <div>
                <h3 className="font-serif text-xl font-medium text-[#344E41]">
                  Weekly activity summary
                </h3>
                <p className="text-xs text-[#7A6A58] mt-1 tabular-nums">
                  Self-defined target: {targetFreq} {targetFreq === 1 ? 'session' : 'sessions'} per week
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="text-xs font-medium text-[#344E41] hover:underline whitespace-nowrap cursor-pointer"
              >
                Edit check-ins
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3 mt-6">
              {weekDays.map((day) => {
                const entry = weekLog[day.key];
                const isDone = Boolean(entry?.completed);
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => onNavigate('routine')}
                    className={`flex flex-col items-center justify-center py-3.5 px-1 rounded-2xl border transition-all duration-150 cursor-pointer ${
                      isDone
                        ? 'bg-[#A3B18A]/22 border-[#A3B18A] text-[#344E41]'
                        : day.isToday
                        ? 'bg-[#F7F5EF] border-[#344E41]/45 text-[#344E41]'
                        : 'bg-[#FBF9F5] border-[#E9E3D5] text-[#7A6A58] hover:border-[#A3B18A]'
                    }`}
                  >
                    <span className="text-[11px] font-medium">{day.shortLabel}</span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center mt-2.5 text-xs transition-colors ${
                        isDone
                          ? 'bg-[#344E41] text-white'
                          : day.isToday
                          ? 'border-2 border-[#344E41] bg-white text-[#344E41] font-medium'
                          : 'border border-[#E9E3D5] bg-white text-[#7A6A58]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <span className="tabular-nums">{day.shortDate.split(' ')[0]}</span>
                      )}
                    </div>
                    <span className="text-[10px] mt-2 text-[#7A6A58]">
                      {day.isToday ? 'Today' : isDone ? 'Logged' : 'Open'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {routine.weeklyNotes[mondayStr] && (
            <p className="text-xs text-[#7A6A58] mt-6 pt-4 border-t border-[#E9E3D5]">
              Weekly intention: <span className="text-[#344E41]">{routine.weeklyNotes[mondayStr]}</span>
            </p>
          )}
        </div>

        <div className="lg:col-span-5 wellness-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden">
          <BotanicalSprigAccent className="w-24 h-24 absolute -bottom-3 -right-3 pointer-events-none opacity-35" />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E9E3D5]">
              <h3 className="font-serif text-xl font-medium text-[#344E41]">
                Recent journal note
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="text-xs font-medium text-[#344E41] hover:underline whitespace-nowrap cursor-pointer"
              >
                All entries ({journal.length})
              </button>
            </div>

            {latestJournal ? (
              <div className="mt-5 space-y-3.5">
                <p className="text-xs text-[#7A6A58] tabular-nums">
                  {formatDisplayDate(latestJournal.date)} · Routine followed: {latestJournal.routineFollowed}
                </p>

                {latestJournal.photoDataUrl && (
                  <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#E9E3D5] bg-[#F7F5EF]">
                    <img
                      src={latestJournal.photoDataUrl}
                      alt={`Snapshot from ${formatDisplayDate(latestJournal.date)}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <p className="text-sm text-[#344E41] leading-relaxed">
                  {latestJournal.observation || latestJournal.productExperience || 'Observation recorded.'}
                </p>
                {latestJournal.textureExperience && (
                  <p className="text-xs text-[#7A6A58] leading-relaxed">
                    Texture &amp; feel: {latestJournal.textureExperience}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-8 text-center py-4">
                <p className="text-sm text-[#7A6A58]">
                  No personal observations logged yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('journal', true)}
                  className="mt-4 px-5 py-2.5 text-xs font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors cursor-pointer"
                >
                  Write your first entry
                </button>
              </div>
            )}
          </div>

          <p className="relative z-10 text-[11px] text-[#7A6A58] mt-6 pt-4 border-t border-[#E9E3D5]">
            Personal observations only — not a medical assessment.
          </p>
        </div>
      </section>
    </div>
  );
}
