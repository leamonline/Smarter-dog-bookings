import { useEffect, useState } from "react";
import { useCustomerOnboardingActions } from "../../../supabase/hooks/useCustomerOnboardingActions";
import { useDraftPersistence } from "../../../hooks/useDraftPersistence";
import { useToast } from "../../../contexts/ToastContext.jsx";
import { CenteredScreen } from "../../ui/PageShell.jsx";
import { PawPrint, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { AddressPicker } from "./AddressPicker.jsx";
import { formatPhoneForDisplay } from "../../../utils/phone.js";
import { friendlySaveError } from "../../../utils/friendlyError";
import { claimsExistingFromSignupResult, signupSavedToast } from "../../../utils/signupOutcome";
import { isRealPersonName } from "../../../utils/text";
import { getSizeForBreed, ALERT_OPTIONS } from "../../../constants/index";
import { randomUuid } from "../../../lib/dogPhotoName";
import { prepareDogPhoto, friendlyDogPhotoError } from "../../../lib/dogPhoto";
import { DOG_SIZES } from "../../../constants/salon";
import { BREED_LIST } from "../../../constants/breeds";
import { REFERRAL_SOURCES, REFERRAL_SOURCE_OTHER } from "../../../constants/referralSources.ts";
import {
  SALON_TERMS_URL,
  ESSENTIAL_MESSAGES_NOTICE,
  SALON_MATTED_COAT_POLICY_URL,
  SALON_PRIVACY_URL,
  POLICIES_VERSION,
} from "../../../constants/salonPolicies.ts";
import { Button, Input, Select, Textarea } from "../../ui/index.js";

// Flat, de-duped, alphabetically-sorted breed list for the dropdown.
const BREED_OPTIONS = Array.from(
  new Set([
    ...(BREED_LIST.small || []),
    ...(BREED_LIST.medium || []),
    ...(BREED_LIST.large || []),
    "Cross Breed",
    ...(BREED_LIST.cross || []),
  ]),
).sort((a, b) => a.localeCompare(b));

const parentOptions = [...new Set([...BREED_LIST.small, ...BREED_LIST.medium, ...BREED_LIST.large])].sort();
function isCross(dog) {
  const breed = dog.breed === "__other__" ? dog.customBreed : dog.breed;
  return breed.trim().toLowerCase() === "cross breed";
}
function selectedParents(dog) {
  return [...new Set(dog.parents || [])].filter(breed => parentOptions.includes(breed));
}
async function photoData(file) {
  const jpeg = await prepareDogPhoto(file);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(jpeg);
  });
}

const MONTHS = [
  ["01", "January"], ["02", "February"], ["03", "March"], ["04", "April"],
  ["05", "May"], ["06", "June"], ["07", "July"], ["08", "August"],
  ["09", "September"], ["10", "October"], ["11", "November"], ["12", "December"],
];

const CURRENT_YEAR = new Date().getFullYear();
// Dogs live ~20 years; offer a generous range back from this year.
const YEARS = Array.from({ length: 26 }, (_, i) => String(CURRENT_YEAR - i));

// The pending shell created by create_pending_customer carries placeholder
// name/surname values ("New member" / "Pending <number>") so the onboarding
// form must treat them as empty rather than pre-filling them.
function realName(value) {
  const v = (value || "").trim();
  return v === "New member" ? "" : v;
}
function realSurname(value) {
  const v = (value || "").trim();
  return /^Pending\b/i.test(v) ? "" : v;
}

function blankDog() {
  return {
    draftId: randomUuid(),
    name: "",
    breed: "",
    customBreed: "",
    sex: "",
    dobMonth: "",
    dobYear: "",
    alerts: [],
    groomNotes: "",
    microchip: "",
    neutered: "", // "" | "yes" | "no"
    vet: "",
    colour: "",
    // Optional dog details are shown up-front rather than hidden behind a
    // disclosure — new customers shouldn't have to hunt for them.
    showOptional: true,
  };
}

// "Not sure" in the birth year list. A rescue dog of unknown age can still sign
// up; the birth date is then saved as empty, never guessed. It is offered on
// the year only: everything that reads a birth date expects "YYYY-MM", so a
// known year with an unknown month cannot be stored without inventing a month,
// and it must never be dropped silently either.
const DOB_UNKNOWN = "unknown";

function dobKnown(d) {
  return Boolean(d.dobYear && d.dobMonth && d.dobYear !== DOB_UNKNOWN);
}

/** Which required dog details are still missing, in the order they appear. */
function missingDogFields(d) {
  const breed = d.breed === "__other__" ? d.customBreed.trim() : d.breed.trim();
  const missing = [];
  if (!d.name.trim()) missing.push("name");
  if (!breed) missing.push("breed");
  if (isCross(d) && selectedParents(d).length < 2 && !(d.photo && DOG_SIZES.includes(d.estimate))) {
    missing.push("two breeds or a photo and estimated size");
  }
  if (!d.sex) missing.push("sex");
  // A year of "Not sure" answers the whole question; otherwise both are needed.
  if (d.dobYear !== DOB_UNKNOWN) {
    if (!d.dobMonth) missing.push("birth month");
    if (!d.dobYear) missing.push("birth year");
  }
  return missing;
}

function dogReady(d) {
  return missingDogFields(d).length === 0;
}

/**
 * Multi-step self-signup onboarding ("Join the Pack"), shown to a pending
 * customer (approved_at NULL, not yet submitted) after they've set a password.
 *
 * Step 1 — about you: first name, surname, the read-only verified phone,
 *   address (shared AddressPicker), email, and policy agreement. All required.
 * Step 2 — your dog(s): one required, "Add another dog" for more. Mandatory
 *   per dog: name, breed, sex, month & year of birth. Optional extras behind a
 *   disclosure. A cross breed requires parent breeds or a photo and size estimate.
 *
 * Submitting calls submit_customer_signup(), which writes everything + a staff
 * review to-do atomically and flips the customer into the "pending" state.
 */
export function JoinThePackOnboarding({ humanRecord, onComplete, onSignOut }) {
  const toast = useToast();
  const onboarding = useCustomerOnboardingActions();

  // Persist the in-progress signup to localStorage so leaving the page (back
  // button, refresh, tab close) doesn't wipe everything the customer typed.
  const draftKey = `sdb:draft:signup:${humanRecord?.id ?? "anon"}`;
  const { restored, save: saveDraft, clear: clearDraft } = useDraftPersistence(draftKey);

  const [step, setStep] = useState(() => restored?.step ?? 1);

  // Owner. The phone is already verified (it's how they got here) and is
  // shown read-only — it's the username they sign in with.
  const verifiedPhone = humanRecord?.phone || "";
  // create_pending_customer seeds a unique placeholder (name "New member",
  // surname "Pending <number>") to satisfy the NOT NULL / unique(name,
  // surname) constraints. Never prefill the form with that placeholder —
  // the boxes should start empty so the customer types their real name.
  const [name, setName] = useState(() => restored?.name ?? realName(humanRecord?.name));
  const [surname, setSurname] = useState(() => restored?.surname ?? realSurname(humanRecord?.surname));
  const [email, setEmail] = useState(() => restored?.email ?? "");
  const [addr, setAddr] = useState(
    () => restored?.addr ?? { ready: false, address: null, postcode: null, keepingExisting: false },
  );
  const [policiesAccepted, setPoliciesAccepted] = useState(() => restored?.policiesAccepted ?? false);
  // "Where did you hear about us?" — optional, but picking "Other" requires the
  // free-text box. Old drafts won't have these keys; default to empty so they
  // don't break.
  const [heardAboutUs, setHeardAboutUs] = useState(() => restored?.heardAboutUs ?? "");
  const [heardAboutUsOther, setHeardAboutUsOther] = useState(() => restored?.heardAboutUsOther ?? "");

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const referralOtherSelected = heardAboutUs === REFERRAL_SOURCE_OTHER;
  const referralValid = !referralOtherSelected || heardAboutUsOther.trim() !== "";

  // Dogs
  const [dogs, setDogs] = useState(() => restored?.dogs?.map(d => ({ ...blankDog(), ...d })) ?? [blankDog()]);

  // A previously-resolved address reappears as a confirmable "keep this
  // address" card via AddressPicker's existingAddress prop.
  const existingAddressForPicker =
    restored?.addr?.address || humanRecord?.address?.trim() || "";

  // Save a snapshot whenever any field changes.
  useEffect(() => {
    saveDraft({ step, name, surname, email, addr, policiesAccepted, heardAboutUs, heardAboutUsOther, dogs: dogs.map(d => ({ ...d, photo: undefined })) });
  }, [saveDraft, step, name, surname, email, addr, policiesAccepted, heardAboutUs, heardAboutUsOther, dogs]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showValidation, setShowValidation] = useState(false);

  const step1Valid =
    // Real name, not just non-empty — "?" / "n/a" would create an
    // unfindable customer record (same rule as the staff forms).
    isRealPersonName(name) &&
    surname.trim() !== "" &&
    emailValid &&
    addr.ready &&
    referralValid &&
    policiesAccepted;
  const dogsValid = dogs.length > 0 && dogs.every(dogReady);
  // One line naming what is missing, so a greyed-out button is never a mystery.
  // With more than one dog, each gap is named against its dog.
  const stillNeeded = dogs
    .map((d, i) => {
      const missing = missingDogFields(d);
      if (missing.length === 0) return null;
      if (dogs.length === 1) return missing.join(", ");
      const label = d.name.trim() || `dog ${i + 1}`;
      return `${label}: ${missing.join(", ")}`;
    })
    .filter(Boolean)
    .join("; ");
  const ownerErrors = {
    name: !isRealPersonName(name) ? "Enter your first name." : null,
    surname: !surname.trim() ? "Enter your surname." : null,
    address: !addr.ready ? "Select your address or enter it manually." : null,
    email: !emailValid ? "Enter a valid email address." : null,
    referral: !referralValid ? "Tell us where you heard about us, or choose another option." : null,
    policies: !policiesAccepted ? "Please agree to the policies before continuing." : null,
  };
  const fieldError = (field) => showValidation && ownerErrors[field];

  function updateDog(index, patch) {
    setDogs((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  }
  function addDog() {
    setDogs((prev) => [...prev, blankDog()]);
  }
  function removeDog(index) {
    setDogs((prev) => prev.filter((_, i) => i !== index));
  }
  function toggleAlert(index, label) {
    setDogs((prev) =>
      prev.map((d, i) => {
        if (i !== index) return d;
        const has = d.alerts.includes(label);
        return { ...d, alerts: has ? d.alerts.filter((a) => a !== label) : [...d.alerts, label] };
      }),
    );
  }

  async function handleSubmit() {
    if (!step1Valid || !dogsValid || !onboarding.connected) return;
    setSaving(true);
    setError(null);

    // "Other" stores the typed text; any other choice stores the label; no
    // selection stores nothing (the RPC nullifs an empty string).
    const heardAboutUsValue = referralOtherSelected
      ? heardAboutUsOther.trim()
      : heardAboutUs;

    const owner = {
      name: name.trim(),
      surname: surname.trim(),
      address: addr.address || humanRecord?.address?.trim() || "",
      postcode: addr.postcode,
      email: email.trim(),
      // Reminders default on — they just signed up and gave us their number.
      sms: true,
      whatsapp: true,
      heard_about_us: heardAboutUsValue || null,
      policies_version: POLICIES_VERSION,
    };

    let dogPayload;
    try {
      dogPayload = await Promise.all(dogs.map(async (d) => {
        const breed = d.breed === "__other__" ? d.customBreed.trim() : d.breed.trim();
        const parents = selectedParents(d);
        const needsPhoto = isCross(d) && parents.length < 2;
        return {
          name: d.name.trim(),
          breed,
          sex: d.sex || null,
          dob: dobKnown(d) ? `${d.dobYear}-${d.dobMonth}` : null,
          ...(isCross(d) && { parents, signup_photo: needsPhoto ? await photoData(d.photo) : null }),
          size: needsPhoto ? d.estimate : getSizeForBreed(breed) || null,
          microchip: d.microchip.trim() || null,
          neutered: d.neutered === "yes" ? true : d.neutered === "no" ? false : null,
          vet: d.vet.trim() || null,
          colour: d.colour.trim() || null,
          groom_notes: d.groomNotes.trim() || null,
          alerts: d.alerts,
        };
      }));
    } catch (err) {
      setSaving(false);
      setError(friendlyDogPhotoError(err));
      return;
    }

    const { data, error: err } = await onboarding.submitSignup({ owner, dogs: dogPayload });
    setSaving(false);
    if (err) {
      // Never surface the raw signup RPC / DB error to the customer.
      setError(friendlySaveError(err, "We couldn't save your details just now. Please try again, or message us if it keeps happening."));
      return;
    }
    clearDraft();
    // A name that matched an existing customer is saved as a claim on that
    // record (staff link it) — the hold screen that follows explains this;
    // the toast just sets the expectation.
    toast.show(signupSavedToast(claimsExistingFromSignupResult(data)), "success");
    await onComplete?.();
  }

  return (
    <CenteredScreen fontClassName="font-['Montserrat',sans-serif]">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step === 1) {
            if (step1Valid) {
              setShowValidation(false);
              setStep(2);
            } else {
              setShowValidation(true);
              const selectors = {
                name: '[aria-label="First name"]',
                surname: '[aria-label="Surname"]',
                address: '#signup-address textarea, #signup-address select, #signup-address input',
                email: '[aria-label="Email address"]',
                referral: '[aria-label="Tell us where you heard about us"]',
                policies: 'input[type="checkbox"]',
              };
              const firstInvalid = Object.keys(ownerErrors).find((field) => ownerErrors[field]);
              e.currentTarget.querySelector(selectors[firstInvalid])?.focus();
            }
          } else {
            handleSubmit();
          }
        }}
        className="w-full max-w-[520px] bg-white p-7 rounded-2xl border border-slate-200 shadow-sm"
      >
        <div className="text-center mb-5">
          <PawPrint size={32} className="text-brand-ink mx-auto mb-2" aria-hidden="true" />
          <h1 className="text-xl font-bold text-brand-ink font-display">
            {step === 1 ? "About you" : "About your dog"}
          </h1>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            {step === 1
              ? "Tell us who you are and where you are. Step 1 of 2."
              : "Add each of your dogs. Step 2 of 2."}
          </p>
        </div>

        {step === 1 && (
          <>
            {showValidation && !step1Valid && (
              <div role="alert" className="portal-alert portal-alert--error mb-4 text-body">
                Please check the highlighted details below before continuing.
              </div>
            )}
            <fieldset className="mb-5">
              <legend className="text-body font-semibold text-[var(--color-ink)] mb-2">Your name (required)</legend>
              <div className="flex gap-2">
                <Input
                  aria-label="First name"
                  aria-required="true"
                  aria-invalid={Boolean(fieldError("name"))}
                  aria-describedby={fieldError("name") ? "signup-name-error" : undefined}
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First name"
                  surface="paper" size="portal"
                />
                <Input
                  aria-label="Surname"
                  aria-required="true"
                  aria-invalid={Boolean(fieldError("surname"))}
                  aria-describedby={fieldError("surname") ? "signup-surname-error" : undefined}
                  autoComplete="family-name"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="Surname"
                  surface="paper" size="portal"
                />
              </div>
              {fieldError("name") && <p id="signup-name-error" className="text-body text-brand-coral mt-1.5">{ownerErrors.name}</p>}
              {fieldError("surname") && <p id="signup-surname-error" className="text-body text-brand-coral mt-1.5">{ownerErrors.surname}</p>}
            </fieldset>

            <fieldset className="mb-5">
              <legend className="text-body font-semibold text-[var(--color-ink)] mb-2">Mobile number</legend>
              <input
                aria-label="Mobile number (verified)"
                type="tel"
                value={formatPhoneForDisplay(verifiedPhone) || verifiedPhone}
                readOnly
                tabIndex={-1}
                className="portal-input w-full bg-sd-cloud-tint text-slate-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Verified by text — this is the number you&apos;ll sign in with.
              </p>
            </fieldset>

            <fieldset id="signup-address" className="mb-5">
              <legend className="text-body font-semibold text-[var(--color-ink)] mb-2">Your address (required)</legend>
              <AddressPicker
                existingAddress={existingAddressForPicker}
                existingPostcode={humanRecord?.postcode}
                initialValue={addr}
                validationErrorId={fieldError("address") ? "signup-address-error" : undefined}
                onChange={setAddr}
              />
              {fieldError("address") && <p id="signup-address-error" className="text-body text-brand-coral mt-1.5">{ownerErrors.address}</p>}
            </fieldset>

            <fieldset className="mb-5">
              <legend className="text-body font-semibold text-[var(--color-ink)] mb-2">Email address (required)</legend>
              <Input
                aria-label="Email address"
                aria-required="true"
                aria-invalid={Boolean(fieldError("email"))}
                aria-describedby={fieldError("email") ? "signup-email-error" : undefined}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                surface="paper" size="portal" className="w-full"
              />
              {fieldError("email") && <p id="signup-email-error" className="text-body text-brand-coral mt-1.5">{ownerErrors.email}</p>}
            </fieldset>

            <fieldset className="mb-5">
              <legend className="text-body font-semibold text-[var(--color-ink)] mb-2">
                Where did you hear about us?
              </legend>
              <Select
                aria-label="Where did you hear about us?"
                value={heardAboutUs}
                onChange={(e) => setHeardAboutUs(e.target.value)}
                surface="paper" size="portal" className="w-full"
              >
                <option value="">Choose one (optional)</option>
                {REFERRAL_SOURCES.map((source) => (
                  <option key={source} value={source}>{source}</option>
                ))}
              </Select>
              {referralOtherSelected && (
                <Input
                  aria-label="Tell us where you heard about us"
                  aria-required="true"
                  aria-invalid={Boolean(fieldError("referral"))}
                  aria-describedby={fieldError("referral") ? "signup-referral-error" : undefined}
                  value={heardAboutUsOther}
                  onChange={(e) => setHeardAboutUsOther(e.target.value)}
                  placeholder="Tell us where…"
                  surface="paper" size="portal" className="w-full mt-2"
                />
              )}
              {fieldError("referral") && <p id="signup-referral-error" className="text-body text-brand-coral mt-1.5">{ownerErrors.referral}</p>}
            </fieldset>

            <p className="text-body text-[var(--color-ink-muted)] leading-relaxed mb-3" data-testid="essential-messages-notice">
              {ESSENTIAL_MESSAGES_NOTICE}
            </p>

            <label className="flex items-start gap-2.5 mb-4 cursor-pointer select-none">
              <input
                type="checkbox"
                aria-required="true"
                aria-invalid={Boolean(fieldError("policies"))}
                aria-describedby={fieldError("policies") ? "signup-policies-error" : undefined}
                checked={policiesAccepted}
                onChange={(e) => setPoliciesAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-brand-ink shrink-0"
              />
              <span className="text-body text-[var(--color-ink)] leading-relaxed">
                I agree to Smarter Dog&apos;s{" "}
                <a href={SALON_TERMS_URL} target="_blank" rel="noopener noreferrer" className="text-brand-ink font-semibold underline">Terms</a>,{" "}
                <a href={SALON_MATTED_COAT_POLICY_URL} target="_blank" rel="noopener noreferrer" className="text-brand-ink font-semibold underline">Matted Coat Policy</a>{" "}
                and{" "}
                <a href={SALON_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="text-brand-ink font-semibold underline">Privacy Policy</a>.
              </span>
            </label>
            {fieldError("policies") && <p id="signup-policies-error" className="text-body text-brand-coral mb-3">{ownerErrors.policies}</p>}

            <button type="submit" className="portal-btn portal-btn--cta w-full">
              Continue
            </button>
          </>
        )}

        {step === 2 && (
          <>
            {dogs.map((dog, i) => (
              <div key={dog.draftId} className="mb-4 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-body font-semibold text-[var(--color-ink)]">
                    Dog {i + 1}
                  </span>
                  {dogs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDog(i)}
                      className="text-slate-400 hover:text-brand-coral bg-transparent border-none cursor-pointer p-1 inline-flex items-center gap-1 text-xs font-semibold"
                      aria-label={`Remove dog ${i + 1}`}
                    >
                      <Trash2 size={14} aria-hidden="true" /> Remove
                    </button>
                  )}
                </div>

                <Input
                  aria-label="Dog's name"
                  value={dog.name}
                  onChange={(e) => updateDog(i, { name: e.target.value })}
                  placeholder="Dog's name"
                  surface="paper" size="portal" className="w-full mb-2"
                />

                <Select
                  aria-label="Breed"
                  value={dog.breed}
                  onChange={(e) => updateDog(i, { breed: e.target.value })}
                  surface="paper" size="portal" className="w-full mb-2"
                >
                  <option value="">Select breed</option>
                  {BREED_OPTIONS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                  <option value="__other__">Other / not listed</option>
                </Select>
                {dog.breed === "__other__" && (
                  <Input
                    aria-label="Breed"
                    value={dog.customBreed}
                    onChange={(e) => updateDog(i, { customBreed: e.target.value })}
                    placeholder="Enter breed"
                    surface="paper" size="portal" className="w-full mb-2"
                  />
                )}

                {isCross(dog) && <fieldset className="mb-3 grid gap-2">
                  <legend>Select at least two breeds, or provide a photo and estimated size.</legend>
                  <Select aria-label="Add a breed to the mix" value="" onChange={e => updateDog(i, { parents: [...selectedParents(dog), e.target.value] })}>
                    <option value="">Add a breed</option>
                    {parentOptions.filter(b => !selectedParents(dog).includes(b)).map(b => <option key={b}>{b}</option>)}
                  </Select>
                  {selectedParents(dog).map(b => <Button variant="ghost" size="sm" type="button" key={b} aria-label={`Remove ${b}`} onClick={() => updateDog(i, { parents: selectedParents(dog).filter(p => p !== b) })}>{b} ×</Button>)}
                  {selectedParents(dog).length < 2 && <>
                    <label>Dog photograph <input type="file" accept="image/*" onChange={e => updateDog(i, { photo: e.target.files?.[0] })} /></label>
                    {dog.photo && <span>{dog.photo.name}</span>}
                    <Select aria-label="Estimated size" value={dog.estimate || ""} onChange={e => updateDog(i, { estimate: e.target.value })}>
                      <option value="">Choose estimated size</option>
                      {DOG_SIZES.map(size => <option value={size} key={size}>{size}</option>)}
                    </Select>
                  </>}
                </fieldset>}

                <div className="flex gap-2 mb-2">
                  <Select
                    aria-label="Sex"
                    value={dog.sex}
                    onChange={(e) => updateDog(i, { sex: e.target.value })}
                    surface="paper" size="portal" className="flex-1"
                  >
                    <option value="">Sex</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </Select>
                  <Select
                    aria-label="Birth month"
                    value={dog.dobMonth}
                    onChange={(e) => updateDog(i, { dobMonth: e.target.value })}
                    disabled={dog.dobYear === DOB_UNKNOWN}
                    surface="paper" size="portal" className="flex-1"
                  >
                    <option value="">Birth month</option>
                    {MONTHS.map(([v, label]) => (
                      <option key={v} value={v}>{label}</option>
                    ))}
                  </Select>
                  <Select
                    aria-label="Birth year"
                    value={dog.dobYear}
                    onChange={(e) => updateDog(i, e.target.value === DOB_UNKNOWN
                      ? { dobYear: DOB_UNKNOWN, dobMonth: "" }
                      : { dobYear: e.target.value })}
                    surface="paper" size="portal" className="flex-1"
                  >
                    <option value="">Year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                    <option value={DOB_UNKNOWN}>Not sure</option>
                  </Select>
                </div>

                <button
                  type="button"
                  onClick={() => updateDog(i, { showOptional: !dog.showOptional })}
                  className="inline-flex items-center gap-1 text-body text-brand-ink font-semibold bg-transparent border-none p-0 cursor-pointer mt-1"
                >
                  {dog.showOptional ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
                  Add more about {dog.name.trim() || "your dog"} (optional)
                </button>

                {dog.showOptional && (
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <Input
                        aria-label="Colour / markings"
                        value={dog.colour}
                        onChange={(e) => updateDog(i, { colour: e.target.value })}
                        placeholder="Colour / markings"
                        surface="paper" size="portal" className="flex-1"
                      />
                      <Select
                        aria-label="Neutered"
                        value={dog.neutered}
                        onChange={(e) => updateDog(i, { neutered: e.target.value })}
                        surface="paper" size="portal" className="flex-1"
                      >
                        <option value="">Neutered?</option>
                        <option value="yes">Neutered</option>
                        <option value="no">Not neutered</option>
                      </Select>
                    </div>
                    <Input
                      aria-label="Microchip number"
                      value={dog.microchip}
                      onChange={(e) => updateDog(i, { microchip: e.target.value })}
                      placeholder="Microchip number"
                      surface="paper" size="portal" className="w-full"
                    />
                    <Input
                      aria-label="Vet"
                      value={dog.vet}
                      onChange={(e) => updateDog(i, { vet: e.target.value })}
                      placeholder="Your vet (practice name)"
                      surface="paper" size="portal" className="w-full"
                    />
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block mb-1">
                        Anything we should know?
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {ALERT_OPTIONS.map((opt) => {
                          const active = dog.alerts.includes(opt.label);
                          return (
                            <button
                              type="button"
                              key={opt.label}
                              onClick={() => toggleAlert(i, opt.label)}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer ${
                                active
                                  ? "bg-brand-ink text-white border-brand-ink"
                                  : "bg-white text-slate-600 border-slate-200"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <Textarea
                      aria-label="Grooming notes"
                      value={dog.groomNotes}
                      onChange={(e) => updateDog(i, { groomNotes: e.target.value })}
                      placeholder="Grooming notes (e.g. teddy bear cut, short on ears)"
                      rows={2}
                      surface="paper" size="portal" className="w-full resize-y"
                    />
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addDog}
              className="inline-flex items-center gap-1.5 text-body text-brand-ink font-semibold bg-transparent border-none p-0 cursor-pointer mb-4"
            >
              <Plus size={16} aria-hidden="true" /> Add another dog
            </button>

            {error && (
              <div role="alert" className="portal-alert portal-alert--error mb-3 text-body">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="portal-btn portal-btn--secondary flex-1"
              >
                Back
              </button>
              <button
                type="submit"
                className="portal-btn portal-btn--cta flex-[2]"
                disabled={!dogsValid || saving}
                aria-describedby={stillNeeded ? "join-dogs-still-needed" : undefined}
              >
                {saving ? "Sending…" : "Finish sign-up"}
              </button>
            </div>
            {stillNeeded && (
              <p id="join-dogs-still-needed" role="status" className="text-body text-slate-600 mt-2 text-center">
                Still needed: {stillNeeded}
              </p>
            )}
          </>
        )}

        <button
          type="button"
          onClick={onSignOut}
          className="block mx-auto mt-3 text-body text-slate-500 bg-transparent border-none cursor-pointer font-semibold"
        >
          Sign out
        </button>
      </form>
    </CenteredScreen>
  );
}
