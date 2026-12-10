---
title: "Altyn Minut — Hackathon project concept"
subtitle: "Tiz kömek hyzmatlaryny sanlylaşdyrmak · TDLU · 15 December 2026"
date: "10 December 2026"
---

# Summary

**Altyn Minut** ("Golden Minute") is a web app (PWA) that connects every link of emergency care in real time: the patient, nearby volunteer first responders, the dispatcher, the ambulance crew and the hospital. Slogan: **"Ambulans gelýänçä hem kömek ýanyňda"** — help is beside you even before the ambulance arrives.

It combines our original passport ("Tiz Kömek Digital": 3-tap call, profile-based brigade choice, driver/medic screens, hospital pre-alert, offline mode) with a **network of verified volunteer responders** (TDLU medical students, nurses, doctors, village health workers) who reach cardiac-arrest patients and bring a defibrillator before the ambulance arrives.

| | |
|---|---|
| Hackathon | "Tiz kömek hyzmatlaryny sanlylaşdyrmak" (Digitizing emergency medical services) |
| Organiser | Myrat Garryýew Turkmen State Medical University (TDLU) |
| Date | 15 December 2026 |
| Team | Up to 3 students, 1 team per university |
| Our part | Frontend prototype (React + TypeScript + Tailwind), synthetic data only |
| Full build spec | `docs/FRONTEND_BUILD_PROMPT.md` in our `starter` repo |

# Problem

In cardiac arrest, survival falls by roughly 7–10% for every minute without CPR, and brain damage starts after about 4 minutes. No ambulance, however fast, arrives in those first minutes — so the people nearby decide the outcome.

Gaps in the current emergency chain:

- **Calling is slow and incomplete.** Panic, loss of speech, old age or not knowing the address cost minutes on a voice call. Deaf and speech-impaired people face a barrier.
- **The first minutes are empty.** Bystanders rarely start CPR, and nobody brings a defibrillator.
- **The nearest brigade is not always the right one.** A general brigade may be sent where a reanimation or cardiology brigade is needed.
- **Hospitals learn too late.** The emergency department often learns the patient's condition only at the door.
- **Paper and weak networks.** Call cards are filled on paper, and mobile apps stop working where the internet is weak.

Evidence that the first minutes can be fixed: Denmark's national programme roughly doubled bystander CPR and roughly tripled 30-day survival after cardiac arrest (Wissenberg et al., JAMA 2013). Volunteer-responder apps with defibrillator runners are used in Denmark, the Netherlands and the UK. *Figures are approximate — check them against the original papers before the slides.*

# Solution: how a call flows

One call from the patient reaches every other role in real time. For a suspected cardiac arrest, volunteers are alerted at the same moment the dispatcher sees the call.

![How a call flows through the six roles](img/call-flow.png){ width=100% }

The highlighted volunteers are the new link: they reach the patient while the ambulance is still on its way.

1. The patient calls in 3–4 taps; GPS and triage answers are attached.
2. If cardiac arrest is suspected, the nearest verified volunteers are alerted automatically. One starts CPR, one brings a defibrillator (AED).
3. The dispatcher sees the call on the map, gets a recommended brigade with its reason, and confirms.
4. The crew drives; the driver sees only the route. The medic records vitals in the digital call card, and NEWS2 is calculated.
5. The hospital best able to treat the case gets a pre-alert, updated live, and answers "Ready ✓".
6. After handover, location sharing stops, the brigade becomes free and analytics update.

# Key features by role

Each role has its own screen and sees only the data it needs. Features marked **(new)** were added to the original passport.

## Patient (phone)

- **Call in 3–4 taps:** big red "Tiz kömek çagyr" button, then picture-based questions (category, conscious?, breathing?, one red-flag question). "Bilemok" (don't know) is always allowed and never lowers priority.
- **Automatic GPS** with consent; fallback "show on map".
- **"Gürläp bilemok" (can't speak) mode:** preset text replies with the dispatcher ("Door is open", "3rd floor"). High-contrast and large-text mode.
- **Offline fallback:** with no internet, the call is saved and a short coded SMS (category, priority, coordinates) is prepared; the user taps send. It syncs when the network returns.
- **Tracking:** the ambulance and volunteers approaching on the map, ETA countdown.
- **CPR guide with metronome (new):** 110 beats/min, compression counter, pictures. Plus safe "what to do / what not to do" cards per category.
- **"Ýagdaýy erbetleşdi" (condition worsened)** button that alerts the dispatcher.
- **QR Medical ID (new):** blood type, allergies, chronic illnesses, emergency contact, stored only on the phone; printed as a sticker or bracelet. Scanning it starts a call with the data pre-filled.

## Volunteer first responder (phone) — new, the core idea

- **Verified volunteers:** TDLU students, nurses, doctors, village health workers, each with a valid CPR certificate. Expired certificate → not alerted.
- **Alert for suspected cardiac arrest** within 800 m, up to 4 people, with vibration and sound. Accept or decline in one tap.
- **Two roles:** the first volunteer goes straight to the patient and starts CPR; the second is routed **via the nearest defibrillator (AED)** and brings it, if that still beats the ambulance.
- **AED map:** defibrillator points with location text and opening hours.
- **Privacy:** volunteers see only location, category and priority — never the patient's name, phone or medical data.
- **CPR training mode:** tap the phone with each compression and get live feedback (too slow / good / too fast).
- **Debrief after the call:** thanks, a short wellbeing check, psychological-support contact.

## Dispatcher (desktop)

- **Live call queue** sorted by priority, with badges: App / SMS / QR, can't speak, worsened, CPR started.
- **Map** of calls, brigades, hospitals, AED points and active volunteers.
- **Explainable brigade recommendation** (profile + ETA) with top 3 alternatives and dual dispatch for critical calls; confirm in one click. **Never automatic.**
- **Priority override** with a required reason, written to the audit log.
- **Pre-positioning suggestion (new):** where free brigades should wait, based on past calls by district and hour.
- **Audit log** of who did what and when.

## Ambulance crew (tablet)

- **Driver screen:** route, ETA, priority colour, status buttons. No clinical data at all.
- **Medic screen:** patient summary, medical ID (if consented), volunteer and AED status, timers.
- **Digital call card (new):** vitals entered on a numeric keypad, treatment checklist, notes. Replaces the paper card.
- **NEWS2 early-warning score (new):** calculated live from the vitals; marked "not applicable" for children and pregnancy.
- **Family notification (new):** with consent, a pre-filled SMS tells the emergency contact which hospital — no medical details.

## Hospital emergency department (desktop)

- **Pre-alert card:** category, priority, ETA, live vitals, NEWS2, recommended readiness (ECG, shock room, trauma bay, pediatric resus, maternity).
- **"Taýýar, garaşýarys ✓"** button shown instantly to the crew and dispatcher.
- **Capability board (new):** toggles for cardiology, CT/stroke, trauma, pediatrics, maternity, ICU and load. The system routes patients to the hospital that can treat them.

## Management analytics

- Response times (call → dispatch → arrival → handover), calls by category, priority and hour.
- **% of cardiac arrests where CPR started before the ambulance**, time to first volunteer, time to AED, volunteer coverage of the city.

# Decision logic

Every rule is simple, explainable and shown to the user with its reason, so we can answer the jury's question "how does it choose?" in one sentence.

## Triage → priority

| Priority | Rule |
|---|---|
| **P1 Gyzyl (red)** | Not breathing, OR unconscious, OR the category's red-flag answer is yes |
| **P2 Sary (amber)** | Any "don't know" answer, OR difficult breathing, OR category heart / child / pregnancy |
| **P3 Ýaşyl (green)** | Everything else |

"Don't know" never lowers priority. **Suspected cardiac arrest** = unconscious + not breathing (or unknown) → reanimation brigade + volunteer alert.

## Brigade recommendation

- Needed profile: arrest → reanimation; heart → cardiology; trauma → trauma; child → pediatric; other → general.
- Estimated road time = straight-line distance × 1.35 at 45 km/h (P1) or 35 km/h. Always labelled "estimate".
- Score = ETA + mismatch penalty (0 exact, 4 min general for a specialised case, 8 other mismatch). Lowest score wins; top 3 shown with a reason, e.g. "B-3 Cardiology — 6 min, profile matches".
- **Dual dispatch:** for P1, if the right-profile brigade is more than 5 min slower than the nearest one, suggest sending both.
- The dispatcher confirms. The system never dispatches by itself.

## Hospital selection

Needed capability: arrest → ICU; heart → cardiology; trauma → trauma centre; child → pediatrics; pregnancy → maternity; other → general. Hospitals without it, or marked "full", are skipped; "busy" adds 5 min. The nearest remaining hospital is suggested, with a runner-up.

## Volunteers and AED

- Who: available, verified, certificate valid, within 800 m. Up to 4 alerted, nearest first. Walking speed 7 km/h.
- First to accept → **CPR role**, straight to the patient.
- Second → **AED runner** if an open AED exists where (volunteer → AED → patient) is at least 1 min faster than the ambulance; otherwise a second CPR responder.
- Maximum 3 accepted; the others are thanked and released.

## NEWS2 early-warning score

The Royal College of Physicians' standard score, calculated from 7 vitals: respiratory rate, SpO₂, oxygen given, systolic BP, pulse, consciousness (ACVPU), temperature. Total 0–4 = low (any single 3 = low-medium), 5–6 = medium, 7+ = high. **Not valid for children or pregnancy** — shown as "not applicable". A high score on a non-urgent call prompts the dispatcher to consider raising priority.

# Clinical safety and data security

The platform is **decision support only**: it never diagnoses or prescribes, and every key decision is confirmed by the dispatcher or medical staff. This sentence appears on the dispatcher, medic and hospital screens (rule 6.6).

**Who sees what** — each screen reads only its own slice of the data:

| Role | Sees | Never sees |
|---|---|---|
| Volunteer | Location, category, priority, AED assignment | Caller identity, phone, medical ID, vitals |
| Driver | Location, priority colour, route, ETA, status | Anything clinical |
| Medic | Full clinical summary, medical ID (if consented), vitals | — |
| Hospital | Category, priority, vitals, NEWS2, ETA, medical ID (if consented) | Caller's live location |
| Patient | Own call status, approaching ambulance and volunteers | Crew and volunteer identities |

Other safeguards:

- **Consent** for GPS, for sending medical ID, and for notifying family — all off by default.
- **Location sharing stops** automatically when the call is closed, and the patient is told.
- **Medical ID stays on the phone**; in production the QR holds only an opaque ID.
- **Audit log** of every action; priority overrides need a written reason.
- **Role login** (demo PIN in the prototype) to show role-based access.
- **Verified volunteers only**, with certificate expiry checked.
- **Synthetic data only** in the prototype: fictional patients, hospitals and AED points (rules 6.5, 11.4).
- Before real use: technical, medical, legal and information-security review.

# How we score against the judging criteria

Our own estimate: the original passport alone would score about 64/95 (before presentation); the combined concept aims for 82–88 if the demo works live. "Before" = passport alone, "After" = combined concept. These are our guesses, not the jury's.

| Criterion (rule 9.3) | Max | Before | After | What earns the points |
|------------------------|-------|-----------|------------|--------------------------------------------|
| Benefit to EMS / medical system | 20 | 13 | 18 | CPR and AED before the ambulance; right hospital; NEWS2 in the pre-alert |
| Problem relevance | 15 | 12 | 14 | Survival-per-minute evidence; real gaps named |
| Novelty | 15 | 7 | 13 | Volunteer network with AED runners; hospital capability routing |
| Feasibility, working prototype | 15 | 9 | 13 | Everything shown works live; honest "estimate" labels |
| Usability, accessibility | 10 | 8 | 9 | 3–4 taps, can't-speak mode, high contrast, offline SMS |
| Data security, confidentiality | 10 | 8 | 9 | Role views, consent, audit log, synthetic data |
| Scalability | 10 | 7 | 8 | Village health workers as volunteers; staged rollout |
| Presentation, answers | 5 | — | 4–5 | Live 3-device demo, clear story |

Questions the jury is likely to ask, and our answers:

- **"How does it choose the brigade?"** — ETA plus a profile-mismatch penalty; the reason is printed on screen.
- **"Who will open an app in a panic?"** — The voice call stays; the app adds GPS and triage. QR stickers and bracelets start a call without the app.
- **"Are the volunteers safe and trained?"** — Verified ID, valid CPR certificate, training mode, they see no personal data, debrief and support after.
- **"Can a browser send an SMS?"** — No, it opens a pre-filled SMS; the user taps send. We say so openly.
- **"Is this a diagnosis?"** — No. Decision support; staff decide.

# Live demo script

The demo takes about 3 minutes on stage and doubles as our acceptance test: it must pass 5 times in a row on real devices on 14 December.

**Setup:** projector laptop = dispatcher (+ hospital in a second window); phone 1 = patient; phone 2 = CPR volunteer; phone 3 = AED-runner volunteer; tablet = medic. All on the same Wi-Fi, HTTPS.

1. The projector shows the role page; phones scan the role QR codes.
2. **Patient:** "Tiz kömek çagyr" → heart → unconscious → not breathing → send. Under 10 seconds.
3. Within 1 second the red call flashes on the dispatcher map, and both volunteer phones ring ("420 m").
4. Volunteer 1 accepts → CPR role. Volunteer 2 accepts → AED runner, routed via the defibrillator. The patient's screen shows "a volunteer doctor is coming" and starts the CPR metronome.
5. **Dispatcher:** "B-4 Reanimation — 7 min, profile matches" → one click to confirm.
6. Volunteer 1 arrives ("CPR started ✓"); volunteer 2 picks up the AED and arrives — **both before the ambulance**. This is the moment that wins.
7. The medic tablet receives the case. Show the driver view briefly: route only, no medical data.
8. **Hospital:** cardiology centre selected. Switch its cardiology capability off → the selection moves to another hospital live → switch it back.
9. The medic enters vitals → **NEWS2 = 8, high risk** → the hospital card updates → "Ready, waiting ✓" appears for the medic and dispatcher. The medic taps "Notify family".
10. Demo panel → simulate offline → new call → SMS fallback screen → back online → the call appears with an "SMS" badge.
11. Close the call → analytics update ("CPR before ambulance"); the volunteer sees the debrief screen.
12. If time allows: a judge tries the CPR training mode on a phone.

We record a backup video of the full demo on 14 December. If the technology fails, rule 8.3 lets the jury score from demo materials.

# Our part: the user app (Expo / React Native)

Our team builds the **user side**: one mobile app for **patients** and **volunteer first responders**. The dispatcher, crew and hospital screens in this document are shown in the demo by a built-in simulation and by the backend contract (`mobile/src/services/protocol.ts`). The code is in `mobile/` in our repo, and `mobile/README.md` explains how to run it.

| Layer | Choice | Why |
|------------------|---------------------------|------------------------------------|
| Framework | Expo SDK 58, React Native 0.88, React 19, TypeScript strict | Runs in Expo Go: scan a QR code, no app store |
| Navigation | Expo Router (`src/app/`) | One file per screen |
| State | Zustand + AsyncStorage | Settings, Medical ID and saved calls survive restarts |
| Maps | **Yandex Maps** (JavaScript API 2.1 in a WebView) | Most detailed map of Turkmenistan; built-in map if there's no key or no internet |
| Location | expo-location | GPS with consent, then last known position, then a demo point |
| Alerts | expo-haptics + full-screen screen | Volunteer phone vibrates and rings |
| CPR metronome | expo-audio + haptics | 110 beats per minute, sound and vibration |
| QR Medical ID | react-native-qrcode-svg + expo-camera | Show and scan the patient card |
| Offline | expo-network + expo-sms | Detects no internet; prepares a coded SOS SMS |
| Real-time | In-app simulation or a WebSocket mock server | One phone, or several phones on stage |
| Languages | `tk.ts` (default) + `ru.ts` | Turkmen is the official language (rule 1.5) |
| Tests | node:test via tsx | Triage and simulation rules |

Run it:

```
cd mobile
npm install
npx expo start
```

Multi-device demo: run `npm run mock-server` on a laptop, then in each phone's Settings → Server enter the `ws://…:8787` address it prints.

Yandex key: get a free "JavaScript API and HTTP Geocoder" key at developer.tech.yandex.ru, then put it in `mobile/.env` (`EXPO_PUBLIC_YANDEX_MAPS_KEY=…`) or in the app's Settings.

## What already works (10 December)

- Patient: SOS → picture triage → automatic send → live tracking (ambulance, volunteers, AED, hospital) → CPR metronome, first-aid cards, "got worse" button, can't-speak mode, high contrast, Medical ID + QR, QR scanner, offline SMS + automatic resend.
- Volunteer: registration with certificate expiry, full-screen alert, CPR / AED-runner roles, mission map, arrival, release when the ambulance arrives, debrief with wellbeing check, CPR training mode.
- Checked: TypeScript passes, 14 rule tests pass, and both flows were clicked through end to end in a browser build.
- Not checked yet: real phones, Yandex map with a real key, Turkmen proofreading.

# Remaining plan

| Day | Date | Work |
|-------|------------------|----------------------------------------------------------|
| 1 | 10–11 Dec | Open the app on every teammate's phone; get the Yandex key; medical adviser reviews triage and first-aid text |
| 2 | 12 Dec | Turkmen proofreading; design polish (icons, colours, logo, app icon); fix what real phones show |
| 3 | 13 Dec | Multi-device rehearsal with the mock server on our own router; backend teammate connects to `protocol.ts` if ready |
| 4 | 14 Dec | Rehearse the demo 5 times; record the backup video. **Feature freeze at 12:00.** |

**If we fall behind, cut in this order:** training mode → debrief → QR scanner. **Never cut:** SOS → volunteers + AED → tracking → CPR → offline SMS.

# Roadmap and team to-dos

Rule 8.4 forbids presenting unbuilt features as working, so these appear only on the "Geljekde" (future) slide.

| Stage | What |
|---|---|
| 1. Pilot | Simulation centre at TDLU, then one Ashgabat district with real dispatchers; first volunteer cohort of TDLU students |
| 2. Integration | Connect to the real ambulance call system and electronic medical records (with consent); national AED registry |
| 3. Regions | Velayats and rural areas: village health workers as primary responders, SMS-first mode |
| Later | AI speech recognition of calls, demand prediction, live traffic routing, mass-casualty mode (START triage), smartwatch detection |

Team to-dos:

- [ ] Check our registration: the deadline in rule 4.1 was 8 December (Goşundy-1 form). If we missed it, contact Aramedow A. today.
- [ ] Confirm the ambulance number in Turkmenistan for the SMS fallback and the slides (we believe it is 03, not 103).
- [ ] Find a medical adviser (teacher or doctor) to review the triage questions, first-aid cards and NEWS2 use.
- [ ] Translate this concept and the slides into Turkmen (rule 1.5: Turkmen is the official language).
- [ ] Check the evidence figures (Denmark, survival per minute) against the original papers.
- [ ] Fill in team name, members and supervisor in the passport.
- [ ] Bring 3 phones, 1 tablet, the laptop, chargers and a portable router to the event.
