# Lumière Salon — Beauty Salon Booking & Admin Panel

A responsive beauty-salon website with a services catalogue, stylist profiles, online appointment booking, and a PIN-protected admin panel for managing services and bookings. Built with HTML, CSS and vanilla JavaScript — no frameworks, no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
[![Live Demo](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-7a3b5e?style=flat)](https://bgp0.github.io/salon-booking-admin/)

![Lumière Salon homepage screenshot](screenshot.png)

> **Demo disclaimer:** Lumière Salon, its stylists, services and prices are fictional. Bookings are stored only in the visitor's browser (`localStorage`) and are never sent anywhere — no real appointment is made.

## Overview

Small salons often run bookings through phone calls, paper diaries and chat messages. That works until it doesn't: double-booked chairs, prices quoted differently each time, and customers who can't book outside opening hours.

**Lumière Salon** is a complete front-end answer to that problem, modelled on how real salon-booking projects structure the experience:

- **For customers**, it is a polished salon website: browse ~12 services across Hair, Nails, Skin & Facials and Makeup with transparent EGP prices and durations, meet the four stylists, then book a real-feeling appointment — service, stylist (or "Any stylist"), date within the next 30 days, and a time-slot grid that reflects opening hours and already-taken slots. Confirmation is instant, with a booking reference, and appointments can be reviewed or cancelled under "My bookings".
- **For the salon owner**, a PIN-protected admin panel manages the catalogue (add / edit / delete services) and shows every booking made on the device, with cancellation. Changes appear in the customer catalogue and booking form immediately — no code edits needed to change a price.

Everything runs client-side with zero external dependencies, so it can be hosted free on GitHub Pages or any static host.

## Features

### Customer side

- Elegant hero, about/highlights section and opening-hours card (Sat–Thu 10:00–22:00, Fri 14:00–22:00)
- Services catalogue: 12 default services across **Hair, Nails, Skin & Facials, Makeup**, each with description, duration (minutes), price (EGP) and a CSS/SVG visual — no hotlinked images
- Category filter pills + live text search over service name, description and category, with a result count and empty state
- Stylists section: 4 fictional stylists with specialty, star rating, years of experience and gradient initial avatars; "Book with …" pre-fills the booking form
- Booking flow:
  - Service pre-fillable from any service card's **Book this service** button
  - Stylist choice, including **Any stylist** (first available)
  - Date picker limited to today … +30 days
  - Time-slot grid generated from opening hours (last slot 1 hour before closing); some slots are deterministically "already taken", past slots today are disabled, and your own bookings block their slot
  - Name + phone validation with inline error messages
  - Instant confirmation panel with a booking reference (e.g. `LUM-7K2QX9`) and a live booking summary while you choose
- **My bookings** list (persisted in `localStorage`) with cancel, sorted by date/time
- FAQ accordion, contact section, fictional-demo disclaimer in the footer
- Fully responsive (mobile navigation, stacking grids), accessible labels/`aria-pressed`/`aria-expanded`, visible focus rings, skip link, keyboard-dismissable dialogs (Esc)

### Admin side

- **Admin** button (header + footer) opens a PIN login — demo PIN **`1234`**, hinted on the login dialog; wrong PIN shows an error
- Add a new service (name, category, icon, price EGP, duration, description) with validation
- Edit any existing service in place; delete a service (with confirmation)
- View all bookings made on this device (customer name, phone, service, stylist, date/time, reference) and cancel them
- **Reset services to defaults** restores the original 12 services (bookings are kept)
- Every change persists in `localStorage` and reflects instantly in the customer catalogue, filters and booking form
- Log out button returns to the customer site

## Demo

**Live demo:** https://bgp0.github.io/salon-booking-admin/

Try it in 60 seconds:

1. Filter services by **Hair**, search for `balayage`, then click **Book this service**.
2. Pick a stylist, a date, and a free time slot; enter any name and phone number; confirm — note your booking reference under **My bookings**.
3. Click **Admin** (top right), enter PIN **`1234`**, and change a service price — then close the panel and watch the catalogue update. Your booking also appears in the admin bookings list.
4. Use **Reset services to defaults** in the admin panel to undo your experiments.

## Tech stack

| Layer | Choice |
|---|---|
| Markup | Semantic HTML5 (`index.html`) |
| Styling | Hand-written CSS3 — custom properties, Grid/Flexbox, media queries (`css/style.css`) |
| Logic | Vanilla JavaScript, ES6+, no framework (`js/main.js`) |
| Persistence | Browser `localStorage` |
| Visuals | Inline SVG + CSS gradients only — zero external dependencies, no CDN, fonts or hotlinked images |
| Hosting | GitHub Pages (static) |

## How it was built

### Architecture

The app is a single page with three cooperating layers, all in `js/main.js`:

1. **Data layer** — `DEFAULT_SERVICES`, `STYLISTS` and `FAQS` constants; `loadServices()` / `loadBookings()` hydrate state from `localStorage` (falling back to defaults on first visit or corrupted data), and `saveServices()` / `saveBookings()` persist every mutation.
2. **Render layer** — small render functions per region (`renderServices`, `renderFilters`, `renderStylists`, `renderSlots`, `renderMyBookings`, `renderAdminServices`, `renderAdminBookings`, `renderFaqs`). Each re-renders its region from state and re-binds its buttons, so the UI can never drift from the data. All user/admin-entered text passes through an `esc()` HTML-escaping helper before insertion.
3. **Interaction layer** — event wiring in `init()`: search/filter, booking form, FAQ accordion, mobile nav, admin login/panel, and Esc-to-close dialogs.

### localStorage schema

| Key | Contents |
|---|---|
| `lumiere_services_v1` | JSON array of service objects (the admin-editable catalogue) |
| `lumiere_bookings_v1` | JSON array of booking objects made on this device |

Example service object:

```json
{
  "id": "svc-balayage",
  "name": "Balayage & Toner",
  "category": "Hair",
  "icon": "✦",
  "price": 1800,
  "duration": 150,
  "description": "Hand-painted, sun-kissed dimension with a gloss toner…"
}
```

Example booking object:

```json
{
  "id": "bk-m3x8k2ab",
  "reference": "LUM-7K2QX9",
  "serviceId": "svc-balayage",
  "serviceName": "Balayage & Toner",
  "price": 1800,
  "duration": 150,
  "stylistId": "nour",
  "stylistName": "Nour El-Din",
  "date": "2026-12-24",
  "time": "14:00",
  "name": "Sara Ahmed",
  "phone": "0100 123 4567",
  "createdAt": "2026-12-21T08:30:00.000Z"
}
```

Bookings snapshot the service name/price/duration at booking time, so editing or deleting a service later never rewrites an existing customer's appointment.

### Key functions & design decisions

- **`slotsForDate(iso)`** — generates hourly slot start times from opening hours: 10:00–21:00 Sat–Thu, 14:00–21:00 on Friday (last booking starts an hour before the 22:00 close).
- **`isSlotTaken(iso, time, stylistId)`** — a slot is unavailable if a stored booking occupies it (matching stylist, or either side is "Any"), **or** if a stable string hash of `date|time|stylist` falls in a ~30% band. The deterministic hash makes the salon feel genuinely busy while keeping availability identical across reloads — no backend required, and no slot flickers between visits.
- **`isSlotPast(iso, time)`** — disables today's slots that have already passed.
- **Validation** — booking requires a service, an in-range date, a chosen free slot, a name (≥2 chars) and a phone matching `/^[+\d][\d\s-]{7,14}$/`; admin service forms validate name, category, non-negative price, duration ≥5 minutes and description length. Errors are shown inline with `role="alert"`.
- **Admin PIN** — `1234`, checked client-side. This is a **demo-only** gate to show the panel flow; it is not real security. A production version would authenticate against a backend (see Roadmap).
- **Responsive & accessibility** — CSS Grid collapses 3→2→1 columns, the header becomes a hamburger menu under 680px, slot grids shrink to 3 columns, and interactive state is exposed via `aria-pressed` (filters, slots) and `aria-expanded` (FAQ, nav). Focus rings use a gold outline that stays visible on every background.
- **Visual identity** — plum/rose/cream palette, Georgia serif display type with system sans body text, arch-shaped hero artwork drawn as inline SVG, and per-category gradient service visuals. No webfonts or images are loaded, so the page works fully offline.

## Project structure

```
salon-booking-admin/
├── index.html        # Page structure: hero, services, stylists, booking, FAQ, admin dialogs
├── css/
│   └── style.css     # All styling: layout, components, responsive breakpoints
├── js/
│   └── main.js       # Data, rendering, booking logic, admin panel, localStorage
├── screenshot.png    # Homepage screenshot (1400×900)
└── README.md         # This file
```

## Getting started

No build step and no dependencies. Either open `index.html` directly in a browser, or serve the folder:

```bash
# clone
git clone https://github.com/bgp0/salon-booking-admin.git
cd salon-booking-admin

# serve locally (any static server works)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Usage guide

### As a customer

1. Browse **Services**, filter by category or search, and click **Book this service** (or scroll to **Book** and choose there).
2. Optionally pick a stylist — or leave **Any stylist** for the widest availability.
3. Choose a date (today to +30 days) and a free time slot; greyed-out slots are taken.
4. Enter your name and phone, confirm, and keep your booking reference.
5. Review or cancel anytime under **My bookings** on the same device/browser.

### As the salon admin

1. Click **Admin** in the header (or footer) and enter the demo PIN **`1234`**.
2. **Add a service** with the form, or **Edit** / **Delete** existing services in the list — the customer catalogue and booking form update immediately.
3. Review **Bookings on this device** and cancel any booking if needed.
4. **Reset services to defaults** restores the original 12 services; **Log out** closes the panel.

## Roadmap

- Real backend with accounts, server-side availability and double-booking protection across devices
- Proper admin authentication (hashed credentials / OAuth) instead of a demo PIN
- SMS/email confirmations and reminders; calendar (ICS) export
- Staff management in admin (add stylists, shifts, days off) and per-stylist working hours
- Service photos uploaded by the admin, packages/offers, and online payment deposits
- Arabic (RTL) localisation

## License

MIT — free to use, modify and share.

Lumière Salon is a fictional business created for demonstration. Stylist names, ratings, prices and availability are invented sample data; no real bookings are taken.
