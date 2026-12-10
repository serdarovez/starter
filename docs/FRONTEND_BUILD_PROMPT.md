# Build prompt — "Altyn Minut · Tiz Kömek Digital" (frontend prototype)

> Paste this whole file into your AI coding assistant (or give it to a teammate) as the starting brief.
> It is written to be followed top to bottom. Sections 4–7 are the spec, section 10 is the order of work.

---

## 0. Your role and the goal

You are a senior frontend engineer building a **hackathon prototype** in this repository
(React 19 + TypeScript + Vite 6 + Tailwind CSS 4 are already installed).

- Event: hackathon **"Tiz kömek hyzmatlaryny sanlylaşdyrmak"** (Digitizing emergency medical services),
  Turkmen State Medical University (TDLU), **15 December 2026**.
- Our team builds the **frontend only**. There is no real backend: all state lives in the browser and is
  synced between tabs/devices through a small realtime layer (section 5).
- The judges score (out of 100): benefit to EMS 20 · problem relevance 15 · novelty 15 ·
  technical feasibility & working prototype 15 · usability/accessibility 10 · data security 10 ·
  scalability 10 · presentation 5.
- **Rule 8.4 of the hackathon: features that are not built must not be shown as working.**
  Everything on screen must really work. Anything else goes on a "Geljekde" (future) slide, not in the UI.
- The single most important deliverable is a **reliable 2-minute live demo** (section 9).
  Prefer fewer features that never break over many features that might.

## 1. Product in one paragraph

**Altyn Minut** ("Golden Minute") is a PWA that connects every link of the chain of survival in real time:
the **patient** calls for help in 3 taps (with GPS, triage questions, offline SMS fallback and a
"can't speak" mode); nearby verified **volunteer first responders** (TDLU medical students) are alerted for
life-threatening calls and start CPR before the ambulance arrives; the **dispatcher** gets an explainable
recommendation of the best brigade by medical profile and ETA and confirms it in one click; the **brigade**
has separate **driver** and **medic** screens (the driver never sees clinical data) and the medic fills a
digital call card with vital signs; the right **hospital** (chosen by its live capabilities: cardiology,
CT, trauma, pediatrics, maternity) receives a pre-alert, updates as vitals arrive, and answers
"Taýýar, garaşýarys ✓". An **analytics** view shows response-time metrics.

The platform is **decision support only**: it never diagnoses or prescribes; every key decision is confirmed
by the dispatcher or medical staff. Show that sentence in the UI footer of the dispatcher and medic screens.

## 2. Hard constraints

1. **Synthetic data only.** Fictional names, fictional hospitals ("1-nji Köpugurly hassahana", etc.),
   no real patient data anywhere.
2. **Language:** Turkmen is the default UI language, with a TK / RU switch. Every user-visible string comes
   from `src/i18n/tk.ts` and `src/i18n/ru.ts` (typed dictionary, same keys). No hard-coded UI strings.
   A Turkmen-speaking teammate will proofread all strings.
3. **No diagnosis wording.** Use "Ileri tutma derejesi" (priority level), "Maslahat" (recommendation),
   "Karar dispetçeriňki" (the dispatcher decides). Never "diagnoz".
4. **Mobile-first** for patient, volunteer, driver, medic. **Desktop** layout for dispatcher, hospital,
   analytics (must still not break on a tablet).
5. **Accessibility:** tap targets ≥ 56 px on patient screens, contrast ≥ WCAG AA (high-contrast mode = AAA),
   every icon button has a text label or `aria-label`, nothing depends on colour alone (priority also shown
   as text + icon), works with large system font.
6. **No UI kit.** Tailwind only, plus `lucide-react` icons.
7. TypeScript `strict`, no `any`. `npm run build` and `npm run lint` must pass at the end of every day.

## 3. Tech stack and setup

### 3.1 Clean up the starter first
The starter mixes Tailwind v3 and v4 config. Fix it:
- Delete `tailwind.config.ts` and `postcss.config.ts` (Tailwind v4 via `@tailwindcss/vite` needs neither).
  Remove `autoprefixer` from devDependencies.
- Define the theme in `src/index.css` with `@theme`:
  ```css
  @import "tailwindcss";
  @theme {
    --color-p1: #DC2626;   /* Gyzyl / red   — life-threatening */
    --color-p2: #F59E0B;   /* Sary / amber  — urgent          */
    --color-p3: #16A34A;   /* Ýaşyl / green — non-urgent      */
    --color-brand: #0F766E;
    --color-ink: #0F172A;
    --font-sans: "Inter", system-ui, sans-serif;
  }
  ```
- Set `<html lang="tk">`, a real `<title>Altyn Minut</title>` and a favicon.

### 3.2 Add dependencies
```
react-router-dom zustand leaflet react-leaflet lucide-react qrcode.react clsx
-D @types/leaflet vite-plugin-pwa @vitejs/plugin-basic-ssl
```
Optional (only for multi-device demo relay, section 5): `ws` in a separate `relay/` folder.

### 3.3 Vite config
- `@vitejs/plugin-basic-ssl` + `server: { host: true }` → the app is served over **HTTPS on the LAN**.
  This is required: **browsers block GPS (`navigator.geolocation`) on plain HTTP** on phones.
- `vite-plugin-pwa` with `registerType: 'autoUpdate'`, manifest (name "Altyn Minut", short_name
  "Altyn Minut", theme colour brand, icons 192/512 — simple generated SVG→PNG), and precache of the app shell
  so the patient SOS screen opens offline.

## 4. Data model (`src/domain/types.ts`)

```ts
export type Priority = 'P1' | 'P2' | 'P3';                 // Gyzyl / Sary / Ýaşyl
export type Category = 'heart' | 'trauma' | 'breathing' | 'child' | 'obstetric' | 'other';
export type YesNoUnknown = 'yes' | 'no' | 'unknown';
export type Breathing = 'normal' | 'difficult' | 'none' | 'unknown';
export type BrigadeProfile = 'general' | 'cardio' | 'reanimation' | 'pediatric' | 'trauma';
export type BrigadeStatus = 'free' | 'dispatched' | 'on_scene' | 'transporting' | 'handover' | 'offline';
export type HospitalCapability = 'cardio' | 'ct_stroke' | 'trauma' | 'pediatric' | 'maternity' | 'icu' | 'general';
export type LatLng = { lat: number; lng: number };

export interface Call {
  id: string;                     // "C-0001"
  createdAt: number;              // ms epoch; all timestamps feed analytics
  location: LatLng;
  addressHint?: string;           // free text the caller typed, optional
  category: Category;
  conscious: YesNoUnknown;
  breathing: Breathing;
  redFlag: YesNoUnknown;          // category-specific question (section 6.1)
  priority: Priority;             // computed, dispatcher may override
  priorityOverridden?: boolean;
  cannotSpeak: boolean;           // "Gürläp bilemok" mode → dispatcher must not phone, only message
  medicalId?: MedicalIdSummary;   // only if the caller consented
  channel: 'app' | 'sms_fallback' | 'qr';
  status: 'new' | 'dispatched' | 'on_scene' | 'transporting' | 'closed';
  brigadeId?: string;
  hospitalId?: string;
  volunteerIds: string[];         // accepted volunteers
  worsenedAt?: number[];          // "Ýagdaýy erbetleşdi" presses
  vitals?: Vitals;                // from medic digital call card
  timeline: { at: number; type: CallEventType; actor: Role }[];
}

export interface Vitals {
  sys?: number; dia?: number; pulse?: number; spo2?: number; resp?: number;
  temp?: number; glucose?: number; gcs?: number; notes?: string;
  givenTreatment: string[];       // checklist ids, e.g. 'oxygen', 'cpr', 'defib', 'iv', 'tourniquet'
  updatedAt: number;
}

export interface MedicalIdSummary {   // synthetic demo data only
  bloodType?: string; allergies?: string; chronic?: string; medications?: string; emergencyContact?: string;
}

export interface Brigade {
  id: string; name: string;            // "B-3 Kardiologiýa"
  profile: BrigadeProfile; status: BrigadeStatus;
  position: LatLng; route?: LatLng[]; callId?: string;
}

export interface Hospital {
  id: string; name: string; position: LatLng;
  capabilities: Record<HospitalCapability, boolean>;  // toggled live by hospital staff
  load: 'normal' | 'busy' | 'full';
}

export interface Volunteer {
  id: string; displayName: string;     // "Meýletinçi #12" — not a real name
  verified: boolean;                   // student ID + CPR certificate checked (simulated)
  position: LatLng; available: boolean; activeCallId?: string;
}

export type Role = 'patient' | 'volunteer' | 'dispatcher' | 'driver' | 'medic' | 'hospital' | 'system';
```

## 5. State and realtime sync (`src/realtime/`)

**Event-sourced store.** All changes are `AppEvent`s (discriminated union: `CALL_CREATED`,
`CALL_PRIORITY_OVERRIDDEN`, `BRIGADE_ASSIGNED`, `BRIGADE_STATUS`, `BRIGADE_MOVED`, `VOLUNTEERS_ALERTED`,
`VOLUNTEER_ACCEPTED`, `VOLUNTEER_DECLINED`, `VITALS_UPDATED`, `HOSPITAL_SELECTED`, `HOSPITAL_READY`,
`HOSPITAL_CAPABILITY_CHANGED`, `CALL_WORSENED`, `CALL_CLOSED`, `DEMO_RESET`, `SNAPSHOT`, ...).
One pure `reduce(state, event)` function. Every client runs the same reducer, so all screens agree.
A zustand store wraps it: `dispatch(event)` = apply locally + publish.

**Transport interface:**
```ts
interface Transport { publish(e: AppEvent): void; subscribe(h: (e: AppEvent) => void): () => void; }
```
- `BroadcastChannelTransport` (default): channel `"altyn-minut"`; also persist state to `localStorage`
  so a newly opened tab starts from the latest snapshot. Works offline on one laptop with several windows.
- `WebSocketTransport` (enabled when `VITE_RELAY_URL` is set): for the multi-device demo (phones + laptop).
  `relay/server.mjs` is ~40 lines with `ws`: broadcast every message to all other clients and keep the latest
  `SNAPSHOT` in memory for newcomers. Auto-reconnect with backoff; show a small "Baglanyşyk ýok" badge when
  disconnected.

**Audit log:** every event carries `{ actor: Role, at }` and is shown in the dispatcher's "Žurnal" tab.
This is our visible data-security feature (who did what, when).

**Simulation host:** only the dispatcher screen runs the simulation clock (brigade movement, volunteer
movement), to avoid duplicate movement events from several tabs. Movement = interpolate along the route
every 1 s, with a demo speed multiplier (default ×8) from the demo panel.

## 6. Decision logic (`src/domain/`) — pure, unit-testable, explainable

### 6.1 Triage → priority (`triage.ts`)
Questions shown to the caller (big icons, one question per screen):
1. Category: Ýürek (heart) · Şikes / gan akma (injury/bleeding) · Dem alyş (breathing) · Çaga (child) ·
   Göwrelilik / dogrum (pregnancy/birth) · Beýleki (other)
2. "Adamyň huşy ýerindemi?" → Hawa / Ýok / Bilemok
3. "Dem alýarmy?" → Kadaly / Kynlyk bilen / Ýok / Bilemok
4. One red-flag question per category (Hawa / Ýok / Bilemok):
   heart → "Döşde güýçli agyry ýa-da gysyş barmy?" · trauma → "Güýçli gan akma barmy?" ·
   breathing → "Dodaklary gögerdimi?" · child → "Çaga 1 ýaşdan kiçimi ýa-da gyzzyrma bilen titreýärmi?" ·
   obstetric → "Gan akma ýa-da güýçli agyry barmy?" · other → skip.

Rules (unknown answers **never lower** priority — safety first):
- **P1** if breathing ∈ {none} OR conscious = no OR redFlag = yes.
- **P2** if any answer is "unknown", OR breathing = difficult, OR category ∈ {heart, child, obstetric}.
- **P3** otherwise.
- `suspectedArrest = conscious === 'no' && (breathing === 'none' || breathing === 'unknown')`
  → triggers volunteer alert + reanimation profile.
Return `{ priority, reasons: string[] }` — the reasons (i18n keys) are shown to the dispatcher.

### 6.2 Required brigade profile (`profile.ts`)
`suspectedArrest` → reanimation · heart → cardio · trauma → trauma · child → pediatric ·
everything else → general. P1 breathing → reanimation.

### 6.3 Brigade recommendation (`recommend.ts`)
- Candidates: brigades with `status === 'free'`.
- `roadKm = haversineKm(a, b) * 1.35`; `etaMin = roadKm / (priority === 'P1' ? 45 : 35) * 60`.
  Label ETA everywhere as an estimate ("çak bilen").
- `score = etaMin + penalty`, penalty: exact profile 0 · reanimation serving another need 1 (P3: 6, so we don't
  waste it) · general serving a specialised need 4 · other mismatch 8.
- Return the top 3 with a human-readable explanation, e.g.
  "B-3 Kardiologiýa — 6 min, profil gabat gelýär" / "B-1 Umumy — 3 min, ýöne profil umumy".
- **Dual dispatch:** if P1 and the best matching-profile brigade is more than 5 min slower than the nearest
  free brigade, recommend sending both (nearest now + specialised).
- Dispatcher confirms with one click, or picks an alternative. Never auto-dispatch.

### 6.4 Hospital selection (`hospital.ts`)
Needed capability: suspectedArrest → icu · heart → cardio · trauma → trauma · child → pediatric ·
obstetric → maternity · breathing/other → general. Filter hospitals with that capability `true` and
`load !== 'full'`; choose the min ETA from the patient location; show the 2nd option. Recommended readiness
text for the pre-alert: heart → "EKG, kardiolog" · arrest → "Reanimasiýa otagy" · trauma → "Şikes otagy,
gan toparlary" · child → "Çaga reanimasiýasy" · obstetric → "Dogrum bölümi".

### 6.5 Volunteer alert (`volunteers.ts`)
Only when `suspectedArrest` (or dispatcher presses "Meýletinçileri çagyr" on a P1 call). Alert up to 3 available
verified volunteers within **800 m**, nearest first. First to accept is assigned (max 2 accepted); the rest
get "Eýýäm kömek gelýär, sag boluň". Volunteers see **only** location, category and priority —
never the caller's name, phone or medical ID.

## 7. Screens and routes

Use `react-router-dom`. A top-level `RoleGate` with a **demo login** (choose role + 4-digit demo PIN, e.g. 1111)
— this demonstrates role-based access; each route checks the role.

| Route | Who | Layout |
|---|---|---|
| `/` | everyone | Role picker with a **QR code for each role** (so phones can scan it from the projector) + language switch |
| `/sos` | patient | mobile |
| `/sos/tracking/:callId` | patient | mobile |
| `/medical-id` | patient | mobile |
| `/volunteer` | volunteer | mobile |
| `/dispatcher` | dispatcher | desktop |
| `/brigade/:id/driver` | driver | mobile/tablet |
| `/brigade/:id/medic` | medic | mobile/tablet |
| `/hospital/:id` | hospital | desktop |
| `/analytics` | dispatcher | desktop (also a tab inside dispatcher) |
| `/demo` | team only | demo control panel |

### 7.1 Patient — `/sos`
- Step 0: huge red button **"Tiz kömek çagyr"**, below it a toggle **"Gürläp bilemok"** (can't speak) and
  **"Uly ýazgy / ýokary kontrast"** (large text / high contrast). Optional consent checkbox
  "Lukmançylyk maglumatlarymy ibermäge razy" if a Medical ID exists.
- Steps 1–4: triage questions from 6.1, each a full-screen grid of large icon buttons with text, plus "Yza" (back).
  Maximum 4 taps in the worst case; "Bilemok" always available.
- Location: ask for GPS with a clear consent text. Show accuracy. Fallbacks: (a) "Kartada görkez" — tap the map;
  (b) demo button "Demo ýerleşiş" that uses a preset Ashgabat point (indoor GPS is unreliable on stage).
- Send. If online → `CALL_CREATED`. If offline (real `navigator.onLine === false` **or** the demo
  "simulate offline" switch) → save to the local outbox and show the **SMS fallback** (7.1.1).
- After sending → `/sos/tracking/:callId`.

**7.1.1 SMS fallback.** Build a compact message, e.g.
`AM1|P1|HEART|C0B0R1|37.95021,58.38214|14:32` + one short Turkmen line
"Tiz kömek gerek. Ýürek. Huşsuz. Ýerleşiş: <lat,lng>".
Open `sms:<NUMBER>?body=<encoded>` (iOS needs `&body=`; detect via user agent). The user taps send themselves —
a browser cannot send SMS silently; say this honestly in the pitch. NUMBER comes from config
(placeholder in the demo, real number "03" to be confirmed with the organisers). When back online,
flush the outbox with `channel: 'sms_fallback'` so the dispatcher sees it was recovered.

**7.1.2 Tracking screen.**
- Status stepper: Kabul edildi → Brigada ugradyldy → Ýolda (ETA countdown) → Ýerinde.
- Map with the patient point and the moving brigade marker; volunteer marker + "Meýletinçi lukman 2 min-da
  gelýär" if one accepted.
- **"Näme etmeli / näme etmeli däl"** cards for the chosen category (safe, generic first-aid instructions,
  reviewed by our medical adviser). For suspected arrest: a **CPR guide with a metronome** —
  110 beats/min visual pulse + optional beep (Web Audio), "30 basyş", big counter, pictures of hand position.
- Big button **"Ýagdaýy erbetleşdi"** → `CALL_WORSENED` → raises priority to P1 at the dispatcher with a
  flashing alert.
- In "can't speak" mode: a quick-reply chat with preset messages ("Gapy açyk", "3-nji gat", "Itim bar",
  "Gürläp bilemok, ýazyň") — no free voice needed.

### 7.2 Medical ID — `/medical-id`
Form (blood type, allergies, chronic illnesses, medications, emergency contact) stored **only on this
device** (localStorage). Generates a QR (`qrcode.react`) printable as a sticker/bracelet card. Scanning it
opens `/sos?qr=<token>` with a prefilled summary and `channel: 'qr'`. In the demo the token may encode the
synthetic data; the UI and pitch must say that in production the QR holds only an opaque ID.

### 7.3 Volunteer — `/volunteer`
- Profile card: "Meýletinçi #12 · Tassyklanan ✓ (TDLU, YÝR sertifikaty)". Availability switch.
- Incoming alert: full-screen red, vibration (`navigator.vibrate`), sound, "Ýürek durmagy çaklanýar —
  420 m", map, buttons **"Barýaryn"** / **"Bilmeýärin"**.
- After accept: walking route (straight line is fine), distance countdown, then the CPR metronome screen,
  then "Brigada geldi — sag boluň!" when the brigade reaches `on_scene`.

### 7.4 Dispatcher — `/dispatcher`
Three-panel desktop layout:
- **Left: call queue** sorted by priority then age. Each card: priority badge (colour + text + icon), category,
  time since call (live), channel badge (App / SMS / QR), "Gürläp bilemok" badge, worsened flash.
- **Centre: Leaflet map** of Ashgabat (centre ≈ 37.95, 58.38): calls, brigades (icon by profile, colour by
  status), hospitals, volunteers (only for active P1). OSM tiles; if tiles fail offline, markers still render on
  a plain background.
- **Right: selected call detail**: triage answers + reasons, priority override (with reason → audit log),
  medical ID (if consented), **recommendation list from 6.3 with explanations**, dual-dispatch hint,
  hospital suggestion from 6.4, "Meýletinçileri çagyr", **"Tassykla we ugrat"** (one click).
- Tabs: **Çagyryşlar** · **Brigadalar** (table with status) · **Žurnal** (audit log) · **Statistika**.
- Footer disclaimer: "Ulgam diňe maslahat berýär. Karar dispetçeriňki."

### 7.5 Brigade — driver `/brigade/:id/driver`
Only: priority colour bar, address/coordinates, route on map, ETA, next status button
("Ýolda" → "Ýerinde" → "Hassahana" → "Tabşyryldy" → "Boş"). **No clinical data at all** (data minimisation).
Large high-contrast UI usable on a dashboard mount.

### 7.6 Brigade — medic `/brigade/:id/medic`
- Patient summary: category, triage answers, priority, medical ID (if consented), volunteer on scene yes/no.
- Timer since call and since arrival; for heart/stroke cases a visible "golden hour" timer.
- **Digital call card**: vitals (BP, pulse, SpO₂, resp. rate, temp, glucose, GCS) with numeric keypad inputs and
  out-of-range highlighting; treatment checklist; notes. Every save → `VITALS_UPDATED` → the hospital pre-alert
  updates live.
- Selected hospital (from 6.4) with option to change; status buttons same as driver.
- On "Tabşyryldy": call card is locked and attached to the call; tracking for the patient stops
  (location sharing ended — show this to the patient too).

### 7.7 Hospital — `/hospital/:id`
- **Incoming** list: priority, category, ETA countdown, latest vitals (live), recommended readiness text,
  brigade name. Button **"Taýýar, garaşýarys ✓"** → shown instantly to the medic and dispatcher.
  Button **"Kabul edildi"** on arrival.
- **Capabilities board**: toggles for cardio / CT-stroke / trauma / pediatric / maternity / ICU / general,
  and load (Adaty / Köp / Doly). Changes immediately affect hospital selection (6.4) — show this in the demo.

### 7.8 Analytics — `/analytics`
KPI tiles: active calls · average call→dispatch · average dispatch→arrival · average call→hospital handover ·
% P1 with volunteer on scene before brigade. Bars by category and by priority, calls by hour. Table of closed
calls with all timeline timestamps. Plain SVG/CSS bars are enough (no chart library needed).
Seed ~40 synthetic historical calls so the page is not empty.

### 7.9 Demo panel — `/demo`
Reset to seed · load scripted scenario · speed multiplier (×1/×4/×8/×16) · **simulate offline** switch
(safer on stage than really switching Wi-Fi off, which would also cut the relay) · move a volunteer near
the demo patient · show/hide QR overlay.

## 8. Seed data (`src/data/seed.ts`) — all fictional, around Ashgabat

- 6 brigades: B-1 Umumy, B-2 Umumy, B-3 Kardiologiýa, B-4 Reanimasiýa, B-5 Çagalar, B-6 Şikes — spread across
  the city, all `free`.
- 5 hospitals (fictional names, plausible positions): 1-nji Köpugurly hassahana (general, icu, ct_stroke),
  Kardiologiýa merkezi (cardio, icu), Çagalar hassahanasy (pediatric, icu), Perinatal merkezi (maternity),
  Şikes merkezi (trauma, icu, ct_stroke).
- 8 volunteers, 2 of them within 800 m of the demo patient point.
- 40 closed historical calls for analytics.

## 9. Demo script (acceptance test — must pass on real devices on 14 December)

Setup: laptop on projector = dispatcher (+ hospital in a second window); phone 1 = patient; phone 2 = volunteer;
tablet/phone 3 = medic (driver view shown briefly). All via relay on the same Wi-Fi, HTTPS.

1. Open `/` on the projector, phones scan the role QR codes.
2. Patient: "Tiz kömek çagyr" → Ýürek → huşy ýok → dem almaýar → send (≤ 4 taps, < 10 s).
3. Within 1 s: P1 call flashes on the dispatcher map; volunteer phone rings ("420 m").
4. Volunteer accepts → patient screen: "Meýletinçi lukman gelýär" + CPR metronome starts.
5. Dispatcher sees "B-4 Reanimasiýa — 7 min, profil gabat gelýär" + reasons → one click "Tassykla we ugrat".
6. Medic tablet receives the case; driver view shows route only (point out: no medical data).
7. Hospital: Kardiologiýa merkezi selected; switch its "cardio" off on the capability board → selection
   changes to the next hospital live → switch it back.
8. Medic enters pulse/SpO₂ → hospital card updates live → hospital presses "Taýýar, garaşýarys ✓" →
   tick appears on medic + dispatcher.
9. Demo panel: simulate offline → new SOS on phone → SMS fallback screen with the coded message → back online
   → call appears with an "SMS" badge.
10. Close the call → analytics KPIs update; open the audit log.

## 10. Order of work (freeze features on 14 Dec at 12:00)

- **Day 1 (10–11 Dec):** cleanup (3.1), deps, router, i18n skeleton, types, reducer + BroadcastChannel transport,
  seed data, role picker + demo login. Unit tests for `triage`, `recommend`, `hospital`.
- **Day 2 (12 Dec AM):** patient SOS flow + tracking; dispatcher queue + map + recommendation + confirm.
- **Day 3 (12 Dec PM–13 Dec AM):** simulation host + brigade driver/medic + digital call card;
  hospital pre-alert + capabilities board.
- **Day 4 (13 Dec):** volunteer flow + CPR metronome; offline outbox + SMS fallback; Medical ID QR;
  WebSocket relay; analytics; audit log.
- **Day 5 (14 Dec):** PWA, HTTPS on real phones, accessibility pass (high contrast, large text, screen reader
  labels), Turkmen proofreading, run the demo script 5 times, fix only bugs. Record a backup demo video
  (rule 8.3: if tech fails, judges score from the demo materials).

## 11. Do not build (put these on the "Geljekde" slide instead)

AI speech recognition of calls · machine-learning demand prediction · live traffic routing · integration with
the real 03 system or electronic medical records · video calls · smartwatch fall detection · real authentication.
Do not show any of them as working in the UI.

## 12. Definition of done

- Demo script (section 9) passes 5 times in a row on real devices.
- `npm run build` and `npm run lint` pass; `triage`/`recommend`/`hospital` unit tests pass.
- Every screen works in TK and RU; no untranslated keys.
- No real personal data anywhere; disclaimer visible on dispatcher and medic screens.
- Driver route never renders clinical fields (check with React DevTools: data not even passed as props).
