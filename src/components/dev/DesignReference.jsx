// src/components/dev/DesignReference.jsx
//
// The one page to approve the calm visual refresh from. Every specimen is the real
// shared component, and the switch at the top flips the whole page between the calm
// look and what screens use today. Shown at /staff/dev/ui in development only.
import { useEffect, useRef, useState } from "react";
import { Bell, Calendar, Camera, Check, Clock, Dog, House, MapPin, MessageCircle, Pencil, Plus, Scissors, Search, Settings, Trash2, User, X } from "lucide-react";
import { ToastProvider, useToast } from "../../contexts/ToastContext.jsx";
import { useCalmLook } from "../../hooks/useCalmLook.js";
import { Badge, BookingStatusBadge, Button, Card, EmptyState, Field, IconButton, Input, ListGroup, ListRow, ListSkeleton, SegmentedControl, Select, Sheet, SizeDot, Textarea, ToggleChip } from "../ui";

const COLOURS = [
  ["Paper", "bg-brand-paper", "Every page background"],
  ["Card", "bg-white", "Anything that holds content"],
  ["Charcoal", "bg-brand-ink", "Text and strong buttons. 14.5:1 on paper"],
  ["Booking yellow", "bg-brand-yellow", "The lead action only. Charcoal on it is 10.9:1"],
  ["Blue", "bg-brand-cyan", "Links and what is selected. 5.4:1 on paper"],
  ["Sky tint", "bg-sd-sky-tint", "Behind a selected item"],
  ["Coral", "bg-brand-coral-dark", "Destructive actions and errors"],
];

const NEUTRALS = ["bg-slate-50", "bg-slate-100", "bg-slate-200", "bg-slate-300", "bg-slate-400", "bg-slate-500", "bg-slate-600", "bg-slate-700", "bg-slate-800"];

const TYPE = [
  ["font-display text-3xl font-semibold tracking-tight", "Come scruffy. Leave gorgeous.", "34 / Poppins 600", "One hero line on a page"],
  ["font-display text-display font-semibold tracking-tight", "Your next groom", "28 / Poppins 600", "Page title and large figures"],
  ["font-display text-xl font-semibold", "Wednesday 6 January", "22 / Poppins 600", "Section and sheet titles"],
  ["text-title", "Biscuit · Full Groom", "17 / System 600", "Row titles, lead button, form fields"],
  ["text-body", "Please ring the doorbell when you arrive.", "15 / System 400", "Everything you read"],
  ["text-caption text-ink-muted", "Booked on 22 December", "13 / System 400", "Dates, hints and badges. Nothing is smaller"],
];

const SPACES = [["4", "w-1"], ["8", "w-2"], ["12", "w-3"], ["16", "w-4"], ["24", "w-6"], ["32", "w-8"], ["48", "w-12"], ["64", "w-16"]];
const RADII = [["Field", "12", "rounded-control"], ["Tile", "14", "rounded-tile"], ["Card", "20", "rounded-card"], ["Sheet", "28", "rounded-modal-sheet"], ["Button", "Full", "rounded-full"]];
const SHADOWS = [["Resting", "Cards on the page", "shadow-card-resting"], ["Raised", "Menus, a card under the pointer", "shadow-elevated"], ["Overlay", "Sheets and dialogs", "shadow-modal-shell"]];
const ICONS = [["Booking", Calendar], ["Time", Clock], ["Service", Scissors], ["Dog", Dog], ["Customer", User], ["Message", MessageCircle], ["Place", MapPin], ["Home", House], ["Photo", Camera], ["Alert", Bell], ["Search", Search], ["Edit", Pencil], ["Add", Plus], ["Done", Check], ["Close", X], ["Delete", Trash2], ["Settings", Settings]];
const STATUSES = ["Booked", "Arrived", "Ready for collection", "Completed", "No-show"];

function Section({ title, note, children }) {
  return (
    <section className="border-t border-slate-300 py-12">
      <h2 className="m-0 font-display text-display font-semibold tracking-tight">{title}</h2>
      {note && <p className="mt-2 mb-0 max-w-[60ch] text-body text-ink-muted">{note}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

// Prints the value the browser actually painted, so the page cannot drift from the tokens.
function Swatch({ name, cls }) {
  const box = useRef(null);
  const [hex, setHex] = useState("");
  useEffect(() => {
    const channels = getComputedStyle(box.current).backgroundColor.match(/\d+/g) ?? [];
    setHex(channels.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase());
  }, []);
  return (
    <>
      <div ref={box} className={`h-20 rounded-card border border-slate-200 ${cls}`} />
      <p className="mt-3 mb-0 text-title">{name}</p>
      <p className="m-0 text-caption text-ink-muted">#{hex}</p>
    </>
  );
}

function Label({ children }) {
  return <p className="mt-0 mb-3 text-caption font-semibold text-ink-muted">{children}</p>;
}

function Motion() {
  const [moved, setMoved] = useState(false);
  const speeds = [
    ["Press and colour", "150ms", "duration-[var(--duration-fast)]"],
    ["Show and hide", "200ms", "duration-[var(--duration-base)]"],
    ["Slide, settled spring", "300ms", "duration-[var(--duration-slow)] ease-spring"],
  ];
  return (
    <Card>
      <div className="grid gap-5">
        {speeds.map(([name, time, cls]) => (
          <div key={name} className="grid items-center gap-2 sm:grid-cols-[14rem_1fr]">
            <span className="text-body">{name} <span className="text-ink-muted">{time}</span></span>
            <span className="block rounded-full bg-slate-100 p-1">
              <span className={`flex w-full motion-safe:transition-transform ${cls} ${moved ? "translate-x-[calc(100%-2rem)]" : ""}`}>
                <span className="size-8 rounded-full bg-brand-cyan" />
              </span>
            </span>
          </div>
        ))}
      </div>
      <Button variant="ghost" className="mt-6" onClick={() => setMoved((value) => !value)}>Play</Button>
    </Card>
  );
}

function Overlays() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const opener = useRef(null);
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button ref={opener} variant="strong" onClick={() => setOpen(true)}>Open a sheet</Button>
        <Button variant="ghost" onClick={() => toast.show("Coco is ready to go home", "success", () => {})}>Toast with Undo</Button>
        <Button variant="ghost" onClick={() => toast.show("That didn’t save. Check your connection and try again.", "error")}>Error toast</Button>
      </div>
      {open && (
        <Sheet
          title="Cancel this groom?"
          onClose={() => setOpen(false)}
          returnFocusRef={opener}
          footer={
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="ghost" size="lg" onClick={() => setOpen(false)}>Keep it</Button>
              <Button variant="danger" size="lg" onClick={() => setOpen(false)}>Cancel groom</Button>
            </div>
          }
        >
          <p className="m-0 text-base">Biscuit is booked for Wednesday 6 January at 9:00am. You can move the appointment instead.</p>
        </Sheet>
      )}
    </>
  );
}

function Reference() {
  const [look, setLook] = useState("calm");
  const [when, setWhen] = useState("Upcoming");
  const [chip, setChip] = useState(true);
  useCalmLook(look === "calm");

  return (
    <div className="min-h-screen bg-brand-paper font-sans text-ink">
      <main className="mx-auto max-w-5xl px-5 pt-10 pb-24 sm:px-8">
        <header className="grid gap-6 pb-12 sm:grid-cols-[1fr_18rem] sm:items-end">
          <div>
            <h1 className="m-0 font-display text-3xl font-semibold tracking-tight">Smarter Dog design reference</h1>
            <p className="mt-3 mb-0 max-w-[60ch] text-base text-ink-muted">Every piece the refreshed screens will be built from. Switch to Current to see the same pieces in today’s style. Written measurements always describe Calm.</p>
          </div>
          <SegmentedControl label="Look" value={look} onChange={setLook} options={[{ value: "calm", label: "Calm" }, { value: "current", label: "Current" }]} />
        </header>

        <Section title="Colour" note="Paper, white and charcoal do most of the work. Yellow means book, blue means selected, and neither is used for anything else.">
          <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-6 p-0 md:grid-cols-4">
            {COLOURS.map(([name, cls, use]) => (
              <li key={name}>
                <Swatch name={name} cls={cls} />
                <p className="mt-1 mb-0 text-caption text-ink-muted">{use}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Label>Neutrals, for fills, lines and secondary text</Label>
            <div className="flex overflow-hidden rounded-tile">{NEUTRALS.map((cls) => <span key={cls} className={`h-12 flex-1 ${cls}`} />)}</div>
          </div>
        </Section>

        <Section title="Type" note="Six sizes and three weights. Poppins for titles, the device’s own font for everything else. Figures share one width, so times and prices line up.">
          <Card padding="none">
            <div className="divide-y divide-slate-200">
              {TYPE.map(([cls, sample, size, use]) => (
                <div key={size} className="grid gap-2 px-5 py-5 md:grid-cols-[1fr_17rem] md:items-center">
                  <span className={cls}>{sample}</span>
                  <span className="text-caption text-ink-muted">{size}<br />{use}</span>
                </div>
              ))}
            </div>
          </Card>
        </Section>

        <Section title="Space, corners and depth" note="Everything sits on a 4px grid. Corners grow with the size of the surface. Shadows are soft and warm, at three heights.">
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <Label>Space, in px</Label>
              <div className="flex flex-wrap items-end gap-4">
                {SPACES.map(([size, cls]) => (
                  <span key={size} className="grid justify-items-center gap-2 text-caption text-ink-muted"><span className={`h-10 rounded-sm bg-slate-300 ${cls}`} />{size}</span>
                ))}
              </div>
            </div>
            <div>
              <Label>Corners, in px</Label>
              <div className="flex flex-wrap gap-4">
                {RADII.map(([name, size, cls]) => (
                  <span key={name} className="grid gap-2 text-caption text-ink-muted"><span className={`h-14 w-16 border border-slate-400 bg-white ${cls}`} /><span>{name}<br />{size}</span></span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {SHADOWS.map(([name, use, cls]) => (
              <div key={name} className={`rounded-card bg-white p-5 ${cls}`}><p className="m-0 text-title">{name}</p><p className="mt-1 mb-0 text-caption text-ink-muted">{use}</p></div>
            ))}
          </div>
        </Section>

        <Section title="Buttons" note="One yellow button per screen. Buttons press in when touched, and always have at least a 44px target on a touch screen.">
          <div className="grid gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg">Book a groom</Button>
              <Button variant="strong">Confirm</Button>
              <Button variant="ghost">Reschedule</Button>
              <Button variant="quiet">Not now</Button>
              <Button variant="danger">Cancel groom</Button>
              <Button variant="link">See all visits</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button iconLeft={<Plus size={18} aria-hidden="true" />}>Add a dog</Button>
              <Button loading>Booking</Button>
              <Button disabled>Choose a time</Button>
              <Button variant="ghost" disabled>Reschedule</Button>
              <IconButton label="Edit"><Pencil size={18} aria-hidden="true" /></IconButton>
              <IconButton label="Search" variant="ghost"><Search size={18} aria-hidden="true" /></IconButton>
            </div>
          </div>
        </Section>

        <Section title="Fields and choices">
          <Card>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Dog’s name"><Input size="portal" defaultValue="Biscuit" /></Field>
              <Field label="Service">
                <Select size="portal" defaultValue="Full Groom"><option>Full Groom</option><option>Bath & Brush</option><option>Bath & De-shed</option></Select>
              </Field>
              <Field label="Amount to take" error="Use a full stop for pence, for example 4.25."><Input size="portal" inputMode="decimal" defaultValue="4,25" /></Field>
              <Field label="Mobile number" hint="We only message about appointments."><Input size="portal" placeholder="07700 900123" /></Field>
              <Field label="Anything we should know?"><Textarea size="portal" rows={3} placeholder="Nervous of the dryer, for example" /></Field>
              <Field label="Booking reference"><Input size="portal" disabled defaultValue="Added after you book" /></Field>
            </div>
          </Card>
          <div className="mt-6 grid gap-6 md:grid-cols-2 md:items-end">
            <div><Label>One choice from a few</Label><SegmentedControl label="Visits" value={when} onChange={setWhen} options={["Upcoming", "Past", "Cancelled"].map((value) => ({ value, label: value }))} /></div>
            <div><Label>On or off</Label><div className="flex flex-wrap gap-2"><ToggleChip pressed={chip} onClick={() => setChip((value) => !value)}>Flea Bath</ToggleChip><ToggleChip pressed={!chip} onClick={() => setChip((value) => !value)}>Sensitive Shampoo</ToggleChip></div></div>
          </div>
        </Section>

        <Section title="Cards, rows and badges" note="Status and dog-size colours are unchanged. The word or letter is always there too.">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <p className="m-0 text-caption text-ink-muted">Next groom</p>
              <p className="mt-1 mb-0 font-display text-xl font-semibold">Wednesday 6 January, 9:00am</p>
              <p className="mt-3 mb-0 text-body">Biscuit · Full Groom</p>
              <div className="mt-5 flex flex-wrap gap-2"><Button variant="ghost">Reschedule</Button><Button variant="quiet">Add to calendar</Button></div>
            </Card>
            <ListGroup label="Example rows">
              <ListRow icon={<Dog size={24} />} title="Biscuit" detail="Poodle" trailing={<SizeDot size="small" />} onClick={() => {}} />
              <ListRow icon={<Calendar size={24} />} title="Past visits" trailing="12" onClick={() => {}} />
              <ListRow icon={<MapPin size={24} />} title="183 Kings Road" detail="Ashton-under-Lyne, OL6 8HD" />
            </ListGroup>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {STATUSES.map((status) => <BookingStatusBadge key={status} status={status} />)}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>Small</Badge><Badge tone="success">Paid</Badge><Badge tone="warning">Deposit due</Badge><Badge tone="danger">Not sent</Badge><Badge tone="brand" variant="solid">2</Badge>
          </div>
        </Section>

        <Section title="Sheets and toasts" note="Sheets rise from the bottom on a phone and can be swiped down. On larger screens they sit in the middle.">
          <Overlays />
        </Section>

        <Section title="Empty and loading" note="Loading rows take the same shape and height as the real ones, so nothing jumps.">
          <div className="grid gap-6 md:grid-cols-2 md:items-start">
            <Card><EmptyState size="sm" mark="dog" title="No grooms booked" description="Pick a day that suits you and we’ll save the spot." action={<Button>Book a groom</Button>} /></Card>
            <ListSkeleton />
          </div>
        </Section>

        <Section title="Motion" note="Three speeds. When someone asks their device to reduce motion, things change without moving.">
          <Motion />
        </Section>

        <Section title="Icons" note="One set, Lucide, with a slightly finer line. 18px in buttons, 24px in rows.">
          <ul className="m-0 grid list-none grid-cols-4 gap-y-6 p-0 sm:grid-cols-6 md:grid-cols-9">
            {ICONS.map(([name, Icon]) => <li key={name} className="grid justify-items-center gap-2 text-caption text-ink-muted"><Icon size={24} aria-hidden="true" className="text-ink" />{name}</li>)}
          </ul>
        </Section>
      </main>
    </div>
  );
}

export function DesignReference() {
  return <ToastProvider><Reference /></ToastProvider>;
}
