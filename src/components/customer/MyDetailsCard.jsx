import { cardAnim } from "./dashboardConstants.js";
import { Check, User, Pencil, X } from "lucide-react";
import { formatPhoneForDisplay } from "../../utils/phone.js";
import { AddressPicker } from "./onboarding/AddressPicker.jsx";
import { Input } from "../ui/index.js";

// One edit pattern across the portal: a small "Edit" button at the top right
// of the thing it edits (this card's header, each dog's row). An empty value
// reads "Not added" — the card's Edit button is how it gets added, so there is
// no second, row-level control to learn.
function DetailRow({ label, value, editing, editor, stackWhenEditing = false }) {
  const stacked = editing && stackWhenEditing;
  return (
    <div className={`portal-detail-row${stacked ? " portal-detail-row--stacked" : ""}`}>
      <span className="portal-detail-label">{label}</span>
      {editing ? (
        <div className={stacked ? "w-full" : "flex-1 ml-3"}>{editor}</div>
      ) : value ? (
        <span className="portal-detail-value">{value}</span>
      ) : (
        <span className="portal-detail-value portal-detail-value--empty">Not added</span>
      )}
    </div>
  );
}

export function MyDetailsCard({
  editing,
  setEditing,
  saving,
  saveError,
  details,
  setDetails,
  humanRecord,
  savedAddress = "",
  savedPostcode = null,
  onAddressChange,
  onSave,
  onCancel,
}) {
  const fullName = `${details.name} ${details.surname}`.trim();
  const startEdit = () => setEditing(true);

  return (
    <div className={`portal-card${editing ? " portal-card--static" : ""}`} style={cardAnim(0.05)}>
      <div className="portal-card-header">
        <span className="portal-card-iconbadge portal-card-iconbadge--sky">
          <User size={18} aria-hidden="true" />
        </span>
        <h2 className="portal-card-title">My details</h2>
        {!editing && (
          <button
            type="button"
            className="portal-btn portal-btn--ghost portal-btn--small"
            onClick={startEdit}
            aria-label="Edit details"
          >
            <Pencil size={12} aria-hidden="true" />
            Edit
          </button>
        )}
      </div>

      <div className="flex-1">
        <DetailRow
          label="Name"
          stackWhenEditing
          value={fullName}
          editing={editing}
          editor={
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2">
              <Input
                aria-label="First name"
                autoComplete="given-name"
                value={details.name}
                onChange={e => setDetails(d => ({ ...d, name: e.target.value }))}
                placeholder="First name"
                surface="paper" size="portal"
              />
              <Input
                aria-label="Surname"
                autoComplete="family-name"
                value={details.surname}
                onChange={e => setDetails(d => ({ ...d, surname: e.target.value }))}
                placeholder="Surname"
                surface="paper" size="portal"
              />
            </div>
          }
          addPrompt="Add name"
          onAdd={startEdit}
        />

        <DetailRow
          label="Address"
          value={details.address}
          editing={editing}
          stackWhenEditing
          editor={
            // The same picker as sign-up, so the address and its postcode are
            // chosen — and saved — together. It opens on the saved address; a
            // restored draft whose address OR postcode differs reopens in
            // manual entry, or the picker would report the saved postcode and
            // quietly undo a postcode-only correction.
            <AddressPicker
              existingAddress={savedAddress}
              existingPostcode={savedPostcode ?? ""}
              initialValue={
                details.address &&
                (details.address !== savedAddress ||
                  (details.postcode ?? null) !== (savedPostcode ?? null))
                  ? { address: details.address, postcode: details.postcode ?? "", keepingExisting: false }
                  : undefined
              }
              onChange={onAddressChange}
            />
          }
          addPrompt="Add address"
          onAdd={startEdit}
        />

        <DetailRow
          label="Email"
          stackWhenEditing
          value={details.email}
          editing={editing}
          editor={
            <Input
              type="email"
              aria-label="Email address"
              autoComplete="email"
              value={details.email}
              onChange={e => setDetails(d => ({ ...d, email: e.target.value }))}
              placeholder="you@example.com"
              surface="paper" size="portal"
            />
          }
          addPrompt="Add email"
          onAdd={startEdit}
        />

        <DetailRow
          label="Mobile"
          value={formatPhoneForDisplay(humanRecord?.phone) || ""}
          editing={false}
        />

        {/* The same single switch staff see on the profile (humans.whatsapp):
            WhatsApp, or text. Everyone can be texted either way. */}
        {editing && (
          <div className="portal-detail-row portal-detail-row--stacked">
            <span className="portal-detail-label" id="portal-preferred-contact">Preferred contact</span>
            <div role="radiogroup" aria-labelledby="portal-preferred-contact" className="grid grid-cols-2 rounded-full bg-slate-200 p-0.5">
              {[
                { label: "WhatsApp", value: true },
                { label: "Text (SMS)", value: false },
              ].map((option) => {
                const active = !!details.whatsapp === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`inline-flex items-center justify-center gap-1 min-h-11 px-1 rounded-full border-none cursor-pointer text-sm font-semibold font-[inherit] transition-colors ${active ? "bg-brand-cyan text-white" : "bg-transparent text-slate-600"}`}
                    onClick={() => setDetails(d => ({ ...d, whatsapp: option.value }))}
                  >
                    {active && <Check size={15} aria-hidden="true" />}
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {editing && (
          <>
            <div className="portal-detail-row">
              <span className="portal-detail-label">Facebook</span>
              <Input aria-label="Facebook profile URL" value={details.fb} onChange={e => setDetails(d => ({ ...d, fb: e.target.value }))} placeholder="facebook.com/..."
                surface="paper" size="portal" className="flex-1 ml-3 text-right" />
            </div>
            <div className="portal-detail-row">
              <span className="portal-detail-label">Instagram</span>
              <Input aria-label="Instagram handle" value={details.insta} onChange={e => setDetails(d => ({ ...d, insta: e.target.value }))} placeholder="@handle"
                surface="paper" size="portal" className="flex-1 ml-3 text-right" />
            </div>
            <div className="portal-detail-row">
              <span className="portal-detail-label">TikTok</span>
              <Input aria-label="TikTok handle" value={details.tiktok} onChange={e => setDetails(d => ({ ...d, tiktok: e.target.value }))} placeholder="@handle"
                surface="paper" size="portal" className="flex-1 ml-3 text-right" />
            </div>
          </>
        )}
      </div>

      {editing && saveError && (
        <div role="alert" className="portal-alert portal-alert--error mb-3 text-body">
          {saveError}
        </div>
      )}

      {editing && (
        <div className="portal-card-bottom-action">
          <div className="flex gap-2">
            <button
              type="button"
              className="portal-btn portal-btn--primary flex-1"
              onClick={onSave}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              className="portal-btn portal-btn--ghost"
              onClick={onCancel}
            >
              <X size={14} aria-hidden="true" />
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
