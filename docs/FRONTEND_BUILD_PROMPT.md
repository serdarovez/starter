> **Note (10 Dec):** our team now builds only the user app in Expo — see `mobile/README.md` and the "Our part" section of `ALTYN_MINUT_CONCEPT.md`. This web prompt is kept for reference (dispatcher, crew and hospital screens).

# Build prompt — "Altyn Minut · Tiz Kömek Digital" v3 (frontend prototype)

> Paste this whole file into your AI coding assistant (or give it to a teammate) as the starting brief.
> Read top to bottom. Sections 4–8 are the spec, section 11 is the order of work.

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
- The single most important deliverable is a **reliable 2–3 minute live demo** (section 10).
  Prefer fewer features that never break over many features that might.

## 1. Product in one paragraph

**Altyn Minut** — slogan **"Ambulans gelýänçä hem kömek ýanyňda"** (help is beside you even before the
ambulance arrives) — is a PWA that digitises the whole **chain of survival** in real time:

1. The **patient** calls for help in ≤ 4 taps (GPS, picture-based triage, "can't speak" mode, offline SMS
   fallback, QR Medical ID).
2. For a suspected cardiac arrest, the nearest verified **volunteer first responders** (TDLU medical students,
   nurses, doctors, village health workers) are alerted: one goes straight to the patient to start CPR, another
   is routed **via the nearest defibrillator (AED)** and brings it.
3. The **dispatcher** gets an explainable recommendation of the best brigade (medical profile + ETA, dual
   dispatch for critical calls) and confirms it in one click; a **pre-positioning** card suggests where free
   brigades should wait based on historical demand.
4. The **brigade** has separate **driver** (route only, no clinical data) and **medic** screens. The medic fills
   a **digital call card**; the app computes the validated **NEWS2 early-warning score** from the vitals.
5. The right **hospital**, chosen by its live **capabilities** (cardiology, CT, trauma, pediatrics, maternity,
   ICU, load), receives a **pre-alert** that updates live with vitals and NEWS2 and answers
   "Taýýar, garaşýarys ✓". With consent, the **family** gets a message saying which hospital.
6. **Analytics** show response-time metrics, the share of arrests where CPR started before the ambulance, and
   the volunteer network's coverage. Volunteers get a **CPR training mode** and an after-call **debrief**.

The platform is **decision support only**: it never diagnoses or prescribes; every key decision is confirmed
by the dispatcher or medical staff. Show that sentence in the footer of the dispatcher, medic and hospital screens.

## 2. Hard constraints

1. **Synthetic data only.** Fictional names, fictional hospitals, fictional AED points; no real patient data.
2. **Language:** Turkmen is the default UI language, with a TK / RU switch. Every user-visible string comes
   from `src/i18n/tk.ts` and `src/i18n/ru.ts` (typed dictionary, same keys). No hard-coded UI strings.
   A Turkmen-speaking teammate proofreads all strings.
3. **No diagnosis wording.** Use "Ileri tutma derejesi" (priority level), "Maslahat" (recommendation),
   "Karar dispetçeriňki" (the dispatcher decides). Never "diagnoz".
4. **Mobile-first** for patient, volunteer, driver, medic. **Desktop** layout for dispatcher, hospital,
   analytics (must still not break on a tablet).
5. **Accessibility:** tap targets ≥ 56 px on patient/volunteer screens, contrast ≥ WCAG AA (high-contrast mode
   AAA), every icon button has a text label or `aria-label`, nothing depends on colour alone (priority is also
   text + icon), works with large system font, vibration + sound + visual for every alert.
6. **No UI kit.** Tailwind only, plus `lucide-react` icons.
7. TypeScript `strict`, no `any`. `npm run build` and `npm run lint` must pass at the end of every day.
8. **Privacy by design:** each role receives only the fields it needs (section 5.3). Location sharing stops
   automatically when a call is closed.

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
- Set `<html lang="tk">`, `<title>Altyn Minut</title>` and a favicon.

### 3.2 Add dependencies
```
react-router-dom zustand leaflet react-leaflet lucide-react qrcode.react clsx
-D @types/leaflet vite-plugin-pwa @vitejs/plugin-basic-ssl vitest
```
Optional (multi-device demo relay, section 5): `ws` in a separate `relay/` folder.

### 3.3 Vite config
- `@vitejs/plugin-basic-ssl` + `server: { host: true }` → the app is served over **HTTPS on the LAN**.
  Required: **browsers block GPS (`navigator.geolocation`) and vibration on plain HTTP** on phones.
- `vite-plugin-pwa` with `registerType: 'autoUpdate'`, manifest (name/short_name "Altyn Minut", brand theme
  colour, 192/512 icons), precache the app shell so `/sos` and the CPR screens open offline.

## 4. Data model (`src/domain/types.ts`)

```ts
export type Priority = 'P1' | 'P2' | 'P3';                 // Gyzyl / Sary / Ýaşyl
export type Category = 'heart' | 'trauma' | 'breathing' | 'child' | 'obstetric' | 'other';
export type YesNoUnknown = 'yes' | 'no' | 'unknown';
export type Breathing = 'normal' | 'difficult' | 'none' | 'unknown';
export type BrigadeProfile = 'general' | 'cardio' | 'reanimation' | 'pediatric' | 'trauma';
export type BrigadeStatus = 'free' | 'dispatched' | 'on_scene' | 'transporting' | 'handover' | 'offline';
export type HospitalCapability = 'cardio' | 'ct_stroke' | 'trauma' | 'pediatric' | 'maternity' | 'icu' | 'general';
export type Acvpu = 'A' | 'C' | 'V' | 'P' | 'U';           // Alert, new Confusion, Voice, Pain, Unresponsive
export type LatLng = { lat: number; lng: number };
export type Role = 'patient' | 'volunteer' | 'dispatcher' | 'driver' | 'medic' | 'hospital' | 'system';

export interface Call {
  id: string;                     // "C-0001"
  createdAt: number;              // ms epoch; all timestamps feed analytics
  location: LatLng;
  addressHint?: string;
  category: Category;
  conscious: YesNoUnknown;
  breathing: Breathing;
  redFlag: YesNoUnknown;          // category-specific question (6.1)
  priority: Priority;             // computed; dispatcher may override (logged)
  priorityOverridden?: boolean;
  suspectedArrest: boolean;
  cannotSpeak: boolean;           // dispatcher must message, not phone
  medicalId?: MedicalIdSummary;   // only if the caller consented
  familyConsent: boolean;         // may we notify the emergency contact?
  channel: 'app' | 'sms_fallback' | 'qr';
  status: 'new' | 'dispatched' | 'on_scene' | 'transporting' | 'closed';
  brigadeIds: string[];           // >1 when dual dispatch
  hospitalId?: string;
  hospitalReadyAt?: number;
  volunteers: { volunteerId: string; role: 'cpr' | 'aed_runner'; aedId?: string; arrivedAt?: number }[];
  cprStartedAt?: number;          // first volunteer on scene, or patient-side metronome started
  aedArrivedAt?: number;
  worsenedAt: number[];           // "Ýagdaýy erbetleşdi" presses
  messages: { at: number; from: Role; key: string }[];   // preset quick replies (can't-speak mode)
  vitals?: Vitals;
  news2?: News2Result;
  familyNotifiedAt?: number;
  timeline: { at: number; type: string; actor: Role }[];
}

export interface Vitals {
  resp?: number; spo2?: number; onOxygen: boolean; sys?: number; dia?: number; pulse?: number;
  acvpu?: Acvpu; temp?: number; glucose?: number; notes?: string;
  givenTreatment: string[];       // 'oxygen' | 'cpr' | 'defib' | 'iv' | 'tourniquet' | 'splint' | ...
  updatedAt: number;
}

export interface News2Result {
  total: number; anyParamScored3: boolean;
  risk: 'low' | 'low_medium' | 'medium' | 'high' | 'not_applicable';
  parts: Record<'resp' | 'spo2' | 'oxygen' | 'sys' | 'pulse' | 'acvpu' | 'temp', number | null>;
}

export interface MedicalIdSummary {   // synthetic demo data only
  bloodType?: string; allergies?: string; chronic?: string; medications?: string;
  emergencyContactLabel?: string; emergencyContactPhone?: string;
}

export interface Brigade {
  id: string; name: string; profile: BrigadeProfile; status: BrigadeStatus;
  position: LatLng; route?: LatLng[]; callId?: string;
}

export interface Hospital {
  id: string; name: string; position: LatLng;
  capabilities: Record<HospitalCapability, boolean>;
  load: 'normal' | 'busy' | 'full';
}

export type VolunteerKind = 'student' | 'nurse' | 'doctor' | 'village_health_worker';
export interface Volunteer {
  id: string; displayName: string;     // "Meýletinçi #12" — never a real name
  kind: VolunteerKind;
  verified: boolean;                   // student ID / diploma + CPR certificate (simulated)
  certificateValidUntil: string;       // ISO date; expired → not alerted
  position: LatLng; available: boolean; activeCallId?: string;
  stats: { responses: number; trainingMinutes: number };
}

export interface AedPoint {
  id: string; name: string;            // "Söwda merkezi — 1-nji gat, girelgäniň ýanynda" (fictional)
  position: LatLng;
  access: '24h' | 'business_hours';
  openFrom?: string; openTo?: string;  // "09:00", "21:00"
  lastCheckedAt: string;               // when the device was last inspected
}
```

## 5. State, realtime sync, privacy (`src/realtime/`, `src/domain/views.ts`)

### 5.1 Event-sourced store
All changes are `AppEvent`s (discriminated union: `CALL_CREATED`, `CALL_PRIORITY_OVERRIDDEN`,
`BRIGADE_ASSIGNED`, `BRIGADE_STATUS`, `BRIGADE_MOVED`, `VOLUNTEERS_ALERTED`, `VOLUNTEER_ACCEPTED`,
`VOLUNTEER_DECLINED`, `VOLUNTEER_MOVED`, `VOLUNTEER_ARRIVED`, `AED_PICKED_UP`, `CPR_STARTED`,
`VITALS_UPDATED`, `HOSPITAL_SELECTED`, `HOSPITAL_READY`, `HOSPITAL_CAPABILITY_CHANGED`, `CALL_WORSENED`,
`MESSAGE_SENT`, `FAMILY_NOTIFIED`, `CALL_CLOSED`, `DEMO_RESET`, `SNAPSHOT`, ...).
One pure `reduce(state, event)`; every client runs the same reducer so all screens agree.
A zustand store wraps it: `dispatch(event)` = apply locally + publish. Derived values (priority, NEWS2,
recommendations) are computed by pure functions, never stored twice.

### 5.2 Transport
```ts
interface Transport { publish(e: AppEvent): void; subscribe(h: (e: AppEvent) => void): () => void; }
```
- `BroadcastChannelTransport` (default): channel `"altyn-minut"`; persist state to `localStorage` so a new tab
  starts from the latest snapshot. Works offline on one laptop with several windows.
- `WebSocketTransport` (when `VITE_RELAY_URL` is set): for the multi-device demo. `relay/server.mjs` (~40 lines,
  `ws`): broadcast each message to all other clients, keep the latest `SNAPSHOT` for newcomers. Auto-reconnect
  with backoff; show a "Baglanyşyk ýok" badge when disconnected.
- **Simulation host:** only the dispatcher screen runs the simulation clock (brigade and volunteer movement,
  interpolated every 1 s along the route, with the demo speed multiplier). Prevents duplicate events.

### 5.3 Role views (data minimisation — a visible security feature)
Write selectors in `src/domain/views.ts` that return **only** the fields each role may see, and have each
screen read through its selector (not the raw store):

| Role | Sees | Never sees |
|---|---|---|
| Volunteer | call location, category, priority, AED assignment | caller identity, phone, medical ID, vitals |
| Driver | location, priority colour, route, ETA, status | everything clinical |
| Medic | full clinical summary, medical ID (if consented), vitals | — |
| Hospital | category, priority, vitals, NEWS2, ETA, medical ID (if consented) | caller's live location |
| Patient | own call status, brigade/volunteer approach on the map | brigade/volunteer identities |

### 5.4 Audit log
Every event carries `{ actor: Role, at }` and is shown in the dispatcher's "Žurnal" tab (who did what, when).
Priority overrides require a reason, which is logged.

## 6. Decision logic (`src/domain/`) — pure functions, unit-tested with vitest, explainable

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
   If questions 2–3 already give P1, **skip question 4** (fewer taps when every second counts).

Rules (unknown answers **never lower** priority):
- **P1** if breathing = none OR conscious = no OR redFlag = yes.
- **P2** if any answer is unknown, OR breathing = difficult, OR category ∈ {heart, child, obstetric}.
- **P3** otherwise.
- `suspectedArrest = conscious === 'no' && (breathing === 'none' || breathing === 'unknown')`.
Return `{ priority, suspectedArrest, reasons: I18nKey[] }`; reasons are shown to the dispatcher.

### 6.2 Required brigade profile (`profile.ts`)
suspectedArrest or P1 breathing → reanimation · heart → cardio · trauma → trauma · child → pediatric ·
everything else → general.

### 6.3 Brigade recommendation (`recommend.ts`)
- Candidates: `status === 'free'`.
- `roadKm = haversineKm(a, b) * 1.35`; `etaMin = roadKm / (priority === 'P1' ? 45 : 35) * 60`.
  Label every ETA as an estimate ("çak bilen").
- `score = etaMin + penalty`: exact profile 0 · reanimation for another need 1 (P3: 6) · general for a
  specialised need 4 · other mismatch 8.
- Return the top 3 with explanations, e.g. "B-3 Kardiologiýa — 6 min, profil gabat gelýär".
- **Dual dispatch:** if P1 and the best matching-profile brigade is > 5 min slower than the nearest free
  brigade, recommend both. Dispatcher confirms with one click or picks another. **Never auto-dispatch.**

### 6.4 Hospital selection (`hospital.ts`)
Needed capability: suspectedArrest → icu · heart → cardio · trauma → trauma · child → pediatric ·
obstetric → maternity · breathing/other → general. Filter by capability and `load !== 'full'`
(`busy` adds +5 min penalty), choose min ETA, show the runner-up. Readiness text for the pre-alert:
heart → "EKG, kardiolog" · arrest → "Reanimasiýa otagy" · trauma → "Şikes otagy, gan toparlary" ·
child → "Çaga reanimasiýasy" · obstetric → "Dogrum bölümi". If NEWS2 ≥ 7, prepend "Ýokary töwekgelçilik".

### 6.5 Volunteer dispatch (`volunteers.ts`) ⭐
- Trigger: `suspectedArrest`, or the dispatcher presses "Meýletinçileri çagyr" on any P1 call.
- Eligible: `available && verified && certificateValidUntil >= today`, within **800 m** (configurable).
  Alert up to 4, nearest first. Walking/jogging speed for ETA: **7 km/h**.
- Role assignment on accept (Heartrunner model):
  - First acceptor → **`cpr`**: goes straight to the patient.
  - Next acceptor → **`aed_runner`** if there is an accessible AED (open now) such that
    `volunteer→AED→patient` time < nearest brigade ETA − 1 min; route goes via that AED.
    Otherwise → second `cpr` responder.
  - Max 3 accepted; the rest get "Eýýäm kömek gelýär, sag boluň".
- Never alert a volunteer who is already on another call.

### 6.6 NEWS2 early-warning score (`news2.ts`)
Implement the Royal College of Physicians NEWS2 (SpO₂ scale 1) exactly:

| Parameter | 3 | 2 | 1 | 0 | 1 | 2 | 3 |
|---|---|---|---|---|---|---|---|
| Resp. rate /min | ≤ 8 | | 9–11 | 12–20 | | 21–24 | ≥ 25 |
| SpO₂ % | ≤ 91 | 92–93 | 94–95 | ≥ 96 | | | |
| Oxygen | | Yes (2) | | Air (0) | | | |
| Systolic BP | ≤ 90 | 91–100 | 101–110 | 111–219 | | | ≥ 220 |
| Pulse /min | ≤ 40 | | 41–50 | 51–90 | 91–110 | 111–130 | ≥ 131 |
| Consciousness | | | | A | | | C, V, P or U (3) |
| Temperature °C | ≤ 35.0 | | 35.1–36.0 | 36.1–38.0 | 38.1–39.0 | ≥ 39.1 | |

Risk: total 0–4 → low (but any single parameter = 3 → `low_medium`) · 5–6 → medium · ≥ 7 → high.
Missing parameters score `null` and the UI says "doly däl" (incomplete).
**NEWS2 is not validated for children (< 16) or pregnancy** → `not_applicable` for categories child and
obstetric, with that reason shown. Unit-test every boundary value.
NEWS2 ≥ 7 on a P2/P3 call → dispatcher alert suggesting priority escalation (dispatcher decides).

### 6.7 Pre-positioning suggestion (`prepositioning.ts`)
Split the city into a ~1 km grid. From historical calls, count calls per cell for the current hour-of-day ±1 h.
Take the top 3 cells; for each, suggest the nearest free brigade that is not already within 1.5 km of a hotspot:
"B-2 Umumy → Hotspot 2 (18:00–21:00 aralygynda köp çagyryş)". Shown as a card + heat circles on the map;
the dispatcher can accept (brigade gets a "wait here" point) or ignore.

## 7. Screens and routes

`react-router-dom`. A top-level `RoleGate` with a **demo login** (role + 4-digit demo PIN, e.g. 1111) to
demonstrate role-based access; each route checks the role.

| Route | Who | Layout |
|---|---|---|
| `/` | everyone | Role picker with a **QR code per role** (phones scan from the projector) + language switch |
| `/sos` | patient | mobile |
| `/sos/tracking/:callId` | patient | mobile |
| `/medical-id` | patient | mobile |
| `/volunteer` | volunteer | mobile |
| `/volunteer/training` | volunteer | mobile |
| `/dispatcher` | dispatcher | desktop |
| `/brigade/:id/driver` | driver | mobile/tablet |
| `/brigade/:id/medic` | medic | mobile/tablet |
| `/hospital/:id` | hospital | desktop |
| `/analytics` | dispatcher | desktop (also a tab inside dispatcher) |
| `/demo` | team only | demo control panel |

### 7.1 Patient — `/sos`
- Step 0: huge red button **"Tiz kömek çagyr"**; toggles **"Gürläp bilemok"** and
  **"Uly ýazgy / ýokary kontrast"**. If a Medical ID exists: consent checkboxes "Lukmançylyk maglumatlarymy
  iber" and "Maşgalama habar beriň" (both default off, remembered per device).
- Steps 1–4: triage (6.1), full-screen grids of large icon buttons with text, "Yza" (back), "Bilemok" always
  available.
- Location: GPS with a clear consent text and accuracy shown. Fallbacks: "Kartada görkez" (tap the map) and a
  demo button "Demo ýerleşiş" (preset Ashgabat point — indoor GPS is unreliable on stage).
- Send. Online → `CALL_CREATED`. Offline (real `navigator.onLine === false` **or** the demo "simulate
  offline" switch) → local outbox + **SMS fallback** (7.1.1).

**7.1.1 SMS fallback.** Compact message, e.g. `AM1|P1|HEART|C0B0R1|37.95021,58.38214|14:32` plus one Turkmen
line "Tiz kömek gerek. Ýürek. Huşsuz. Ýerleşiş: <lat,lng>". Open `sms:<NUMBER>?body=<encoded>` (iOS:
`&body=`). The user taps send — a browser cannot send SMS silently; say so honestly in the pitch. NUMBER from
config (placeholder in the demo; the real ambulance number to be confirmed with the organisers). Back online →
flush the outbox with `channel: 'sms_fallback'`.

**7.1.2 Tracking screen.**
- Stepper: Kabul edildi → Brigada ugradyldy → Ýolda (ETA countdown) → Ýerinde.
- Map: patient, moving brigade, approaching volunteers (anonymous markers), AED being brought.
  Text: "Meýletinçi lukman 2 min-da gelýär", "Defibrilliator getirilýär — 4 min".
- **"Näme etmeli / näme etmeli däl"** cards per category (generic, safe first aid, reviewed by our medical
  adviser). For suspected arrest: **CPR guide + metronome** (110/min visual pulse + Web Audio beep,
  30 compressions counter, hand-position pictures). Starting it sends `CPR_STARTED`.
- **"Ýagdaýy erbetleşdi"** → `CALL_WORSENED` → dispatcher flashing alert, priority suggestion P1.
- "Can't speak" mode: preset quick replies ("Gapy açyk", "3-nji gat", "Podýezd 2", "Itim bar",
  "Gürläp bilemok, ýazyň") both ways with the dispatcher.
- When the call closes: "Ýerleşişiňizi paýlaşmak bes edildi" (location sharing stopped).

### 7.2 Medical ID — `/medical-id`
Form (blood type, allergies, chronic illnesses, medications, emergency contact label + phone) stored **only on
this device**. Generates a printable QR card (sticker/bracelet). Scanning opens `/sos?qr=<token>` with a
prefilled summary and `channel: 'qr'`. In the demo the token may encode synthetic data; the UI and pitch say that
in production the QR holds only an opaque ID.

### 7.3 Volunteer — `/volunteer` ⭐
- Profile card: "Meýletinçi #12 · Talyp · Tassyklanan ✓ · YÝR sertifikaty 2027-06-30 çenli", stats
  (responses, training minutes), availability switch. Expired certificate → banner + not alertable.
- Incoming alert: full-screen red, vibration + sound, "Ýürek durmagy çaklanýar — 420 m", map,
  **"Barýaryn"** / **"Bilmeýärin"** (one tap each).
- After accept, by role:
  - `cpr`: walking route to the patient, distance countdown, then the CPR metronome screen.
  - `aed_runner`: route to the AED (name, floor/location text, opening hours) → "Defibrilliatory aldym"
    button → route to the patient → simple AED steps ("Enjamy açyň, sesli görkezmä eýeriň, elektrodlary
    goýuň, hiç kim degmesin").
- When the brigade reaches `on_scene`: "Brigada geldi — işi tabşyryň".
- **Debrief** after the call closes: thanks, time on scene, "Netije hassahana tarapyndan tassyklanar"
  (never invent outcomes), a 3-question wellbeing check and a "Psihologik goldaw" contact
  (responding to an arrest is stressful — volunteers who are supported stay in the network).

### 7.4 Volunteer CPR training — `/volunteer/training`
Practise on a manikin (or a pillow) with the phone beside it: the user taps the screen with every compression.
Compute the rate from the last 6 tap intervals and show live feedback: < 100 "Çaltrak", 100–120 "Gowy ✓",
> 120 "Haýalrak"; count 30:2 cycles; session summary (% of time in the 100–120 zone). Adds training minutes to
the profile. Great interactive moment: a judge can try it.

### 7.5 Dispatcher — `/dispatcher`
Three-panel desktop layout:
- **Left: call queue** sorted by priority then age. Card: priority (colour + text + icon), category, live age,
  channel badge (App / SMS / QR), "Gürläp bilemok" badge, worsened flash, NEWS2 badge when known,
  "YÝR başlandy ✓ 1:40" when CPR has started.
- **Centre: Leaflet map** of Ashgabat (≈ 37.95, 58.38): calls, brigades (icon by profile, colour by status),
  hospitals, AED points, volunteers (only around active P1 calls), pre-positioning heat circles (toggle).
  If tiles fail offline, markers still render on a plain background.
- **Right: selected call**: triage answers + reasons, priority override (reason required → audit log), medical ID
  (if consented), **brigade recommendations with explanations**, dual-dispatch hint, hospital suggestion,
  volunteer panel (alerted / accepted / role / ETA / AED), quick-reply messages, **"Tassykla we ugrat"**.
- Tabs: **Çagyryşlar** · **Brigadalar** · **Meýletinçiler** (coverage map: how much of the city has ≥ 2 volunteers
  within 800 m) · **Žurnal** · **Statistika**.
- Pre-positioning card (6.7).
- Footer: "Ulgam diňe maslahat berýär. Karar dispetçeriňki."

### 7.6 Brigade — driver `/brigade/:id/driver`
Only: priority colour bar, address/coordinates, route, ETA, next-status button
("Ýolda" → "Ýerinde" → "Hassahana" → "Tabşyryldy" → "Boş"). Notice "Meýletinçi ýerinde ✓" (no clinical data).
Large high-contrast UI usable on a dashboard mount.

### 7.7 Brigade — medic `/brigade/:id/medic`
- Summary: category, triage answers, priority, medical ID (if consented), volunteers on scene + time CPR started +
  AED on scene (important for the handover).
- Timers since call and since arrival; for heart/stroke a visible "golden hour" timer.
- **Digital call card**: resp. rate, SpO₂, on oxygen (toggle), BP, pulse, ACVPU (5 big buttons), temp, glucose,
  treatment checklist, notes. Numeric keypad inputs, out-of-range highlighting. **NEWS2 shown live** with the
  contribution of each parameter. Each save → `VITALS_UPDATED` → hospital updates live.
- Selected hospital (6.4) with change option; status buttons.
- **"Maşgala habar ber"** (only if `familyConsent`): opens a prefilled `sms:` to the emergency contact —
  "Ýakyn adamyňyz <hassahana> äkidilýär. Altyn Minut" (no clinical details) → `FAMILY_NOTIFIED`.
- On "Tabşyryldy": call card locked and attached; patient location sharing ends.

### 7.8 Hospital — `/hospital/:id`
- **Incoming** list: priority, category, ETA countdown, live vitals, **NEWS2 with risk colour**, readiness text,
  "YÝR edildi / AED ulanyldy" flags, brigade. **"Taýýar, garaşýarys ✓"** (shown instantly to medic and
  dispatcher) and **"Kabul edildi"** on arrival.
- **Capabilities board**: toggles for cardio / CT-stroke / trauma / pediatric / maternity / ICU / general and load
  (Adaty / Köp / Doly). Changes immediately affect hospital selection — show this in the demo.

### 7.9 Analytics — `/analytics`
KPI tiles: active calls · avg call→dispatch · avg dispatch→arrival · avg call→hospital handover ·
**% of suspected arrests with CPR started before the brigade** · avg time to first volunteer · avg time to AED ·
volunteer coverage %. Bars by category and priority, calls by hour, NEWS2 distribution. Closed-call table with all
timeline timestamps. Plain SVG/CSS bars (no chart library). Seed ~60 historical calls so it is never empty.

### 7.10 Demo panel — `/demo`
Reset to seed · scripted scenario · speed multiplier (×1/×4/×8/×16) · **simulate offline** (safer on stage than
switching Wi-Fi off, which also cuts the relay) · place volunteers near the demo patient · toggle QR overlay.

## 8. Seed data (`src/data/seed.ts`) — all fictional, around Ashgabat

- 6 brigades: B-1 Umumy, B-2 Umumy, B-3 Kardiologiýa, B-4 Reanimasiýa, B-5 Çagalar, B-6 Şikes, spread across the
  city, all `free`. Put B-4 ~7 min from the demo patient so volunteers visibly arrive first.
- 5 hospitals (fictional): 1-nji Köpugurly hassahana (general, icu, ct_stroke), Kardiologiýa merkezi (cardio, icu),
  Çagalar hassahanasy (pediatric, icu), Perinatal merkezi (maternity), Şikes merkezi (trauma, icu, ct_stroke).
- 10 AED points (shopping centres, sports complexes, university buildings, railway station, hotels — fictional
  labels), mixed 24h/business hours; one within ~300 m of the demo patient.
- 12 volunteers of all four kinds; 3 within 800 m of the demo patient; 1 with an expired certificate (to show it
  is excluded).
- 60 closed historical calls with realistic hour-of-day distribution for analytics and pre-positioning.

## 9. Pitch story (for the slides — not code)

1. Hook: "Ýürek duranda her minutda ýaşamak mümkinçiligi 7–10 % azalýar. Ambulans näçe çalt bolsa-da,
   ilkinji minutlar adamlaryň elindedir."
2. Evidence: Denmark's national programme roughly doubled bystander CPR and roughly tripled 30-day survival
   after cardiac arrest (Wissenberg et al., JAMA 2013); volunteer-responder apps with AED runners are used in
   Denmark, the Netherlands and the UK.
3. "TDLU-nyň müňlerçe talyby eýýäm YÝR-e öwredilen. Altyn Minut olary janlary halas edýän tora öwürýär."
4. Live demo (section 10).
5. Security slide: role views table (5.3), consent, audit log, synthetic data, decision support only.
6. Roadmap ("Geljekde"): section 12.

## 10. Demo script (acceptance test — must pass on real devices on 14 December)

Setup: projector laptop = dispatcher (+ hospital in a second window); phone 1 = patient; phone 2 = CPR volunteer;
phone 3 = AED-runner volunteer (or a second tab); tablet = medic (driver view shown briefly).
All on the relay, same Wi-Fi, HTTPS.

1. `/` on the projector; phones scan role QR codes.
2. Patient: "Tiz kömek çagyr" → Ýürek → huşy ýok → dem almaýar → send (3 taps after the button, < 10 s).
3. Within 1 s: P1 call flashes on the dispatcher; volunteer phones ring ("420 m").
4. Volunteer 1 accepts → role CPR; volunteer 2 accepts → role AED runner, routed via the AED.
   Patient screen: "Meýletinçi lukman gelýär" + CPR metronome.
5. Dispatcher: "B-4 Reanimasiýa — 7 min, profil gabat gelýär" → "Tassykla we ugrat" (one click).
6. Volunteer 1 arrives → "YÝR başlandy ✓" on dispatcher; volunteer 2 "Defibrilliatory aldym" → AED on scene,
   both before the brigade.
7. Medic tablet gets the case; driver view shows route only (point out: no medical data).
8. Hospital: Kardiologiýa merkezi / ICU selected → switch its capability off → selection moves live → switch back.
9. Medic enters vitals → **NEWS2 = 8, ýokary töwekgelçilik** → hospital card updates → "Taýýar, garaşýarys ✓"
   appears on medic and dispatcher. Medic taps "Maşgala habar ber".
10. Demo panel: simulate offline → new SOS → SMS fallback → back online → call appears with "SMS" badge.
11. Close the call → analytics: "CPR before brigade" KPI and response times update; volunteer debrief screen.
12. Optional if time: a judge tries `/volunteer/training` and gets "Gowy ✓".

## 11. Order of work (feature freeze 14 Dec at 12:00)

- **Day 1 (10–11 Dec):** cleanup (3.1), deps, router, i18n skeleton, types, reducer + BroadcastChannel transport,
  role views (5.3), seed data, role picker + demo login. Unit tests: `triage`, `recommend`, `hospital`, `news2`,
  `volunteers`.
- **Day 2 (12 Dec AM):** patient SOS flow + tracking; dispatcher queue + map + recommendation + confirm.
- **Day 3 (12 Dec PM–13 Dec AM):** simulation host; volunteer alert/accept/roles/AED routing + CPR metronome;
  brigade driver/medic + call card + NEWS2.
- **Day 4 (13 Dec):** hospital pre-alert + capabilities; offline outbox + SMS; Medical ID QR + family notify;
  WebSocket relay; analytics + pre-positioning; audit log; training mode; debrief.
- **Day 5 (14 Dec):** PWA, HTTPS on real phones, accessibility pass, Turkmen proofreading, run the demo script
  5 times, fix only bugs. Record a backup demo video (rule 8.3: if tech fails, judges score from demo materials).

**If you fall behind, cut in this order** (last = cut first): debrief → training mode → pre-positioning →
family notify → Medical ID QR. **Never cut:** SOS → volunteers + AED runner → dispatcher → medic + NEWS2 →
hospital pre-alert.

## 12. Do not build (put on the "Geljekde" slide)

AI speech recognition of calls (Turkmen/Russian) · machine-learning demand prediction · live traffic routing ·
integration with the real ambulance number system and electronic medical records · **mass-casualty mode**
(START triage tags, distributing patients across hospitals) · national AED registry with owners keeping devices
up to date · rural mode with village health workers as the primary responders · smartwatch fall/arrest
detection · video calls · real authentication. None of these may appear as working in the UI.

## 13. Definition of done

- Demo script (section 10) passes 5 times in a row on real devices.
- `npm run build`, `npm run lint` and `vitest` pass; NEWS2 boundary tests pass.
- Every screen works in TK and RU; no untranslated keys.
- No real personal data anywhere; disclaimer visible on dispatcher, medic and hospital screens.
- Volunteer and driver screens never receive clinical fields (they read through `views.ts` selectors).
