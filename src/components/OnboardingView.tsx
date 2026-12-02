import React, { useState } from 'react';
import { ArrowRight, Compass, RotateCcw } from 'lucide-react';
import type { UserProfile } from '../types/rooted';
import { BotanicalLogoMark, BotanicalSprigAccent, ResilientImage } from './BrandMark';

interface OnboardingViewProps {
  initialProfile: UserProfile;
  isEditingExisting?: boolean;
  onComplete: (updatedProfile: UserProfile) => void;
  onExploreDemo: () => void;
  onCancelEdit?: () => void;
  onResetDemo: () => void;
}

const SECTION_GUIDE = [
  {
    name: '01. Overview',
    summary: 'See your weekly routine progress, savings ring, and replenishment countdown in one view.',
  },
  {
    name: '02. My Routine',
    summary: 'Log or undo Monday–Sunday check-ins at your own pace and add short session notes.',
  },
  {
    name: '03. My Budget',
    summary: 'Calculate monthly and weekly INR targets and record savings toward your next bottle.',
  },
  {
    name: '04. Progress Journal',
    summary: 'Record dated personal observations, texture impressions, and optional local photos.',
  },
  {
    name: '05. Replenishment Planner',
    summary: 'Estimate when your current bottle may run out and adjust weekly savings accordingly.',
  },
];

export function OnboardingView({
  initialProfile,
  isEditingExisting = false,
  onComplete,
  onExploreDemo,
  onCancelEdit,
  onResetDemo,
}: OnboardingViewProps) {
  const [name, setName] = useState(initialProfile.name);
  const [productName, setProductName] = useState(initialProfile.productName);
  const [productPrice, setProductPrice] = useState(String(initialProfile.productPrice));
  const [productSize, setProductSize] = useState(initialProfile.productSize);
  const [purchaseDate, setPurchaseDate] = useState(initialProfile.purchaseDate);
  const [estimatedDurationDays, setEstimatedDurationDays] = useState(
    String(initialProfile.estimatedDurationDays)
  );
  const [preferredWeeklyFrequency, setPreferredWeeklyFrequency] = useState(
    String(initialProfile.preferredWeeklyFrequency)
  );
  const [monthlyBudget, setMonthlyBudget] = useState(String(initialProfile.monthlyBudget));
  const [desiredNextPurchaseDate, setDesiredNextPurchaseDate] = useState(
    initialProfile.desiredNextPurchaseDate
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    const trimmedProduct = productName.trim();
    if (!trimmedProduct) {
      nextErrors.productName = 'Please enter a product name.';
    }

    const parsedPrice = Number(productPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.productPrice = 'Enter a valid product price above ₹0.';
    }

    const parsedDuration = Number(estimatedDurationDays);
    if (!Number.isFinite(parsedDuration) || parsedDuration < 1 || parsedDuration > 730) {
      nextErrors.estimatedDurationDays = 'Enter an estimated duration between 1 and 730 days.';
    }

    const parsedFreq = Number(preferredWeeklyFrequency);
    if (!Number.isFinite(parsedFreq) || parsedFreq < 1 || parsedFreq > 7) {
      nextErrors.preferredWeeklyFrequency = 'Choose between 1 and 7 sessions per week.';
    }

    const parsedBudget = Number(monthlyBudget);
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
      nextErrors.monthlyBudget = 'Monthly budget cannot be negative.';
    }

    if (!purchaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)) {
      nextErrors.purchaseDate = 'Select a valid purchase date.';
    }

    if (!desiredNextPurchaseDate || !/^\d{4}-\d{2}-\d{2}$/.test(desiredNextPurchaseDate)) {
      nextErrors.desiredNextPurchaseDate = 'Select a valid desired next purchase date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onComplete({
      ...initialProfile,
      name: name.trim(),
      productName: trimmedProduct,
      productPrice: Math.round(parsedPrice * 100) / 100,
      productSize: productSize.trim(),
      purchaseDate,
      estimatedDurationDays: Math.round(parsedDuration),
      preferredWeeklyFrequency: Math.round(parsedFreq),
      monthlyBudget: Math.round(parsedBudget * 100) / 100,
      desiredNextPurchaseDate,
      hasCompletedOnboarding: true,
      isDemoMode:
        trimmedProduct === 'Be Bodywise Rosemary Hair Growth Serum Roll-On' &&
        parsedPrice === 599 &&
        parsedBudget === 300,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#344E41] flex flex-col justify-between">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E9E3D5]">
          <div className="flex items-center gap-3">
            <BotanicalLogoMark className="w-9 h-9 shrink-0" />
            <div>
              <span className="font-serif text-xl font-medium tracking-tight text-[#344E41] block leading-none">
                ROOTED
              </span>
              <span className="text-xs text-[#7A6A58] mt-1 block">
                Your routine. Your budget. Your progress.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isEditingExisting && onCancelEdit ? (
              <button
                type="button"
                onClick={onCancelEdit}
                className="px-4 py-2 text-sm font-medium text-[#344E41] border border-[#E9E3D5] bg-white rounded-xl hover:bg-[#E9E3D5]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Back to Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onResetDemo}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#7A6A58] hover:text-[#344E41] border border-[#E9E3D5] bg-white rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo
                </button>
                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Explore Pre-Filled Demo
                </button>
              </>
            )}
          </div>
        </header>

        {/* Guided Introduction for First-Time Visitors & Evaluators */}
        {!isEditingExisting && (
          <section
            aria-label="Guided introduction"
            className="mt-8 wellness-card rounded-3xl p-6 sm:p-8 relative overflow-hidden"
          >
            <BotanicalSprigAccent className="hidden md:block w-28 h-28 absolute -top-2 right-2 pointer-events-none opacity-45" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start relative z-10">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-medium text-[#7A6A58]">
                  Welcome Guide · Hair-Care Continuity Companion
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-[1.14] text-[#344E41] [text-wrap:balance]">
                  Build a routine you can actually maintain.
                </h1>
                <p className="text-sm text-[#7A6A58] leading-relaxed">
                  A little planning can make consistency easier. Many consumers stop a hair-care
                  routine not because they lose interest, but because repeat purchases strain a
                  limited monthly budget or bottles run out unexpectedly. ROOTED helps you plan
                  spending in INR, log self-defined habits, and estimate replenishment—without
                  medical claims.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onExploreDemo}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#344E41] rounded-2xl hover:bg-[#2a4035] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Explore Pre-Filled Demo
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-[#7A6A58]">
                    or customise the sample plan below
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 lg:pl-7 lg:border-l border-[#E9E3D5]">
                <p className="text-xs font-medium text-[#344E41] mb-3">
                  Five integrated planning sections inside ROOTED
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SECTION_GUIDE.map((item) => (
                    <div
                      key={item.name}
                      className="p-3.5 rounded-2xl bg-[#F7F5EF] border border-[#E9E3D5]/80"
                    >
                      <p className="text-xs font-semibold text-[#344E41]">{item.name}</p>
                      <p className="text-xs text-[#7A6A58] mt-1 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pt-8 items-stretch">
          <section className="lg:col-span-5 flex flex-col justify-between gap-6">
            {isEditingExisting && (
              <div>
                <p className="text-xs font-medium text-[#7A6A58] tracking-wide mb-2">
                  Product &amp; Plan Settings
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-[1.14] text-[#344E41] [text-wrap:balance]">
                  Build a routine you can actually maintain.
                </h1>
                <p className="text-sm text-[#7A6A58] leading-relaxed mt-3">
                  A little planning can make consistency easier. Update your active product,
                  budget, or routine frequency anytime.
                </p>
              </div>
            )}

            <div className="wellness-card rounded-3xl overflow-hidden flex-1 flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E9E3D5]/40">
                <ResilientImage
                  src="/src/assets/images/hero_botanical_serum_1796179952216.jpg"
                  alt="Amber glass roll-on botanical hair serum beside fresh rosemary on warm stone"
                  className="w-full h-full object-cover"
                  fallbackTitle="Be Bodywise Rosemary Hair Growth Serum Roll-On"
                />
              </div>
              <div className="p-6 border-t border-[#E9E3D5] flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#7A6A58]">
                    Pre-Filled Demo Account · Illustrative Data
                  </p>
                  <p className="text-sm text-[#344E41] mt-1.5 leading-relaxed">
                    Sample inputs show <strong>Be Bodywise Rosemary Hair Growth Serum Roll-On</strong>{' '}
                    (₹599 · 25 ml · 45-day estimate · 3x/week · ₹300 monthly budget) along with
                    sample routine logs and journal notes. These are illustrative planning inputs,
                    not prescribed usage directions.
                  </p>
                </div>
                <p className="text-xs text-[#7A6A58] pt-3 border-t border-[#E9E3D5]">
                  All data is saved locally in your browser and can be reset at any time.
                </p>
              </div>
            </div>
          </section>

          <section className="lg:col-span-7">
            <form
              onSubmit={validateAndSubmit}
              noValidate
              className="wellness-card rounded-3xl p-6 sm:p-9 h-full flex flex-col justify-between"
            >
              <div>
                <div className="pb-5 mb-6 border-b border-[#E9E3D5]">
                  <h2 className="font-serif text-2xl font-medium text-[#344E41]">
                    {isEditingExisting ? 'Update your product & plan' : 'Review or customise your starting plan'}
                  </h2>
                  <p className="text-sm text-[#7A6A58] mt-1">
                    Keep the pre-filled demo values or edit any field to test custom scenarios.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label htmlFor="onb-name" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Name or nickname <span className="text-[#7A6A58] font-normal">(optional)</span>
                    </label>
                    <input
                      id="onb-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="onb-product" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Product name
                    </label>
                    <input
                      id="onb-product"
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    />
                    {errors.productName && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.productName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="onb-price" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Product price (INR)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">
                        ₹
                      </span>
                      <input
                        id="onb-price"
                        type="number"
                        min="1"
                        step="1"
                        value={productPrice}
                        onChange={(e) => setProductPrice(e.target.value)}
                        className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                      />
                    </div>
                    {errors.productPrice && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.productPrice}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="onb-size" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Product size <span className="text-[#7A6A58] font-normal">(optional)</span>
                    </label>
                    <input
                      id="onb-size"
                      type="text"
                      value={productSize}
                      onChange={(e) => setProductSize(e.target.value)}
                      placeholder="e.g. 25 ml"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    />
                  </div>

                  <div>
                    <label htmlFor="onb-purchase-date" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Purchase date
                    </label>
                    <input
                      id="onb-purchase-date"
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    />
                    {errors.purchaseDate && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.purchaseDate}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="onb-duration" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Estimated duration (days)
                    </label>
                    <input
                      id="onb-duration"
                      type="number"
                      min="1"
                      max="730"
                      value={estimatedDurationDays}
                      onChange={(e) => setEstimatedDurationDays(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    />
                    {errors.estimatedDurationDays && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.estimatedDurationDays}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="onb-frequency" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Preferred weekly frequency
                    </label>
                    <select
                      id="onb-frequency"
                      value={preferredWeeklyFrequency}
                      onChange={(e) => setPreferredWeeklyFrequency(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    >
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'time' : 'times'} per week
                        </option>
                      ))}
                    </select>
                    {errors.preferredWeeklyFrequency && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.preferredWeeklyFrequency}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="onb-budget" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Monthly hair-care budget (INR)
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7A6A58]">
                        ₹
                      </span>
                      <input
                        id="onb-budget"
                        type="number"
                        min="0"
                        step="1"
                        value={monthlyBudget}
                        onChange={(e) => setMonthlyBudget(e.target.value)}
                        className="w-full pl-8 pr-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                      />
                    </div>
                    {errors.monthlyBudget && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.monthlyBudget}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="onb-next-date" className="block text-sm font-medium text-[#344E41] mb-1.5">
                      Desired next purchase date
                    </label>
                    <input
                      id="onb-next-date"
                      type="date"
                      value={desiredNextPurchaseDate}
                      onChange={(e) => setDesiredNextPurchaseDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF]/60 border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25 focus:border-[#344E41]"
                    />
                    {errors.desiredNextPurchaseDate && (
                      <p className="text-xs text-[#9E3B33] mt-1">{errors.desiredNextPurchaseDate}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#E9E3D5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#7A6A58] leading-relaxed">
                  Saved locally in your browser. No login or external database required.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium bg-[#344E41] text-white rounded-2xl hover:bg-[#2a4035] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isEditingExisting ? 'Save Plan Changes' : 'Start My ROOTED Journey'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>

      <footer className="border-t border-[#E9E3D5] py-5 px-4 sm:px-8 text-center">
        <p className="text-xs text-[#7A6A58]">
          ROOTED is a personal hair-care planning tool. It does not provide medical advice or guarantee product results.
        </p>
      </footer>
    </div>
  );
}
