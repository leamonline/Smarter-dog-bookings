// Layout shell for the dog card. State and behaviour live in the
// dog-card/ hooks (useResolvedDog, useDogEditForm); trusted-human state and
// mutations live in the shared panel used by all profile cards.
// the heavyweight flows (chain booking, photo gallery) are sibling
// modals that only mount when staff open them.
import { AboutDog, DogProfile, HandlingAlerts } from "./dog-card/DogProfile.jsx";
import { useGroomingHistory } from "./dog-card/useGroomingHistory.js";
import { StaffCare } from "../StaffCare.jsx";
import { useState, useMemo, useEffect } from "react";
import { SIZE_THEME, SIZE_FALLBACK } from "../../constants/index";
import { getHumanByIdOrName, looksLikeUuid } from "../../engine/bookingRules";
import { formatOwnerLabel } from "../../utils/formatOwnerLabel.js";
import {
  GroomingHistory,
  DogCardHeader,
  DogDetailsSection,
  DogCardActions,
  ConfirmReportedSize,
  DogChainBooking,
  DogPhotoGallery,
  DogCardLoading,
  DogCardNotFound,
  findLastBooking,
  useResolvedDog,
  useDogEditForm,
  calcAge,
} from "./dog-card/index.js";
import { profileVisits, titleCase } from "./dog-card/helpers.js";
import { TrustedHumansPanel } from "./shared/TrustedHumansPanel.jsx";
import { useToast } from "../../contexts/ToastContext.jsx";
import { useStaffDogPhotoUpload } from "../../supabase/hooks/useStaffDogPhotoUpload";
import { friendlyDogPhotoError } from "../../lib/dogPhoto";
import { ConfirmDialog } from "../shared/ConfirmDialog.jsx";
import { ModalShell } from "../ui";

export function DogCardModal({
  dogId,
  onClose,
  onOpenHuman,
  onOpenBooking,
  onNewBooking,
  onRepeat,
  dogs,
  humans = {},
  onUpdateDog,
  onUpdateHuman,
  onAddHuman,
  onDeleteDog,
  bookingsByDate,
  fetchBookingHistoryForDog,
  fetchDogById,
  fetchHumanById,
  handleAdd,
  findHumanByFullName,
  searchHumansByTerm,
}) {
  const toast = useToast();
  const { uploadDogPhoto, discardDogPhoto, currentDogPhotoPath } = useStaffDogPhotoUpload();
  const [photoBusy, setPhotoBusy] = useState(false);
  const { resolvedDog, isLoadingDog, notFound } = useResolvedDog(dogId, dogs, fetchDogById);

  // _humanId is the source of truth for "is this dog linked to an owner".
  // We also accept a non-UUID humanId fallback for legacy rows that only
  // have the name-keyed value populated.
  const hasLinkedOwner = Boolean(
    resolvedDog._humanId ||
      (resolvedDog.humanId && !looksLikeUuid(resolvedDog.humanId)),
  );
  const owner =
    getHumanByIdOrName(humans, resolvedDog._humanId || resolvedDog.humanId) ||
    null;

  // Hydrate the owner's trusted contacts so the Trusted Humans section can
  // render them. The owner comes straight from the (paginated) humans cache,
  // where buildHumanMapEntry stubs trustedContacts to []; fetchHumanById
  // fetches the join rows and folds them into the cache. Without this the
  // section is blank unless the owner's own profile happened to be opened.
  const ownerId = owner?.id || null;
  useEffect(() => {
    if (ownerId && fetchHumanById) fetchHumanById(ownerId);
  }, [ownerId, fetchHumanById]);

  // formatOwnerLabel is the single source of truth for owner display copy
  // (refuses to render UUIDs, returns "Unknown owner" when the human row
  // isn't in the map). DogsView uses the same helper, so the directory
  // card and this modal can never disagree on what the owner is called.
  const { label: resolvedOwnerLabel } = formatOwnerLabel(resolvedDog, humans);
  const ownerLabel = hasLinkedOwner ? resolvedOwnerLabel : "";
  const ownerOpenValue = owner?.id || resolvedDog._humanId || null;

  const [pendingDelete, setPendingDelete] = useState(false);
  const [showChainBooking, setShowChainBooking] = useState(false);
  const [showGallery, setShowGallery] = useState(false);

  const lastBooking = useMemo(
    () => findLastBooking(resolvedDog, bookingsByDate),
    [resolvedDog, bookingsByDate],
  );

  const displayAge = calcAge(resolvedDog.dob) || (() => {
    const raw = resolvedDog.age || "";
    if (!raw) return "";
    if (/^\d+$/.test(raw.trim())) return `${raw.trim()} yrs`;
    return raw;
  })();

  const {
    isEditing,
    setIsEditing,
    editName,
    setEditName,
    editBreed,
    handleEditBreedChange,
    editDobMonth,
    setEditDobMonth,
    editDobYear,
    setEditDobYear,
    setEditOwnerId,
    ownerSearchQuery,
    setOwnerSearchQuery,
    showOwnerSearch,
    setShowOwnerSearch,
    ownerSearchResults,
    editOwnerLabel,
    editNotes,
    setEditNotes,
    editSex,
    setEditSex,
    editColour,
    setEditColour,
    editNeutered,
    setEditNeutered,
    editIsPregnant,
    setEditIsPregnant,
    editMicrochip,
    setEditMicrochip,
    editVet,
    setEditVet,
    editPrice,
    setEditPrice,
    editAlerts,
    setEditAlerts,
    hasAllergy,
    setHasAllergy,
    allergyInput,
    setAllergyInput,
    editSize,
    handleEditSizeChange,
    sizeAutoSet,
    sizeOverridden,
    handleSave,
    handleCancel,
  } = useDogEditForm({ resolvedDog, ownerOpenValue, humans, onUpdateDog });

  const sizeTheme = SIZE_THEME[resolvedDog.size] || SIZE_FALLBACK;

  const visits = useGroomingHistory(isLoadingDog || notFound ? null : resolvedDog.id, fetchBookingHistoryForDog);
  const [discard, setDiscard] = useState(false);
  const [notesOnly, setNotesOnly] = useState(false);
  const requestClose = () => isEditing ? setDiscard(true) : onClose();
  const enterEdit = (notes) => {
    setNotesOnly(notes);
    setIsEditing(true);
  };

  // Staff add or replace the dog's photo on the owner's behalf. Upload first,
  // then point the dog at it; if that save fails the new upload is deleted, and
  // only after it succeeds is the photo it replaced deleted.
  const handlePhotoFile = async (file) => {
    if (photoBusy || !resolvedDog?.id) return;
    const previousPath = resolvedDog.photoPath || null;
    const name = titleCase(resolvedDog.name) || "The dog";
    setPhotoBusy(true);
    try {
      const { photoPath, error } = await uploadDogPhoto(resolvedDog.id, file);
      if (error || !photoPath) {
        toast.show(friendlyDogPhotoError(error), "error");
        return;
      }
      const saved = await onUpdateDog(resolvedDog.id, { photoPath });
      if (!saved) {
        // A failed update can still have committed (the reply may have been
        // lost), so read the dog back before deleting anything. Delete the new
        // upload only when the row is known not to point at it; keep it when
        // that cannot be confirmed (a spare file is harmless, a deleted saved
        // photo is not). The previous file is left alone either way.
        const current = await currentDogPhotoPath(resolvedDog.id);
        if (!current.error && current.photoPath === photoPath) {
          toast.show(`${name}'s photo saved`, "success");
          return;
        }
        if (!current.error) await discardDogPhoto(photoPath, "unsaved staff upload");
        toast.show("Couldn't save the photo. Please try again.", "error");
        return;
      }
      if (previousPath && previousPath !== photoPath) await discardDogPhoto(previousPath, "replaced by staff");
      toast.show(`${name}'s photo saved`, "success");
    } finally {
      setPhotoBusy(false);
    }
  };

  if (isLoadingDog) return <DogCardLoading onClose={onClose} />;
  if (notFound) return <DogCardNotFound onClose={onClose} />;

  const { current, history } = profileVisits(resolvedDog.id, visits.history, bookingsByDate);
  const trustedHumans = (
    <TrustedHumansPanel
      human={owner}
      humans={humans}
      onClose={onClose}
      onOpenHuman={onOpenHuman}
      onUpdateHuman={onUpdateHuman}
      onAddHuman={onAddHuman}
      findHumanByFullName={findHumanByFullName}
      searchHumansByTerm={searchHumansByTerm}
      embedded={!isEditing}
      className={isEditing ? "mb-3" : ""}
      missingHumanMessage="Set an owner on this dog before adding a trusted human."
    />
  );

  return (
    <>
    <ModalShell
      onClose={requestClose}
      titleId="dog-card-title"
      rootClassName="focus-visible:outline-1! focus-visible:outline-brand-cyan! focus-visible:outline-offset-0!"
      widthClass="w-[min(640px,95vw)]"
      maxHeightClass="max-h-[90vh]"
      bodyClassName="px-4 sm:px-6 pt-1 pb-4 text-brand-ink [overflow-wrap:anywhere]"
      header={
        <DogCardHeader
          titleId="dog-card-title"
          isEditing={isEditing && !notesOnly}
          resolvedDog={resolvedDog}
          displayAge={displayAge}
          editName={editName}
          setEditName={setEditName}
          editBreed={editBreed}
          setEditBreed={handleEditBreedChange}
          editDobMonth={editDobMonth}
          setEditDobMonth={setEditDobMonth}
          editDobYear={editDobYear}
          setEditDobYear={setEditDobYear}
          onClose={requestClose}
          onEnterEdit={isEditing ? undefined : () => enterEdit(false)}
          onOpenGallery={() => setShowGallery(true)}
          onPhotoFile={!isEditing && onUpdateDog ? handlePhotoFile : undefined}
          photoBusy={photoBusy}
          incomplete={
            !resolvedDog.size ||
            !resolvedDog.breed ||
            !resolvedDog.breed.trim() ||
            !hasLinkedOwner
          }
        />
      }
      footer={
        isEditing ? (
          <>
            <DogCardActions
              isEditing={isEditing}
              onSave={() => handleSave(notesOnly)}
              onCancel={handleCancel}
            />
            {/* Archive (primary, reversible) + permanent delete (secondary).
                Archive hides the dog from the directory while keeping its
                booking history and groom photos; delete is the irreversible
                removal (moved here in task 4 of the May 2026 review pass —
                bulk delete from the /dogs grid was too easy to mis-fire). */}
            {!notesOnly && (onUpdateDog || onDeleteDog) && (
              <div className="px-6 pb-4 -mt-1 bg-white flex items-center gap-4">
                {onUpdateDog && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onUpdateDog(resolvedDog.id, { archivedAt: new Date().toISOString() });
                      toast.show(`Archived ${resolvedDog.name}`, "success");
                      onClose?.();
                    }}
                    className="text-xs font-bold text-brand-ink underline cursor-pointer bg-transparent border-none p-0 font-[inherit]"
                  >
                    Archive this dog
                  </button>
                )}
                {onDeleteDog && (
                  <button
                    type="button"
                    onClick={() => setPendingDelete(true)}
                    className="text-caption font-semibold text-slate-400 underline cursor-pointer bg-transparent border-none p-0 font-[inherit] hover:text-brand-coral"
                  >
                    Delete permanently…
                  </button>
                )}
              </div>
            )}
          </>
        ) : null
      }
    >
      <div>
        {(!isEditing || notesOnly) && <HandlingAlerts dog={resolvedDog} />}
        <StaffCare dogId={resolvedDog.id} bookingId={current?.id} manage />
        {!isEditing && (
          <ConfirmReportedSize
            dog={resolvedDog}
            onUpdateDog={onUpdateDog}
            onConfirmed={(size) => toast.show(`${resolvedDog.name} set to ${size}`, "success")}
            onFailed={() =>
              toast.show("Couldn't confirm the size — it may have just changed. Reopen the dog to check.", "error")
            }
          />
        )}
        {isEditing && <DogDetailsSection
          notesOnly={notesOnly}
          editOwnerLabel={editOwnerLabel}
          showOwnerSearch={showOwnerSearch}
          setShowOwnerSearch={setShowOwnerSearch}
          ownerSearchQuery={ownerSearchQuery}
          setOwnerSearchQuery={setOwnerSearchQuery}
          ownerSearchResults={ownerSearchResults}
          setEditOwnerId={setEditOwnerId}
          editNotes={editNotes}
          setEditNotes={setEditNotes}
          editSex={editSex}
          setEditSex={setEditSex}
          editColour={editColour}
          setEditColour={setEditColour}
          editNeutered={editNeutered}
          setEditNeutered={setEditNeutered}
          editIsPregnant={editIsPregnant}
          setEditIsPregnant={setEditIsPregnant}
          editMicrochip={editMicrochip}
          setEditMicrochip={setEditMicrochip}
          editVet={editVet}
          setEditVet={setEditVet}
          editAlerts={editAlerts}
          setEditAlerts={setEditAlerts}
          hasAllergy={hasAllergy}
          setHasAllergy={setHasAllergy}
          allergyInput={allergyInput}
          setAllergyInput={setAllergyInput}
          editPrice={editPrice}
          setEditPrice={setEditPrice}
          editSize={editSize}
          setEditSize={handleEditSizeChange}
          sizeAutoSet={sizeAutoSet}
          sizeOverridden={sizeOverridden}
        />}

        {isEditing ? (notesOnly ? null : trustedHumans) : (
          <DogProfile
            dog={resolvedDog}
            history={history}
            galleryOpen={showGallery}
            current={current}
            owner={owner}
            ownerLabel={ownerLabel}
            onOpenOwner={ownerOpenValue && onOpenHuman ? () => {
              onClose();
              onOpenHuman(ownerOpenValue);
            } : undefined}
            onBook={!visits.loading && ownerId && resolvedDog.id && onNewBooking ? () => {
              onClose();
              onNewBooking(ownerId, resolvedDog.id);
            } : undefined}
            onRepeat={ownerId && onRepeat ? (booking) => {
              onClose();
              onRepeat(booking);
            } : undefined}
            onOpenBooking={onOpenBooking}
            onGallery={() => setShowGallery(true)}
            onEditNotes={() => enterEdit(true)}
          >
            {trustedHumans}
          </DogProfile>
        )}

        {!isEditing && <GroomingHistory {...visits} history={history} onOpenBooking={onOpenBooking} />}
        {!isEditing && <AboutDog dog={resolvedDog} />}

        {lastBooking && !isEditing && (
          <button
            onClick={() => setShowChainBooking(true)}
            className="w-full py-2.5 rounded-full border-[1.5px] border-slate-200 bg-white text-brand-ink text-body font-bold cursor-pointer font-inherit transition-colors hover:bg-slate-50 mb-2"
          >
            Recurring Bookings
          </button>
        )}

      </div>
    </ModalShell>

    {discard && (
      <ConfirmDialog
        title="Discard profile changes?"
        message="Any unsaved edits will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onConfirm={onClose}
        onCancel={() => setDiscard(false)}
      />
    )}

    {pendingDelete && (
      <ConfirmDialog
        title={`Delete ${resolvedDog.name}?`}
        message="This removes them from the salon — bookings, photos, everything goes too. Can't be undone."
        confirmLabel="Delete dog"
        variant="danger"
        onConfirm={async () => {
          const result = await onDeleteDog?.(resolvedDog.id);
          setPendingDelete(false);
          if (result?.ok) {
            toast.show(`Deleted ${resolvedDog.name}`, "success");
            onClose?.();
          } else if (result?.error) {
            toast.show(result.error, "error");
          }
        }}
        onCancel={() => setPendingDelete(false)}
      />
    )}

    {showChainBooking && lastBooking && (
      <DogChainBooking
        dog={resolvedDog}
        lastBooking={lastBooking}
        owner={owner}
        onClose={() => setShowChainBooking(false)}
        onUpdateDog={onUpdateDog}
        handleAdd={handleAdd}
      />
    )}

    {showGallery && (
      <DogPhotoGallery
        dog={resolvedDog}
        sizeTheme={sizeTheme}
        onClose={() => setShowGallery(false)}
      />
    )}
    </>
  );
}
