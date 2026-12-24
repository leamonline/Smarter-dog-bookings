import { Button } from "../../ui";
import { useRef } from "react";
import { Camera, Pencil, X } from "lucide-react";
import { titleCase } from "./helpers.js";
import { BreedCombobox } from "../../shared/BreedCombobox.jsx";
import { HeaderIconButton } from "../shell/index.js";
import { StaffDogPhoto } from "../../shared/StaffDogPhoto.jsx";

export function DogCardHeader({
  isEditing,
  resolvedDog,
  displayAge,
  editName,
  setEditName,
  editBreed,
  setEditBreed,
  editDobMonth,
  setEditDobMonth,
  editDobYear,
  setEditDobYear,
  onClose,
  onEnterEdit,
  onOpenGallery,
  onPhotoFile,
  photoBusy = false,
  titleId,
  incomplete = false,
}) {
  const photoInput = useRef(null);
  const name = titleCase(resolvedDog.name);
  const attributes = [titleCase(resolvedDog.size), titleCase(resolvedDog.sex), resolvedDog.colour].filter(Boolean);

  return (
    <header className="flex items-start gap-2 sm:gap-4 px-4 sm:px-6 py-3 sm:py-4 text-brand-ink">
      {!isEditing && (
        <div className="relative shrink-0">
          <Button variant="unstyled" aria-label="View groom photos" title="View groom photos" onClick={onOpenGallery}
            className="flex size-[72px] sm:size-20 rounded-full bg-sd-sky-tint ring-2 ring-white items-center justify-center cursor-pointer hover:ring-2 hover:ring-brand-cyan">
            {resolvedDog.photoPath
              ? <StaffDogPhoto path={resolvedDog.photoPath} dogName={name} size={80} className="max-h-full max-w-full" />
              : <span aria-hidden="true" className="sd-dog-mark size-10 sm:size-11" />}
          </Button>
          {onPhotoFile && (
            <>
              {/* No `capture`: phones offer both the camera and the photo library. */}
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                hidden
                data-dog-photo-input
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) onPhotoFile(file);
                }}
              />
              <HeaderIconButton className="absolute -bottom-2.5 -right-2.5 rounded-full! min-h-11 min-w-11 bg-transparent! border-none!"
                label={
                  photoBusy
                    ? "Saving photo…"
                    : resolvedDog.photoPath
                      ? `Change ${resolvedDog.name || "dog"}'s photo`
                      : `Add a photo of ${resolvedDog.name || "the dog"}`
                }
                onClick={() => photoInput.current?.click()}
                disabled={photoBusy}
              >
                <span className="rounded-full bg-brand-cyan text-white p-2 border-2 border-white"><Camera size={16} aria-hidden="true" /></span>
              </HeaderIconButton>
            </>
          )}
        </div>
      )}
      <div className="flex-1 min-w-0 [overflow-wrap:anywhere]">
        {isEditing ? (
          <>
            <span id={titleId} className="sr-only">Edit {name}</span>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Dog name"
              aria-label="Dog name"
              className="mt-1 text-lg font-bold font-display text-brand-ink bg-white border border-slate-200 rounded-lg px-2.5 py-1 w-full box-border outline-none font-inherit focus:border-brand-teal"
            />
            <div className="flex flex-wrap gap-2 mt-2 items-center">
              <BreedCombobox
                value={editBreed}
                onChange={setEditBreed}
                ariaLabel="Breed"
                placeholder="Select or search breed"
                wrapperClassName="flex-1 min-w-32 max-sm:basis-full"
                inputClassName="text-body bg-white border border-slate-200 rounded-md px-2 py-1 w-full outline-none font-inherit text-slate-700 focus:border-brand-teal"
              />
              <span className="text-sm text-slate-600">Born</span>
              <select
                value={editDobMonth}
                onChange={(e) => setEditDobMonth(e.target.value)}
                aria-label="Birth month"
                className="text-xs bg-white border border-slate-200 rounded-md px-1 py-1 outline-none font-inherit text-slate-700 cursor-pointer focus:border-brand-teal"
              >
                <option value="">Month</option>
                {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => (
                  <option key={m} value={String(i + 1).padStart(2, "0")}>{m}</option>
                ))}
              </select>
              <select
                value={editDobYear}
                onChange={(e) => setEditDobYear(e.target.value)}
                aria-label="Birth year"
                className="text-xs bg-white border border-slate-200 rounded-md px-1 py-1 outline-none font-inherit text-slate-700 cursor-pointer focus:border-brand-teal"
              >
                <option value="">Year</option>
                {Array.from({ length: 26 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                  <option key={y} value={String(y)}>{y}</option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <>
            <h2 id={titleId} className="text-[28px] font-bold font-display leading-tight">{name}</h2>
            <div className="text-base font-semibold">{titleCase(resolvedDog.breed)}
              {displayAge && <span className="inline-block ms-1 text-sm text-slate-700 font-medium">{resolvedDog.breed ? " · " : ""}{displayAge}</span>}
            </div>
            <div className="text-sm text-slate-700 font-medium mt-0.5">{attributes.join(" · ")}</div>
          </>
        )}
        {incomplete && <span className="text-sm font-bold text-feedback-warning-ink">Incomplete profile</span>}
      </div>
      <div className="flex gap-1 items-center">
        {!isEditing && onEnterEdit && (
          <Button variant="unstyled" aria-label={`Edit ${resolvedDog.name || "dog"}`} onClick={onEnterEdit}
            className="flex min-w-11 min-h-11 items-center justify-center gap-2 rounded-tile border border-black/10 bg-white sm:px-4 text-sm font-semibold cursor-pointer hover:bg-sd-sky-tint">
            <Pencil size={16} aria-hidden="true" /><span className="max-sm:hidden">Edit</span>
          </Button>
        )}
        <HeaderIconButton label="Close" onClick={onClose} className="min-w-11 min-h-11 bg-white! border-black/10! rounded-tile! text-brand-ink!">
          <X size={21} aria-hidden="true" />
        </HeaderIconButton>
      </div>
    </header>
  );
}
