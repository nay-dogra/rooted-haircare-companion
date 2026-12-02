import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { JournalEntry, RoutineFollowedStatus } from '../types/rooted';
import { formatDisplayDate, getTodayDateStr } from '../utils/calculations';
import { compressImageFile } from '../utils/storage';

interface JournalViewProps {
  entries: JournalEntry[];
  openComposerInitially?: boolean;
  onComposerOpened?: () => void;
  onSaveEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>, editId?: string) => void;
  onDeleteEntry: (id: string) => void;
}

const ROUTINE_OPTIONS: RoutineFollowedStatus[] = ['Yes', 'Partially', 'No'];

export function JournalView({
  entries,
  openComposerInitially = false,
  onComposerOpened,
  onSaveEntry,
  onDeleteEntry,
}: JournalViewProps) {
  const [isFormOpen, setIsFormOpen] = useState(openComposerInitially);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [date, setDate] = useState(getTodayDateStr());
  const [routineFollowed, setRoutineFollowed] = useState<RoutineFollowedStatus>('Yes');
  const [observation, setObservation] = useState('');
  const [productExperience, setProductExperience] = useState('');
  const [textureExperience, setTextureExperience] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  const [filterStatus, setFilterStatus] = useState<'All' | RoutineFollowedStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (openComposerInitially) {
      resetForm();
      setIsFormOpen(true);
      onComposerOpened?.();
    }
  }, [openComposerInitially, onComposerOpened]);

  const resetForm = () => {
    setEditingId(null);
    setDate(getTodayDateStr());
    setRoutineFollowed('Yes');
    setObservation('');
    setProductExperience('');
    setTextureExperience('');
    setPhotoDataUrl(undefined);
    setPhotoError(null);
    setFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openNewComposer = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setRoutineFollowed(entry.routineFollowed);
    setObservation(entry.observation);
    setProductExperience(entry.productExperience);
    setTextureExperience(entry.textureExperience);
    setPhotoDataUrl(entry.photoDataUrl);
    setPhotoError(null);
    setFormError(null);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }

    setPhotoError(null);
    setIsProcessingPhoto(true);
    try {
      const compressed = await compressImageFile(file, 900);
      setPhotoDataUrl(compressed);
    } catch {
      setPhotoError('Could not process that image. Please try another photo.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setFormError('Please select a date for this entry.');
      return;
    }
    if (
      !observation.trim() &&
      !productExperience.trim() &&
      !textureExperience.trim()
    ) {
      setFormError('Please add a personal observation, product experience, or texture note.');
      return;
    }

    setFormError(null);
    onSaveEntry(
      {
        date,
        routineFollowed,
        observation: observation.trim(),
        productExperience: productExperience.trim(),
        textureExperience: textureExperience.trim(),
        photoDataUrl,
      },
      editingId ?? undefined
    );
    resetForm();
    setIsFormOpen(false);
  };

  const sortedAndFiltered = [...entries]
    .sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date);
      if (dateDiff !== 0) return dateDiff;
      return b.createdAt.localeCompare(a.createdAt);
    })
    .filter((entry) => {
      if (filterStatus !== 'All' && entry.routineFollowed !== filterStatus) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        entry.observation.toLowerCase().includes(q) ||
        entry.productExperience.toLowerCase().includes(q) ||
        entry.textureExperience.toLowerCase().includes(q) ||
        entry.date.includes(q)
      );
    });

  return (
    <div className="space-y-9">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7A6A58]">Progress Journal · Local Notes</p>
          <h1 className="font-serif text-3xl sm:text-[40px] font-medium tracking-[-0.02em] text-[#344E41] mt-1.5 leading-tight">
            Personal Progress Journal
          </h1>
          <p className="text-sm text-[#7A6A58] mt-2 max-w-xl leading-relaxed">
            These entries are personal observations, not a medical assessment or proof of product effectiveness.
          </p>
        </div>

        {!isFormOpen && (
          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#344E41] rounded-2xl hover:bg-[#2a4035] shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Journal Entry
          </button>
        )}
      </header>

      {/* Create / Edit Entry Composer */}
      {isFormOpen && (
        <section className="wellness-card rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-[#E9E3D5]">
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#344E41]">
                {editingId ? 'Edit journal entry' : 'Record a journal entry'}
              </h2>
              <p className="text-xs text-[#7A6A58] mt-0.5">
                Stored locally in your browser. Photos are never uploaded to an external server.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setIsFormOpen(false);
              }}
              aria-label="Close entry form"
              className="p-2 text-[#7A6A58] hover:text-[#344E41] rounded-lg hover:bg-[#F7F5EF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="journal-date" className="block text-xs font-medium text-[#344E41] mb-1.5">
                  Entry date
                </label>
                <input
                  id="journal-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#344E41] mb-1.5">
                  Hair-care routine followed?
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl">
                  {ROUTINE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRoutineFollowed(option)}
                      className={`py-2 px-3 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                        routineFollowed === option
                          ? 'bg-[#344E41] text-white'
                          : 'text-[#7A6A58] hover:text-[#344E41]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="journal-observation" className="block text-xs font-medium text-[#344E41] mb-1.5">
                Personal observation
              </label>
              <textarea
                id="journal-observation"
                rows={3}
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="How did your week or routine feel overall?"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="journal-product-exp" className="block text-xs font-medium text-[#344E41] mb-1.5">
                  Product experience
                </label>
                <textarea
                  id="journal-product-exp"
                  rows={2}
                  value={productExperience}
                  onChange={(e) => setProductExperience(e.target.value)}
                  placeholder="e.g. Scent, applicator control, ease of dispensing"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>

              <div>
                <label htmlFor="journal-texture-exp" className="block text-xs font-medium text-[#344E41] mb-1.5">
                  Texture or application experience
                </label>
                <textarea
                  id="journal-texture-exp"
                  rows={2}
                  value={textureExperience}
                  onChange={(e) => setTextureExperience(e.target.value)}
                  placeholder="e.g. Lightweight feel, quick absorption, non-greasy"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/60 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#344E41] mb-1.5">
                Optional photo (stored locally in this browser)
              </span>

              <div className="flex flex-wrap items-center gap-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="journal-photo-upload"
                />
                <label
                  htmlFor="journal-photo-upload"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#344E41] bg-[#F7F5EF] border border-[#E9E3D5] rounded-xl hover:bg-[#E9E3D5]/60 transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-[#7A6A58]" />
                  {isProcessingPhoto
                    ? 'Preparing photo...'
                    : photoDataUrl
                    ? 'Replace photo'
                    : 'Attach local photo'}
                </label>

                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="text-xs font-medium text-[#9E3B33] hover:underline cursor-pointer"
                  >
                    Remove photo
                  </button>
                )}
              </div>

              {photoError && <p className="text-xs text-[#9E3B33] mt-2">{photoError}</p>}

              {photoDataUrl && (
                <div className="mt-3 w-36 h-36 rounded-xl overflow-hidden border border-[#E9E3D5] bg-[#F7F5EF]">
                  <img
                    src={photoDataUrl}
                    alt="Attached journal note preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {formError && <p className="text-xs text-[#9E3B33]">{formError}</p>}

            <div className="pt-4 border-t border-[#E9E3D5] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setIsFormOpen(false);
                }}
                className="px-4 py-2 text-sm font-medium text-[#344E41] border border-[#E9E3D5] rounded-xl hover:bg-[#F7F5EF] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessingPhoto}
                className="px-5 py-2 text-sm font-medium text-white bg-[#344E41] rounded-xl hover:bg-[#2a4035] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Save Journal Entry'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter & Search Toolbar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-[#E9E3D5] rounded-xl self-start">
          {(['All', 'Yes', 'Partially', 'No'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                filterStatus === status
                  ? 'bg-[#344E41] text-white'
                  : 'text-[#7A6A58] hover:text-[#344E41]'
              }`}
            >
              {status === 'All' ? 'All entries' : status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#7A6A58] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search observations..."
            aria-label="Search journal entries"
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-[#E9E3D5] rounded-xl text-[#344E41] placeholder:text-[#7A6A58]/70 focus:outline-none focus:ring-2 focus:ring-[#344E41]/25"
          />
        </div>
      </section>

      {/* Journal Entries Timeline (Newest First) */}
      {sortedAndFiltered.length === 0 ? (
        <section className="wellness-card rounded-3xl p-10 text-center">
          <h3 className="font-serif text-xl font-medium text-[#344E41]">
            {entries.length === 0 ? 'Your journal is ready for its first note' : 'No matching entries found'}
          </h3>
          <p className="text-sm text-[#7A6A58] mt-2 max-w-md mx-auto leading-relaxed">
            {entries.length === 0
              ? 'Record how consistent your routine felt, product scent or applicator impressions, and personal texture notes.'
              : 'Try clearing your search or switching the routine filter above.'}
          </p>
          {entries.length === 0 && !isFormOpen ? (
            <button
              type="button"
              onClick={openNewComposer}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#344E41] rounded-2xl hover:bg-[#2a4035] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create First Entry
            </button>
          ) : entries.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setFilterStatus('All');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#344E41] border border-[#E9E3D5] rounded-xl hover:bg-[#F7F5EF] transition-colors cursor-pointer"
            >
              Clear search &amp; filters
            </button>
          ) : null}
        </section>
      ) : (
        <section className="space-y-5" aria-label="Journal entries">
          {sortedAndFiltered.map((entry) => (
            <article
              key={entry.id}
              className="wellness-card wellness-card-hover rounded-3xl p-6 sm:p-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E9E3D5]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap text-xs text-[#7A6A58] tabular-nums">
                    <span className="font-semibold text-[#344E41]">
                      {formatDisplayDate(entry.date)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Routine followed: {entry.routineFollowed}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(entry)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#344E41] border border-[#E9E3D5] rounded-xl hover:bg-[#F7F5EF] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(entry.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#9E3B33] border border-[#E9E3D5] rounded-xl hover:bg-[#9E3B33]/5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className={`${entry.photoDataUrl ? 'md:col-span-8' : 'md:col-span-12'} space-y-4`}>
                  {entry.observation && (
                    <div>
                      <p className="text-xs text-[#7A6A58]">Personal observation</p>
                      <p className="text-sm text-[#344E41] leading-relaxed mt-1">
                        {entry.observation}
                      </p>
                    </div>
                  )}

                  {(entry.productExperience || entry.textureExperience) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E9E3D5]/70">
                      {entry.productExperience && (
                        <div>
                          <p className="text-xs text-[#7A6A58]">Product experience</p>
                          <p className="text-xs text-[#344E41] leading-relaxed mt-1">
                            {entry.productExperience}
                          </p>
                        </div>
                      )}

                      {entry.textureExperience && (
                        <div>
                          <p className="text-xs text-[#7A6A58]">Texture &amp; application</p>
                          <p className="text-xs text-[#344E41] leading-relaxed mt-1">
                            {entry.textureExperience}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {entry.photoDataUrl && (
                  <div className="md:col-span-4">
                    <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#E9E3D5] bg-[#F7F5EF]">
                      <img
                        src={entry.photoDataUrl}
                        alt={`Personal hair-care journal snapshot from ${formatDisplayDate(entry.date)}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#344E41]/35 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-journal-title"
            className="bg-white border border-[#E9E3D5] rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-xl"
          >
            <h3 id="delete-journal-title" className="font-serif text-xl font-medium text-[#344E41]">
              Delete this journal entry?
            </h3>
            <p className="text-sm text-[#7A6A58] mt-2 leading-relaxed">
              This action removes the entry and any attached local photo from this browser. This
              cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="px-4 py-2.5 text-sm font-medium text-[#344E41] border border-[#E9E3D5] rounded-xl hover:bg-[#F7F5EF] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteEntry(pendingDeleteId);
                  setPendingDeleteId(null);
                }}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#9E3B33] rounded-xl hover:bg-[#843029] transition-colors cursor-pointer"
              >
                Delete Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
