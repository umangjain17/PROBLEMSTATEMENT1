# RExchange

**A campus resource, service & opportunity exchange platform — built for Hackathon Problem Statement 1 (F.AST)**

RExchange is a web platform that lets college students exchange things they no longer need — textbooks, electronics, event tickets, notes, skills, and more — with other students on campus. Think of it as an **OLX-style prototype, scoped to a single college community**, where everything is exchanged for free rather than sold.

This README documents the entire build: the problem, the architecture, the tech stack, the data model, every screen, the design/animation system, and the full vibe-coding workflow used to generate and deploy it.

---

## 1. Problem Statement

> Build and deploy a platform that makes it easier for students to exchange resources, services, and opportunities within their college community.

Every college has a lot of "unused value" floating around among its students — textbooks no longer needed, electronic accessories rarely used, event tickets nobody can attend, notes and study material worth sharing, skills that could be taught to others, and items people are willing to give away. RExchange connects students who have surplus stuff, knowledge, or opportunities with students who need them — reducing waste and unlocking accessible resources within campus.

---

## 2. Core Concept

- Students **sign up and log in** with their college ID and password.
- They can **list** something under one of four categories: **Give Away**, **Exchange**, **Teach a Skill**, or **Share Notes**.
- Other students **browse, search, and filter** listings, then **request** an item/skill they want.
- The listing **owner reviews incoming requests** and can **Accept** or **Reject** them.
- Once a request is accepted, the listing is **locked** (no further requests), and the requester sees a **success confirmation**.
- **No in-app chat or contact-sharing** — deliberately excluded to keep the MVP tight and demo-able. Only status updates are shown (Pending → Accepted/Rejected).

This scope decision (dropping chat/contact-reveal) was made intentionally early on to avoid burning build time on messaging infrastructure that wasn't essential to proving the core exchange loop.

---

## 3. Core User Flow

```
Login/Signup
   → Create Listing (pick category → title + description → Publish)
   → Browse/Search Listings (search bar + category filters)
   → Listing Detail ("Request This" button)
   → Request Sent → Owner's "My Listings" (Accept / Reject)
   → Accepted → Requester's "My Requests" shows success/status
```

**Listing status states:**
`Available → Requested → Accepted (locked, no more requests)` or `Rejected (returns to Available)`

---

## 4. Data Model

| Table | Fields |
|---|---|
| **users** | `id`, `name`, `college_id`, `email`, `password_hash` |
| **listings** | `id`, `owner_id`, `category`, `title`, `description`, `status` (`available` / `requested` / `accepted`) |
| **requests** | `id`, `listing_id`, `requester_id`, `status` (`pending` / `accepted` / `rejected`) |

A listing can receive multiple requests; if several exist, the owner sees all of them on **My Listings** and chooses which one to accept.

---

## 5. System Architecture

RExchange follows a standard **three-tier web architecture**, fully generated and deployed inside Google AI Studio.

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                     │
│   React SPA — Sidebar Nav + Pages (Browse, Create Listing,  │
│   Listing Detail, My Listings, My Requests, Login/Signup)   │
└───────────────────────────┬───────────────────────────────--┘
                             │ REST calls (HTTPS)
┌───────────────────────────▼───────────────────────────────--┐
│                    BACKEND (Node.js / Express)               │
│   - Auth routes (signup, login — college ID + password)      │
│   - Listings routes (create, browse, search/filter, detail)  │
│   - Requests routes (create request, accept/reject)          │
│   - Session/auth middleware gating listing creation           │
└───────────────────────────┬───────────────────────────────--┘
                             │ SQL queries
┌───────────────────────────▼───────────────────────────────--┐
│                  DATABASE (PostgreSQL, persistent)            │
│   users  │  listings  │  requests                             │
└─────────────────────────────────────────────────────────────┘

Build & Deploy pipeline:
Google AI Studio (Gemini — code generation) 
   → Live in-studio preview (test loop) 
   → One-click deploy 
   → Google Cloud Run (public live URL)
```

**Layer breakdown**

| Layer | Responsibility |
|---|---|
| **Frontend (React)** | Renders the sidebar-based SPA; handles routing between Browse, Create Listing, Listing Detail, My Listings, My Requests, and Login/Signup; manages UI animations and responsive collapse to a hamburger menu on mobile. |
| **Backend (Node.js/Express)** | Exposes REST endpoints for auth, listings, and requests; enforces that only logged-in users can create listings; enforces the one-accepted-request-per-listing rule (blocks further requests once a listing is `accepted`). |
| **Database (PostgreSQL)** | Persistent storage (explicitly *not* mock data) for `users`, `listings`, and `requests`, with `status` fields driving the state machine on both listings and requests. |
| **Deployment (Google Cloud Run)** | Hosts the built app and serves it at a public, shareable live URL; every further prompt-driven change requires a redeploy to reflect on the live link. |

**Request lifecycle (state machine)**

```
Listing:   Available → Requested → Accepted (locked) 
                              └──→ Rejected → back to Available

Request:   Pending → Accepted   (listing locks, requester sees success)
                  └→ Rejected   (listing returns to Available)
```

This architecture was deliberately kept simple — no chat/messaging service, no real-time socket layer, no third-party contact-sharing integration — since the state-based Request → Accept/Reject flow alone was sufficient to demonstrate Problem Statement 1's exchange loop within hackathon time constraints.

---

## 6. Screens

1. **Login / Signup** — college ID + password authentication.
2. **Create Listing** — category dropdown (Give Away / Exchange / Teach a Skill / Share Notes) + title + description + Publish button.
3. **Browse / Search Listings** — all published listings, filterable by category, searchable by keyword.
4. **Listing Detail** — full listing info with a "Request This" button (shown only if still available).
5. **My Listings** — owner's view of every listing they've published, with incoming requests and Accept/Reject controls.
6. **My Requests** — requester's view showing the live status of every request they've made (Pending / Accepted / Rejected).

---

## 7. Design & UI/UX System

The interface was built to feel **vibrant, energetic, and trustworthy**, avoiding a generic default blue/gray look.

**Layout**
- Fixed **left sidebar navigation** (Browse, Create Listing, My Listings, My Requests, Logout).
- **"RExchange"** displayed as a bold, large logo/title at the top of the sidebar, with generous spacing (not cramped).
- Main content area uses generous padding and whitespace with clean, card-based layouts.
- Fully **mobile-responsive** — the sidebar collapses into a hamburger menu on small screens.

**Color palette**
- Primary: teal/emerald.
- Accent: warm coral or amber (trade + value / growth + energy themes).
- Category badges with distinct colors: **Give Away = green, Exchange = orange, Teach a Skill = purple, Share Notes = blue.**

**Typography**
- Bold, modern sans-serif for headings.
- Comfortable, readable body text with clear visual hierarchy.

**Animations (tied to the "exchange" theme)**
- A subtle, continuously rotating two-arrow "cycle/swap" icon next to the sidebar logo.
- Listing cards fade and slide in smoothly when the Browse page loads.
- On hover, cards lift slightly with increased shadow and a smooth scale-up.
- Buttons (Request, Accept, Reject, Publish) scale down slightly on press with a ripple/color transition.
- A celebratory animation (self-drawing checkmark or small confetti burst) plays when a request is Accepted, before the success message appears.
- Smooth fade/slide page transitions when navigating between sidebar sections.

---

## 8. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React |
| Backend | Node.js / Express |
| Database | PostgreSQL (persistent — no mock data) |
| Auth | College ID + password, gates listing creation, persists across sessions |
| Build & generation | Google AI Studio (Gemini) |
| Deployment | Google Cloud Run (one-click deploy from AI Studio → live public URL) |

**Supporting tools considered/used for the hackathon package:**
- **Google AI Studio** — required, for build + database + deploy.
- **Canva / Google Slides** — required, for the pitch deck.
- **Figma** — optional, for mockups.
- **GitHub** — optional, for source control.
- **Loom** — optional, for a demo backup recording.

---

## 9. How It Was Built — Vibe-Coding Process

RExchange was built entirely through **natural-language prompting inside Google AI Studio (Gemini)** — no manual coding. The process moved through these stages:

1. **Concept extraction** — interpreting the hackathon problem statement into a concrete campus-exchange concept.
2. **Platform selection** — confirming Google AI Studio could handle code generation, a persistent database, and one-click Cloud Run deployment end-to-end.
3. **Iteration planning** — mapping out how to add auth, refine the browse/listing UI, and connect a real (non-mock) database.
4. **Architecture definition** — the student authored the core flow (login → list → browse → request → accept/reject → exchange), which was then refined into a complete, buildable spec with a finalized data model and screen list.
5. **Initial functional build prompt** — a single, ready-to-paste prompt describing the full core flow, data model, and stack was used to generate the first working version in Google AI Studio.
6. **Scope lock** — explicitly deciding to skip chat/contact-reveal for the MVP, replacing it with a simple success message on acceptance.
7. **Design & animation pass** — a second, separate prompt layered in the sidebar layout, color system, typography, and exchange-themed animations — deliberately done *after* the functional core was confirmed working, not at the same time.
8. **Beginner roadmap** — a full step-by-step roadmap (account setup → generate app → database → auth → test → deploy → redeploy) was requested and provided so each build block could be executed with a precise, self-contained prompt.
9. **Manual verification checklist** — a full end-to-end test script (sign up as Student A, list items in every category, sign up as Student B, browse/search/request, accept as Student A, confirm status as Student B, confirm a second request on an accepted listing is blocked) was used to validate the build before deployment.
10. **Deployment** — deployed directly from Google AI Studio to Google Cloud Run for a live, shareable public URL, with any further prompt-driven changes requiring a redeploy to go live.

### Key process decisions
- **Functional-first, design-second**: the first build was kept deliberately plain so the core request/accept loop could be verified before any visual polish was layered in.
- **No chat/messaging**: cut early to keep the MVP tight and demo-able.
- **Architecture and scope were decided collaboratively before any generation prompt was written**, keeping prompts precise and outputs predictable.

---

## 10. Final Deliverable

A live web app, generated and deployed entirely from Google AI Studio to Google Cloud Run, demonstrating the complete request-and-accept exchange flow described in Problem Statement 1 — including:

- Landing/Browse page with hero section, category filters, and search.
- Live listings across all four categories with distinct status badges.
- A Students Directory showing registered peers and active sharers.
- Publish Listing flow with category selection and details form.
- A real-time request/accept status trail (Pending Owner Review → Accepted).

---

## 11. Verification Checklist (used before final submission)

- [ ] Sign up as Student A and log in.
- [ ] Create one listing per category (Give Away, Exchange, Teach a Skill, Share Notes).
- [ ] Log out, sign up as Student B, log in.
- [ ] Browse, search, and filter to find Student A's listing.
- [ ] Open the listing and click Request.
- [ ] Log back in as Student A, open My Listings, confirm the request appears.
- [ ] Click Accept, confirm the status changes and the acceptance animation plays.
- [ ] Log back in as Student B, confirm My Requests shows "Accepted."
- [ ] Attempt a third request on the same (now accepted) listing and confirm it is blocked.

---

*Prepared for hackathon submission — RExchange (Problem Statement 1, F.AST).*
