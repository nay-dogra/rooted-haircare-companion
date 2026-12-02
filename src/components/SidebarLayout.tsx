import React, { useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckSquare,
  HelpCircle,
  LayoutDashboard,
  Menu,
  RotateCcw,
  SlidersHorizontal,
  Wallet,
  X,
} from 'lucide-react';
import type { NavSection, UserProfile } from '../types/rooted';
import { BotanicalLogoMark } from './BrandMark';

interface SidebarLayoutProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  profile: UserProfile;
  onEditSetup: () => void;
  onResetDemoData: () => void;
  onOpenWelcomeGuide: () => void;
  toastMessage: string | null;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'routine', label: 'My Routine', icon: CheckSquare },
  { id: 'budget', label: 'My Budget', icon: Wallet },
  { id: 'journal', label: 'Progress Journal', icon: BookOpen },
  { id: 'replenishment', label: 'Replenishment Planner', icon: CalendarClock },
];

const GUIDE_SECTIONS: Array<{
  id: NavSection;
  title: string;
  description: string;
}> = [
  {
    id: 'overview',
    title: 'Overview',
    description:
      'Summarises your active product, weekly routine completion, INR savings progress, and estimated replenishment date with quick actions.',
  },
  {
    id: 'routine',
    title: 'My Routine',
    description:
      'Lets you define your own weekly frequency (1–7 times) and log or undo Monday–Sunday applications with personal notes.',
  },
  {
    id: 'budget',
    title: 'My Budget',
    description:
      'Calculates monthly and weekly savings targets in INR from your desired purchase date and lets you record deposits toward your goal.',
  },
  {
    id: 'journal',
    title: 'Progress Journal',
    description:
      'Stores chronological personal notes on routine consistency, scent, texture, and optional local-only photos.',
  },
  {
    id: 'replenishment',
    title: 'Replenishment Planner',
    description:
      'Estimates when your current bottle may finish based on purchase date and expected duration, and suggests weekly savings.',
  },
];

export function SidebarLayout({
  activeSection,
  onSelectSection,
  profile,
  onEditSetup,
  onResetDemoData,
  onOpenWelcomeGuide,
  toastMessage,
  children,
}: SidebarLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  const handleNavClick = (id: NavSection) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between px-5 py-7">
      <div>
        <div className="flex items-center gap-3 px-2 pb-6 border-b border-[#E9E3D5]">
          <BotanicalLogoMark className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <span className="font-serif text-[22px] font-medium tracking-[-0.02em] text-[#344E41] block leading-none">
              ROOTED
            </span>
            <p className="text-[11px] text-[#7A6A58] mt-1.5 leading-snug">
              Your routine. Your budget. Your progress.
            </p>
          </div>
        </div>

        <nav className="mt-7 space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#344E41] text-white shadow-sm'
                    : 'text-[#344E41]/80 hover:bg-[#E9E3D5]/55 hover:text-[#344E41]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#A3B18A]' : 'text-[#7A6A58]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[#E9E3D5] space-y-4">
        <div className="rounded-2xl bg-[#F7F5EF] border border-[#E9E3D5]/90 p-3.5">
          <p className="text-[11px] text-[#7A6A58]">
            {profile.isDemoMode ? 'Pre-filled demo product' : 'Currently tracking'}
          </p>
          <p className="text-xs font-medium text-[#344E41] mt-1 line-clamp-2 leading-relaxed">
            {profile.productName}
          </p>
          {profile.isDemoMode && (
            <p className="text-[11px] text-[#7A6A58] mt-1.5">
              Illustrative sample · Fully editable
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onEditSetup();
            }}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-medium text-[#344E41] bg-white border border-[#E9E3D5] rounded-2xl hover:bg-[#E9E3D5]/45 transition-colors whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#7A6A58]" />
            Edit Setup &amp; Product
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-[#7A6A58] hover:text-[#344E41] hover:bg-[#E9E3D5]/40 rounded-2xl transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#344E41] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[276px] shrink-0 bg-[#FBF9F5] border-r border-[#E9E3D5] sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FBF9F5]/92 backdrop-blur-md border-b border-[#E9E3D5] px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BotanicalLogoMark className="w-8 h-8 shrink-0" />
          <span className="font-serif text-lg font-medium tracking-[-0.01em] text-[#344E41] whitespace-nowrap">
            ROOTED
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#7A6A58] hover:text-[#344E41] border border-[#E9E3D5] rounded-xl bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#344E41] border border-[#E9E3D5] rounded-xl bg-white hover:bg-[#E9E3D5]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            Menu
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#344E41]/30 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 w-72 max-w-[85vw] bg-[#FBF9F5] h-full border-r border-[#E9E3D5] shadow-xl overflow-y-auto">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-5 right-4 p-2 rounded-xl text-[#7A6A58] hover:text-[#344E41] hover:bg-[#E9E3D5]/50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Visible Workspace Context & Reset Demo Utility Strip */}
        <div className="border-b border-[#E9E3D5] bg-[#FBF9F5]/75 px-4 sm:px-8 lg:px-12 py-3">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#7A6A58]">
              {profile.isDemoMode
                ? 'Demo Account Active · Illustrative sample data (all fields editable)'
                : 'Personal Plan Active · Saved locally in your browser'}
            </p>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#344E41] bg-white border border-[#E9E3D5] rounded-xl hover:bg-[#E9E3D5]/45 transition-colors whitespace-nowrap cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#7A6A58]" />
                App Guide
              </button>

              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#344E41] bg-white border border-[#E9E3D5] rounded-xl hover:bg-[#E9E3D5]/45 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#7A6A58]" />
                Reset Demo
              </button>
            </div>
          </div>
        </div>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 lg:px-12 py-7 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-[#E9E3D5] px-4 sm:px-8 lg:px-12 py-6 mt-8">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#7A6A58]">
            <p>
              ROOTED is a personal hair-care planning tool. It does not provide medical advice or guarantee product results.
            </p>
            <p className="whitespace-nowrap">Your routine. Your budget. Your progress.</p>
          </div>
        </footer>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#344E41] text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-lg border border-[#A3B18A]/35 max-w-sm"
        >
          {toastMessage}
        </div>
      )}

      {/* 5-Section Guided Tour Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#344E41]/35 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-dialog-title"
            className="bg-white border border-[#E9E3D5] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-xl max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E9E3D5]">
              <div>
                <p className="text-xs font-medium text-[#7A6A58]">Guided Introduction</p>
                <h3 id="guide-dialog-title" className="font-serif text-2xl font-medium text-[#344E41] mt-1">
                  How ROOTED supports routine continuity
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close guide"
                className="p-2 rounded-xl text-[#7A6A58] hover:text-[#344E41] hover:bg-[#F7F5EF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#7A6A58] leading-relaxed mt-4">
              Staying consistent with a hair-care product often breaks down when repeat purchases
              clash with a limited monthly budget or bottles run out unexpectedly. ROOTED brings
              your spending plan, weekly habit log, and personal observations into five simple
              sections:
            </p>

            <div className="mt-5 space-y-3">
              {GUIDE_SECTIONS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setShowGuideModal(false);
                    onSelectSection(item.id);
                  }}
                  className="w-full text-left p-4 rounded-2xl bg-[#F7F5EF] border border-[#E9E3D5] hover:border-[#A3B18A] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-[#344E41]">
                      0{idx + 1}. {item.title}
                    </span>
                    <span className="text-xs font-medium text-[#344E41]">Open →</span>
                  </div>
                  <p className="text-xs text-[#7A6A58] mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-[#E9E3D5] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowGuideModal(false);
                  onOpenWelcomeGuide();
                }}
                className="text-xs font-medium text-[#7A6A58] hover:text-[#344E41] hover:underline cursor-pointer"
              >
                Return to Welcome Screen
              </button>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Data Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#344E41]/35 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            className="bg-white border border-[#E9E3D5] rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-xl"
          >
            <h3 id="reset-dialog-title" className="font-serif text-xl font-medium text-[#344E41]">
              Reset Demo to original sample data?
            </h3>
            <p className="text-sm text-[#7A6A58] mt-2 leading-relaxed">
              This restores the pre-filled Be Bodywise Rosemary Hair Growth Serum Roll-On sample
              plan (₹599 · 25 ml · ₹300 monthly budget · ₹180 saved), sample weekly check-ins, and
              sample journal notes.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2.5 text-sm font-medium text-[#344E41] border border-[#E9E3D5] rounded-xl hover:bg-[#F7F5EF] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  setMobileMenuOpen(false);
                  onResetDemoData();
                }}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] transition-colors cursor-pointer"
              >
                Reset Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
