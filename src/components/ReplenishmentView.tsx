import React, { useEffect, useState } from 'react';
import type { UserProfile } from '../types/rooted';
import {
  calculateReplenishmentMetrics,
  differenceInDays,
  formatDisplayDate,
  formatINR,
} from '../utils/calculations';
import { BotanicalSprigAccent } from './BrandMark';

interface ReplenishmentViewProps {
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
}

export function ReplenishmentView({
  profile,
  onUpdateProfile,
}: ReplenishmentViewProps) {
  const [purchaseDateDraft, setPurchaseDateDraft] = useState(profile.purchaseDate);
  const [desiredDateDraft, setDesiredDateDraft] = useState(profile.desiredNextPurchaseDate);
  const [durationDraft, setDurationDraft] = useState(String(profile.estimatedDurationDays));
  const [priceDraft, setPriceDraft] = useState(String(profile.productPrice));
  const [savedDraft, setSavedDraft] = useState(String(profile.amountSaved));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setPurchaseDateDraft(profile.purchaseDate);
  }, [profile.purchaseDate]);

  useEffect(() => {
    setDesiredDateDraft(profile.desiredNextPurchaseDate);
  }, [profile.desiredNextPurchaseDate]);

  useEffect(() => {
    setDurationDraft(String(profile.estimatedDurationDays));
  }, [profile.estimatedDurationDays]);

  useEffect(() => {
    setPriceDraft(String(profile.productPrice));
  }, [profile.productPrice]);

  useEffect(() => {
    setSavedDraft(String(profile.amountSaved));
  }, [profile.amountSaved]);

  const metrics = calculateReplenishmentMetrics(profile);
  const gapBetweenRunOutAndPurchase = differenceInDays(
    profile.desiredNextPurchaseDate,
    metrics.estimatedRunOutDate
  );

  const bottleDuration = Math.max(1, profile.estimatedDurationDays || 1);
  const elapsedPct = Math.min(
    100,
    Math.max(0, Math.round((metrics.daysSincePurchase / bottleDuration) * 100))
  );

  const handleNumberChange = (
    field: 'estimatedDurationDays' | 'productPrice' | 'amountSaved',
    rawValue: string
  ) => {
    if (field === 'estimatedDurationDays') setDurationDraft(rawValue);
    if (field === 'productPrice') setPriceDraft(rawValue);
    if (field === 'amountSaved') setSavedDraft(rawValue);

    const parsed = Number(rawValue);
    if (rawValue.trim() === '' || !Number.isFinite(parsed)) {
      setErrors((prev) => ({ ...prev, [field]: 'Enter a valid number.' }));
      return;
    }
    if (field === 'estimatedDurationDays' && (parsed < 1 || parsed > 730)) {
      setErrors((prev) => ({ ...prev, [field]: 'Duration must be between 1 and 730 days.' }));
      return;
    }
    if (field === 'productPrice' && parsed <= 0) {
      setErrors((prev) => ({ ...prev, [field]: 'Product price must be greater than ₹0.' }));
      return;
    }
    if (field === 'amountSaved' && parsed < 0) {
      setErrors((prev) => ({ ...prev, [field]: 'Current savings cannot be negative.' }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });

    onUpdateProfile({
      [field]: field === 'estimatedDurationDays' ? Math.round(parsed) : Math.round(parsed * 100) / 100,
      isDemoMode: false,
    });
  };

  return (
    <div className="space-y-9">
      <header>
        <p className="text-xs font-medium text-[#7A6A58]">Replenishment Planner</p>
        <h1 className="font-serif text-3xl sm:text-[40px] font-medium tracking-[-0.02em] text-[#344E41] mt-1.5 leading-tight">
          Plan Your Next Bottle
        </h1>
        <p className="text-sm text-[#7A6A58] mt-2 max-w-xl leading-relaxed">
          Estimate when <span className="text-[#344E41] font-medium">{profile.productName}</span> may
          run out based on your purchase date and expected duration, and see how much to set aside
          each week.
        </p>
      </header>

      {/* Calculated Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="wellness-card wellness-card-hover rounded-3xl p-6">
          <p className="text-xs text-[#7A6A58]">Estimated run-out date</p>
          <p className="font-serif text-2xl font-medium text-[#344E41] mt-2 tabular-nums">
            {formatDisplayDate(metrics.estimatedRunOutDate)}
          </p>
          <p className="text-xs text-[#7A6A58] mt-2.5 tabular-nums">
            Purchase date + {profile.estimatedDurationDays} days
          </p>
        </div>

        <div className="wellness-card wellness-card-hover rounded-3xl p-6">
          <p className="text-xs text-[#7A6A58]">Days until estimated run-out</p>
          <p className="font-serif text-2xl font-medium text-[#344E41] mt-2 tabular-nums">
            {metrics.daysRemainingUntilRunOut >= 0
              ? `${metrics.daysRemainingUntilRunOut} days`
              : `${Math.abs(metrics.daysRemainingUntilRunOut)} days past`}
          </p>
          <div className="w-full h-1.5 bg-[#F7F5EF] rounded-full overflow-hidden border border-[#E9E3D5] mt-3">
            <div
              className="h-full bg-[#A3B18A] rounded-full transition-all duration-300"
              style={{ width: `${elapsedPct}%` }}
            />
          </div>
        </div>

        <div className="wellness-card wellness-card-hover rounded-3xl p-6">
          <p className="text-xs text-[#7A6A58]">Savings needed</p>
          <p className="font-serif text-2xl font-medium text-[#344E41] mt-2 tabular-nums">
            {formatINR(metrics.savingsNeeded)}
          </p>
          <p className="text-xs text-[#7A6A58] mt-2.5 tabular-nums">
            {formatINR(profile.productPrice)} price − {formatINR(profile.amountSaved)} saved
          </p>
        </div>

        <div className="wellness-card wellness-card-hover rounded-3xl p-6">
          <p className="text-xs text-[#7A6A58]">Suggested weekly savings</p>
          <p className="font-serif text-2xl font-medium text-[#344E41] mt-2 tabular-nums">
            {formatINR(metrics.suggestedWeeklySavings)}
            <span className="text-xs font-sans font-normal text-[#7A6A58]"> / week</span>
          </p>
          <p className="text-xs text-[#7A6A58] mt-2.5 tabular-nums">
            Until {formatDisplayDate(profile.desiredNextPurchaseDate)}
          </p>
        </div>
      </section>

      {/* Editable Inputs & Timeline Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 wellness-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-[#E9E3D5]">
            <h2 className="font-serif text-xl font-medium text-[#344E41]">
              Replenishment inputs
            </h2>
            <p className="text-xs text-[#7A6A58] mt-1">
              Edit any field below to recalculate your run-out estimate and weekly savings pace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rep-purchase-date" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Purchase date
              </label>
              <input
                id="rep-purchase-date"
                type="date"
                value={purchaseDateDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setPurchaseDateDraft(val);
                  if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                    setErrors((prev) => ({ ...prev, purchaseDate: 'Select a valid purchase date.' }));
                    return;
                  }
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.purchaseDate;
                    return next;
                  });
                  onUpdateProfile({ purchaseDate: val, isDemoMode: false });
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              />
              {errors.purchaseDate && (
                <p className="text-xs text-[#9E3B33] mt-1">{errors.purchaseDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="rep-duration" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Estimated product duration (days)
              </label>
              <input
                id="rep-duration"
                type="number"
                min="1"
                max="730"
                value={durationDraft}
                onChange={(e) => handleNumberChange('estimatedDurationDays', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              />
              {errors.estimatedDurationDays && (
                <p className="text-xs text-[#9E3B33] mt-1">{errors.estimatedDurationDays}</p>
              )}
            </div>

            <div>
              <label htmlFor="rep-price" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Product price (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">₹</span>
                <input
                  id="rep-price"
                  type="number"
                  min="1"
                  step="1"
                  value={priceDraft}
                  onChange={(e) => handleNumberChange('productPrice', e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
              {errors.productPrice && (
                <p className="text-xs text-[#9E3B33] mt-1">{errors.productPrice}</p>
              )}
            </div>

            <div>
              <label htmlFor="rep-saved" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Current savings (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">₹</span>
                <input
                  id="rep-saved"
                  type="number"
                  min="0"
                  step="1"
                  value={savedDraft}
                  onChange={(e) => handleNumberChange('amountSaved', e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
              {errors.amountSaved && (
                <p className="text-xs text-[#9E3B33] mt-1">{errors.amountSaved}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="rep-next-date" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Desired purchase date
              </label>
              <input
                id="rep-next-date"
                type="date"
                value={desiredDateDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setDesiredDateDraft(val);
                  if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
                    setErrors((prev) => ({
                      ...prev,
                      desiredNextPurchaseDate: 'Select a valid desired purchase date.',
                    }));
                    return;
                  }
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.desiredNextPurchaseDate;
                    return next;
                  });
                  onUpdateProfile({ desiredNextPurchaseDate: val, isDemoMode: false });
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              />
              {errors.desiredNextPurchaseDate && (
                <p className="text-xs text-[#9E3B33] mt-1">{errors.desiredNextPurchaseDate}</p>
              )}
            </div>
          </div>
        </div>

        {/* Timeline & Planning Notes */}
        <div className="lg:col-span-5 wellness-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden">
          <BotanicalSprigAccent className="w-24 h-24 absolute -bottom-3 -right-3 pointer-events-none opacity-35" />

          <div className="relative z-10">
            <div className="pb-4 border-b border-[#E9E3D5]">
              <h2 className="font-serif text-xl font-medium text-[#344E41]">
                Bottle lifecycle timeline
              </h2>
              <p className="text-xs text-[#7A6A58] mt-1">
                Compare your estimated run-out date with your planned purchase date.
              </p>
            </div>

            <ol className="mt-5 space-y-5">
              <li className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#344E41]">Purchased current bottle</p>
                  <p className="text-xs text-[#7A6A58] mt-0.5 tabular-nums">
                    {metrics.daysSincePurchase} days in use so far
                  </p>
                </div>
                <span className="text-xs font-medium text-[#344E41] tabular-nums whitespace-nowrap">
                  {formatDisplayDate(profile.purchaseDate)}
                </span>
              </li>

              <li className="flex items-start justify-between gap-4 pt-4 border-t border-[#E9E3D5]">
                <div>
                  <p className="text-sm font-medium text-[#344E41]">Estimated run-out date</p>
                  <p className="text-xs text-[#7A6A58] mt-0.5 tabular-nums">
                    {profile.estimatedDurationDays}-day supply estimate
                  </p>
                </div>
                <span className="text-xs font-medium text-[#344E41] tabular-nums whitespace-nowrap">
                  {formatDisplayDate(metrics.estimatedRunOutDate)}
                </span>
              </li>

              <li className="flex items-start justify-between gap-4 pt-4 border-t border-[#E9E3D5]">
                <div>
                  <p className="text-sm font-medium text-[#344E41]">Desired next purchase</p>
                  <p className="text-xs text-[#7A6A58] mt-0.5 tabular-nums">
                    {metrics.daysUntilDesiredPurchase} days from today ({metrics.weeksUntilDesiredPurchase.toFixed(1)} weeks)
                  </p>
                </div>
                <span className="text-xs font-medium text-[#344E41] tabular-nums whitespace-nowrap">
                  {formatDisplayDate(profile.desiredNextPurchaseDate)}
                </span>
              </li>
            </ol>
          </div>

          <div className="relative z-10 p-4 rounded-2xl bg-[#F7F5EF] border border-[#E9E3D5] space-y-1.5">
            <p className="text-xs font-medium text-[#344E41]">
              {gapBetweenRunOutAndPurchase === 0
                ? 'Dates are aligned'
                : gapBetweenRunOutAndPurchase < 0
                ? `Planned purchase is ${Math.abs(gapBetweenRunOutAndPurchase)} days before estimated run-out`
                : `Planned purchase is ${gapBetweenRunOutAndPurchase} days after estimated run-out`}
            </p>
            <p className="text-xs text-[#7A6A58] leading-relaxed">
              ROOTED does not place orders or track store stock. Use this schedule purely to
              organise your own timing and savings.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
