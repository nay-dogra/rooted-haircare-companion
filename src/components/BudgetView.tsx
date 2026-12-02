import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import type { UserProfile } from '../types/rooted';
import {
  calculateBudgetMetrics,
  formatDisplayDate,
  formatINR,
} from '../utils/calculations';
import { BotanicalSprigAccent, ProgressRing } from './BrandMark';

interface BudgetViewProps {
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onRecordSavings: (amount: number) => void;
}

export function BudgetView({
  profile,
  onUpdateProfile,
  onRecordSavings,
}: BudgetViewProps) {
  const [priceDraft, setPriceDraft] = useState(String(profile.productPrice));
  const [budgetDraft, setBudgetDraft] = useState(String(profile.monthlyBudget));
  const [savedDraft, setSavedDraft] = useState(String(profile.amountSaved));
  const [desiredDateDraft, setDesiredDateDraft] = useState(profile.desiredNextPurchaseDate);

  const [savingsInput, setSavingsInput] = useState('');
  const [savingsError, setSavingsError] = useState<string | null>(null);
  const [budgetErrors, setBudgetErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setPriceDraft(String(profile.productPrice));
  }, [profile.productPrice]);

  useEffect(() => {
    setBudgetDraft(String(profile.monthlyBudget));
  }, [profile.monthlyBudget]);

  useEffect(() => {
    setSavedDraft(String(profile.amountSaved));
  }, [profile.amountSaved]);

  useEffect(() => {
    setDesiredDateDraft(profile.desiredNextPurchaseDate);
  }, [profile.desiredNextPurchaseDate]);

  const metrics = calculateBudgetMetrics(profile);

  const handleNumericField = (
    field: 'productPrice' | 'monthlyBudget' | 'amountSaved',
    rawValue: string
  ) => {
    if (field === 'productPrice') setPriceDraft(rawValue);
    if (field === 'monthlyBudget') setBudgetDraft(rawValue);
    if (field === 'amountSaved') setSavedDraft(rawValue);

    const parsed = Number(rawValue);
    if (rawValue.trim() === '' || !Number.isFinite(parsed) || parsed < 0) {
      setBudgetErrors((prev) => ({
        ...prev,
        [field]: 'Enter a non-negative INR value.',
      }));
      return;
    }
    if (field === 'productPrice' && parsed <= 0) {
      setBudgetErrors((prev) => ({
        ...prev,
        [field]: 'Product price should be greater than ₹0.',
      }));
      return;
    }
    setBudgetErrors((prev) => {
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
    onUpdateProfile({ [field]: Math.round(parsed * 100) / 100, isDemoMode: false });
  };

  const handleRecordSavingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(savingsInput);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setSavingsError('Please enter a positive INR amount greater than ₹0.');
      return;
    }
    setSavingsError(null);
    onRecordSavings(Math.round(parsed * 100) / 100);
    setSavingsInput('');
  };

  return (
    <div className="space-y-9">
      <header>
        <p className="text-xs font-medium text-[#7A6A58]">My Budget · INR Planning</p>
        <h1 className="font-serif text-3xl sm:text-[40px] font-medium tracking-[-0.02em] text-[#344E41] mt-1.5 leading-tight">
          Hair-Care Savings &amp; Budget
        </h1>
        <p className="text-sm text-[#7A6A58] mt-2 max-w-xl leading-relaxed">
          Set aside small amounts at your own pace so future purchases stay comfortable within
          your monthly plan. Purchase only when and if you choose to replenish.
        </p>
      </header>

      {/* Progress Overview Card */}
      <section className="wellness-card rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        <BotanicalSprigAccent className="hidden sm:block w-24 h-24 absolute -top-2 right-2 pointer-events-none opacity-45" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <ProgressRing
              percentage={metrics.clampedProgressPct}
              size={84}
              strokeWidth={7}
              trackColor="#E9E3D5"
              progressColor="#344E41"
              label={`${Math.round(metrics.savingsProgressPct)}%`}
            />
            <div>
              <p className="text-xs text-[#7A6A58]">Savings goal status</p>
              <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-[#344E41] mt-1 leading-snug">
                {metrics.progressMessage}
              </h2>
            </div>
          </div>
        </div>

        <div className="w-full h-3 bg-[#F7F5EF] border border-[#E9E3D5] rounded-full overflow-hidden relative z-10">
          <div
            className="h-full bg-[#A3B18A] rounded-full transition-all duration-300"
            style={{ width: `${metrics.clampedProgressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-4 border-t border-[#E9E3D5] relative z-10">
          <div>
            <p className="text-xs text-[#7A6A58]">Product cost</p>
            <p className="font-serif text-xl font-medium text-[#344E41] mt-1 tabular-nums">
              {formatINR(metrics.productPrice)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#7A6A58]">Amount saved</p>
            <p className="font-serif text-xl font-medium text-[#344E41] mt-1 tabular-nums">
              {formatINR(metrics.amountSaved)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#7A6A58]">Remaining to goal</p>
            <p className="font-serif text-xl font-medium text-[#344E41] mt-1 tabular-nums">
              {formatINR(metrics.amountRemaining)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#7A6A58]">Target purchase date</p>
            <p className="font-serif text-xl font-medium text-[#344E41] mt-1 tabular-nums">
              {formatDisplayDate(profile.desiredNextPurchaseDate)}
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Inputs + Quick Add vs Calculated Targets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 wellness-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-[#E9E3D5]">
            <h3 className="font-serif text-xl font-medium text-[#344E41]">
              Budget inputs
            </h3>
            <p className="text-xs text-[#7A6A58] mt-1">
              Changes immediately update your monthly and weekly savings targets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="budget-price" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Product price (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">₹</span>
                <input
                  id="budget-price"
                  type="number"
                  min="1"
                  step="1"
                  value={priceDraft}
                  onChange={(e) => handleNumericField('productPrice', e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
              {budgetErrors.productPrice && (
                <p className="text-xs text-[#9E3B33] mt-1">{budgetErrors.productPrice}</p>
              )}
            </div>

            <div>
              <label htmlFor="budget-monthly" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Monthly hair-care budget (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">₹</span>
                <input
                  id="budget-monthly"
                  type="number"
                  min="0"
                  step="1"
                  value={budgetDraft}
                  onChange={(e) => handleNumericField('monthlyBudget', e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
              {budgetErrors.monthlyBudget && (
                <p className="text-xs text-[#9E3B33] mt-1">{budgetErrors.monthlyBudget}</p>
              )}
            </div>

            <div>
              <label htmlFor="budget-saved" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Amount already saved (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">₹</span>
                <input
                  id="budget-saved"
                  type="number"
                  min="0"
                  step="1"
                  value={savedDraft}
                  onChange={(e) => handleNumericField('amountSaved', e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
              {budgetErrors.amountSaved && (
                <p className="text-xs text-[#9E3B33] mt-1">{budgetErrors.amountSaved}</p>
              )}
            </div>

            <div>
              <label htmlFor="budget-target-date" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Desired purchase date
              </label>
              <input
                id="budget-target-date"
                type="date"
                value={desiredDateDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setDesiredDateDraft(val);
                  if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                    setBudgetErrors((prev) => ({
                      ...prev,
                      desiredNextPurchaseDate: 'Please select a valid target purchase date.',
                    }));
                    return;
                  }
                  setBudgetErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.desiredNextPurchaseDate;
                    return copy;
                  });
                  onUpdateProfile({ desiredNextPurchaseDate: val, isDemoMode: false });
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              />
              {budgetErrors.desiredNextPurchaseDate && (
                <p className="text-xs text-[#9E3B33] mt-1">{budgetErrors.desiredNextPurchaseDate}</p>
              )}
            </div>
          </div>

          {/* Record Amount Saved Form */}
          <form onSubmit={handleRecordSavingsSubmit} noValidate className="pt-5 border-t border-[#E9E3D5]">
            <label htmlFor="record-savings-input" className="block text-sm font-medium text-[#344E41]">
              Record an amount saved today
            </label>
            <p className="text-xs text-[#7A6A58] mt-0.5 mb-3">
              Add a deposit toward your next bottle to keep your progress current.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">₹</span>
                <input
                  id="record-savings-input"
                  type="number"
                  min="1"
                  step="any"
                  value={savingsInput}
                  onChange={(e) => {
                    setSavingsInput(e.target.value);
                    if (savingsError) setSavingsError(null);
                  }}
                  placeholder="e.g. 100"
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Record Savings
              </button>
            </div>
            {savingsError && (
              <p className="text-xs text-[#9E3B33] mt-2">{savingsError}</p>
            )}
          </form>
        </div>

        {/* Calculated Targets Breakdown */}
        <div className="lg:col-span-5 wellness-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="pb-4 border-b border-[#E9E3D5]">
              <h3 className="font-serif text-xl font-medium text-[#344E41]">
                Calculated savings breakdown
              </h3>
              <p className="text-xs text-[#7A6A58] mt-1 tabular-nums">
                Based on {metrics.daysUntilPurchase} days ({metrics.weeksRemaining.toFixed(1)} weeks ·{' '}
                {metrics.monthsRemaining.toFixed(1)} months) until target date
              </p>
            </div>

            <dl className="divide-y divide-[#E9E3D5] mt-2">
              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="text-sm text-[#7A6A58]">Monthly savings target</dt>
                <dd className="font-serif text-xl font-medium text-[#344E41] tabular-nums">
                  {formatINR(metrics.monthlySavingsTarget)}
                </dd>
              </div>

              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="text-sm text-[#7A6A58]">Weekly savings target</dt>
                <dd className="font-serif text-xl font-medium text-[#344E41] tabular-nums">
                  {formatINR(metrics.weeklySavingsTarget)}
                </dd>
              </div>

              <div className="py-4 flex items-baseline justify-between gap-4">
                <div>
                  <dt className="text-sm text-[#7A6A58]">Remaining monthly budget</dt>
                  <p className="text-[11px] text-[#7A6A58] mt-0.5">
                    Monthly budget minus monthly target
                  </p>
                </div>
                <dd
                  className={`font-serif text-xl font-medium tabular-nums ${
                    metrics.remainingMonthlyBudget < 0 ? 'text-[#9E3B33]' : 'text-[#344E41]'
                  }`}
                >
                  {formatINR(metrics.remainingMonthlyBudget)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7F5EF] border border-[#E9E3D5]">
            <p className="text-xs font-medium text-[#344E41]">
              {metrics.remainingMonthlyBudget < 0
                ? 'Budget note: Target exceeds monthly budget'
                : 'Budget alignment: Within monthly plan'}
            </p>
            <p className="text-xs text-[#7A6A58] mt-1 leading-relaxed">
              {metrics.remainingMonthlyBudget < 0
                ? `Your monthly savings target is ${formatINR(Math.abs(metrics.remainingMonthlyBudget))} above your ${formatINR(metrics.monthlyBudget)} monthly budget. Extending your target date or adjusting your monthly allocation can balance it.`
                : `After setting aside ${formatINR(metrics.monthlySavingsTarget)} for this product, you still have ${formatINR(metrics.remainingMonthlyBudget)} left in your monthly hair-care budget.`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
