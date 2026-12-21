"use strict";

/* ============================================================
   Lumière Salon — booking + admin (vanilla JS, localStorage)
   Keys:
     lumiere_services_v1  -> array of service objects
     lumiere_bookings_v1  -> array of booking objects
   ============================================================ */

const SERVICES_KEY = "lumiere_services_v1";
const BOOKINGS_KEY = "lumiere_bookings_v1";
const ADMIN_PIN = "1234"; // demo only — client-side check, not real security
const CATEGORIES = ["Hair", "Nails", "Skin & Facials", "Makeup"];

const DEFAULT_SERVICES = [
  { id: "svc-haircut", name: "Signature Haircut & Finish", category: "Hair", icon: "✂", price: 450, duration: 60, description: "Consultation, precision cut tailored to your face shape, wash, head massage and a polished blow-dry finish." },
  { id: "svc-balayage", name: "Balayage & Toner", category: "Hair", icon: "✦", price: 1800, duration: 150, description: "Hand-painted, sun-kissed dimension with a gloss toner and bond-protecting treatment to keep hair healthy." },
  { id: "svc-keratin", name: "Keratin Smoothing Treatment", category: "Hair", icon: "❀", price: 2200, duration: 120, description: "Frizz-free, glossy, manageable hair for up to four months. Formaldehyde-free formula, suitable for most hair types." },
  { id: "svc-blowout", name: "Blowout & Styling", category: "Hair", icon: "☾", price: 350, duration: 45, description: "Wash, volume blow-dry and soft waves or sleek straight styling — perfect before an event or a big day." },
  { id: "svc-manicure", name: "Gel Manicure", category: "Nails", icon: "✿", price: 400, duration: 60, description: "Shape, cuticle care and long-lasting gel polish in your choice of colour, finished with nourishing cuticle oil." },
  { id: "svc-pedicure", name: "Spa Pedicure", category: "Nails", icon: "♡", price: 500, duration: 75, description: "Warm soak, exfoliation, callus care, relaxing foot massage and polish — feet that feel brand new." },
  { id: "svc-nailart", name: "Nail Art & Extensions", category: "Nails", icon: "✦", price: 800, duration: 90, description: "Acrylic or gel extensions with custom hand-painted art, from minimal French tips to statement designs." },
  { id: "svc-facial", name: "HydraGlow Facial", category: "Skin & Facials", icon: "❀", price: 950, duration: 75, description: "Deep cleanse, gentle exfoliation, hydrating serums and lymphatic massage for an instant, lit-from-within glow." },
  { id: "svc-peel", name: "Brightening Enzyme Peel", category: "Skin & Facials", icon: "✿", price: 750, duration: 60, description: "A gentle enzyme peel that lifts dullness and evens tone with zero downtime. Ideal before occasions." },
  { id: "svc-brows", name: "Brow Shaping & Tint", category: "Skin & Facials", icon: "☾", price: 300, duration: 30, description: "Brow mapping, precise shaping and a custom tint matched to your hair colour for a naturally defined frame." },
  { id: "svc-makeup", name: "Evening Glam Makeup", category: "Makeup", icon: "✦", price: 1200, duration: 75, description: "Full glam with lashes, sculpted base and a look designed around your outfit — built to last all night." },
  { id: "svc-bridal", name: "Bridal Makeup & Hair Trial", category: "Makeup", icon: "♡", price: 2500, duration: 120, description: "A relaxed trial session to perfect your wedding-day hair and makeup together, with photos and notes for the big day." }
];

const STYLISTS = [
  { id: "any", name: "Any stylist", specialty: "First available", rating: null, years: null },
  { id: "nour", name: "Nour El-Din", specialty: "Colour & Balayage Specialist", rating: 4.9, years: 11, initials: "NE", avatarClass: "av-1" },
  { id: "maya", name: "Maya Samir", specialty: "Precision Cuts & Styling", rating: 4.9, years: 8, initials: "MS", avatarClass: "av-2" },
  { id: "farah", name: "Farah Adel", specialty: "Skin, Facials & Brows", rating: 5.0, years: 9, initials: "FA", avatarClass: "av-3" },
  { id: "lina", name: "Lina Khalil", specialty: "Nails & Bridal Makeup", rating: 4.8, years: 7, initials: "LK", avatarClass: "av-4" }
];

const FAQS = [
  { q: "How do I book an appointment?", a: "Choose a service above (or tap Book on any service card), pick a stylist or leave 'Any stylist', select a date and an available time, then add your name and phone. You will see a booking reference instantly." },
  { q: "Can I cancel or reschedule?", a: "Yes — cancellation is free up to 3 hours before your slot. Cancel from the 'My bookings' section on this page, then book a new time that suits you." },
  { q: "Why are some time slots greyed out?", a: "Greyed-out slots are already taken for the chosen stylist on that date, or they fall in the past today. Try another stylist, or choose 'Any stylist' to see the widest availability." },
  { q: "Do prices include consultation?", a: "Yes. Every service starts with a short consultation so we can agree on the result, products and final price before we begin. The prices shown are what you pay." },
  { q: "Is this a real salon?", a: "No — Lumière Salon is a fictional demo project. Bookings are stored only in your browser and no real appointment is made." }
];

/* ---------- state ---------- */
let services = loadServices();
let bookings = loadBookings();
let activeCategory = "All";
let searchTerm = "";
let selectedSlot = null;

function loadServices() {
  try {
    const raw = localStorage.getItem(SERVICES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (e) { /* fall through to defaults */ }
  return DEFAULT_SERVICES.map(s => ({ ...s }));
}
function saveServices() { localStorage.setItem(SERVICES_KEY, JSON.stringify(services)); }
function loadBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) return p; }
  } catch (e) { /* ignore */ }
  return [];
}
function saveBookings() { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings)); }

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function formatEGP(n) { return "EGP " + Number(n).toLocaleString("en-US"); }
function categoryClass(cat) {
  return { "Hair": "v-hair", "Nails": "v-nails", "Skin & Facials": "v-skin", "Makeup": "v-makeup" }[cat] || "v-hair";
}
function stylistName(id) {
  const s = STYLISTS.find(x => x.id === id);
  return s ? s.name : "Any stylist";
}
function serviceById(id) { return services.find(s => s.id === id); }
function toISODate(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function prettyDate(iso) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/* Opening hours -> slot start times. Sat–Thu 10:00–22:00, Fri 14:00–22:00.
   Last slot starts 1h before closing. */
function slotsForDate(iso) {
  const day = new Date(iso + "T12:00:00").getDay(); // 5 = Friday
  const openHour = day === 5 ? 14 : 10;
  const slots = [];
  for (let h = openHour; h <= 21; h++) slots.push(String(h).padStart(2, "0") + ":00");
  return slots;
}
/* Deterministic "already taken" slots: stable hash of date+time+stylist,
   so availability looks real but is identical on every reload. */
function isSlotTaken(iso, time, stylistId) {
  if (bookings.some(b => b.date === iso && b.time === time &&
      (stylistId === "any" || b.stylistId === stylistId || b.stylistId === "any"))) return true;
  const key = iso + "|" + time + "|" + stylistId;
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
  return Math.abs(hash) % 10 < 3; // ~30% of slots appear taken
}
function isSlotPast(iso, time) {
  if (iso !== toISODate(new Date())) return false;
  const now = new Date();
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
}

/* ---------- services catalogue ---------- */
function renderFilters() {
  const cats = ["All", ...CATEGORIES];
  $("categoryFilters").innerHTML = cats.map(c =>
    `<button type="button" class="filter-btn" data-category="${esc(c)}" aria-pressed="${c === activeCategory}">${esc(c)}</button>`
  ).join("");
  document.querySelectorAll("#categoryFilters .filter-btn").forEach(btn => {
    btn.addEventListener("click", () => { activeCategory = btn.dataset.category; renderFilters(); renderServices(); });
  });
}
function renderServices() {
  const term = searchTerm.trim().toLowerCase();
  const visible = services.filter(s =>
    (activeCategory === "All" || s.category === activeCategory) &&
    (!term || (s.name + " " + s.description + " " + s.category).toLowerCase().includes(term))
  );
  $("servicesCount").textContent = `Showing ${visible.length} of ${services.length} services`;
  $("servicesEmpty").hidden = visible.length > 0;
  $("servicesGrid").innerHTML = visible.map(s => `
    <article class="service-card">
      <div class="service-visual ${categoryClass(s.category)}" aria-hidden="true">
        <span class="cat-tag">${esc(s.category)}</span>${esc(s.icon || "✦")}
      </div>
      <div class="service-body">
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.description)}</p>
        <div class="service-meta">
          <span class="price">${formatEGP(s.price)}</span>
          <span class="duration">◷ ${s.duration} min</span>
        </div>
        <button type="button" class="btn btn-outline" data-book-service="${esc(s.id)}">Book this service</button>
      </div>
    </article>`).join("");
  document.querySelectorAll("[data-book-service]").forEach(btn => {
    btn.addEventListener("click", () => {
      $("bookingService").value = btn.dataset.bookService;
      updateBookingSummary();
      document.getElementById("book").scrollIntoView({ behavior: "smooth" });
      $("bookingDate").focus({ preventScroll: true });
    });
  });
}

/* ---------- stylists ---------- */
function renderStylists() {
  $("stylistsGrid").innerHTML = STYLISTS.filter(s => s.id !== "any").map(s => `
    <article class="stylist-card">
      <div class="avatar ${s.avatarClass}" aria-hidden="true">${esc(s.initials)}</div>
      <h3>${esc(s.name)}</h3>
      <p class="specialty">${esc(s.specialty)}</p>
      <p class="stars" aria-label="Rated ${s.rating} out of 5">★★★★★</p>
      <p class="stylist-meta">${s.rating.toFixed(1)} rating · ${s.years} years experience</p>
      <button type="button" class="btn btn-outline btn-small" data-book-stylist="${esc(s.id)}">Book with ${esc(s.name.split(" ")[0])}</button>
    </article>`).join("");
  document.querySelectorAll("[data-book-stylist]").forEach(btn => {
    btn.addEventListener("click", () => {
      $("bookingStylist").value = btn.dataset.bookStylist;
      renderSlots(); updateBookingSummary();
      document.getElementById("book").scrollIntoView({ behavior: "smooth" });
    });
  });
}

/* ---------- booking ---------- */
function renderBookingOptions() {
  const prevService = $("bookingService").value;
  $("bookingService").innerHTML = services.map(s =>
    `<option value="${esc(s.id)}">${esc(s.name)} — ${formatEGP(s.price)} · ${s.duration} min</option>`).join("");
  if (serviceById(prevService)) $("bookingService").value = prevService;
  $("bookingStylist").innerHTML = STYLISTS.map(s =>
    `<option value="${esc(s.id)}">${esc(s.name)}${s.id === "any" ? " (first available)" : " — " + esc(s.specialty)}</option>`).join("");
}
function renderSlots() {
  const iso = $("bookingDate").value;
  const stylistId = $("bookingStylist").value || "any";
  const grid = $("slotsGrid");
  if (!iso) { grid.innerHTML = ""; $("slotsHint").textContent = "Pick a date to see available times."; return; }
  const slots = slotsForDate(iso);
  if (selectedSlot && (isSlotTaken(iso, selectedSlot, stylistId) || isSlotPast(iso, selectedSlot))) selectedSlot = null;
  grid.innerHTML = slots.map(t => {
    const taken = isSlotTaken(iso, t, stylistId) || isSlotPast(iso, t);
    return `<button type="button" class="slot-btn" data-slot="${t}" aria-pressed="${selectedSlot === t}" ${taken ? "disabled" : ""}
      aria-label="${formatTime(t)}${taken ? " (taken)" : ""}">${formatTime(t)}</button>`;
  }).join("");
  const free = slots.filter(t => !isSlotTaken(iso, t, stylistId) && !isSlotPast(iso, t)).length;
  $("slotsHint").textContent = `${prettyDate(iso)} · ${free} time${free === 1 ? "" : "s"} still available with ${stylistName(stylistId)}.`;
  grid.querySelectorAll(".slot-btn:not(:disabled)").forEach(btn => {
    btn.addEventListener("click", () => { selectedSlot = btn.dataset.slot; renderSlots(); updateBookingSummary(); });
  });
}
function updateBookingSummary() {
  const s = serviceById($("bookingService").value);
  const iso = $("bookingDate").value;
  if (!s) { $("bookingSummary").textContent = ""; return; }
  let text = `${s.name} · ${formatEGP(s.price)} · ${s.duration} min · ${stylistName($("bookingStylist").value)}`;
  if (iso) text += ` · ${prettyDate(iso)}`;
  if (selectedSlot) text += ` at ${formatTime(selectedSlot)}`;
  $("bookingSummary").textContent = text;
}
function makeReference() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return "LUM-" + code;
}
function handleBookingSubmit(e) {
  e.preventDefault();
  const err = $("bookingError");
  const fail = msg => { err.textContent = msg; err.hidden = false; };
  err.hidden = true;
  const service = serviceById($("bookingService").value);
  const stylistId = $("bookingStylist").value || "any";
  const iso = $("bookingDate").value;
  const name = $("bookingName").value.trim();
  const phone = $("bookingPhone").value.trim();
  if (!service) return fail("Please choose a service.");
  if (!iso) return fail("Please pick a date.");
  const today = toISODate(new Date());
  const max = toISODate(new Date(Date.now() + 30 * 86400000));
  if (iso < today || iso > max) return fail("Please pick a date between today and 30 days from now.");
  if (!selectedSlot) return fail("Please choose an available time slot.");
  if (isSlotTaken(iso, selectedSlot, stylistId) || isSlotPast(iso, selectedSlot)) {
    renderSlots();
    return fail("That time was just taken — please choose another slot.");
  }
  if (name.length < 2) return fail("Please enter your name (at least 2 characters).");
  if (!/^[+\d][\d\s-]{7,14}$/.test(phone)) return fail("Please enter a valid phone number, e.g. 0100 123 4567.");

  const booking = {
    id: "bk-" + Date.now().toString(36),
    reference: makeReference(),
    serviceId: service.id, serviceName: service.name,
    price: service.price, duration: service.duration,
    stylistId, stylistName: stylistName(stylistId),
    date: iso, time: selectedSlot, name, phone,
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  saveBookings();
  selectedSlot = null;
  $("confirmationBox").hidden = false;
  $("confirmationBox").innerHTML = `
    <h3>✓ You're booked, ${esc(name.split(" ")[0])}!</h3>
    <p>${esc(service.name)} with ${esc(booking.stylistName)} on <strong>${prettyDate(iso)}</strong> at <strong>${formatTime(booking.time)}</strong> (${service.duration} min · ${formatEGP(service.price)}).</p>
    <p>Booking reference: <span class="ref-code">${esc(booking.reference)}</span></p>
    <p class="muted small">Please arrive 5 minutes early. Free cancellation up to 3 hours before your slot — cancel below if plans change. (Demo: nothing was sent to a real salon.)</p>`;
  $("confirmationBox").scrollIntoView({ behavior: "smooth", block: "center" });
  renderSlots(); renderMyBookings(); renderAdminBookings(); updateBookingSummary();
}
function bookingRowHTML(b, admin) {
  return `<div class="booking-item">
    <div>
      <strong>${esc(b.serviceName)}</strong> · ${formatEGP(b.price)}<br>
      <span class="muted">${prettyDate(b.date)} at ${formatTime(b.time)} · ${esc(b.stylistName)} · Ref ${esc(b.reference)}${admin ? ` · ${esc(b.name)} · ${esc(b.phone)}` : ""}</span>
    </div>
    <button type="button" class="btn btn-danger btn-small" data-cancel-booking="${esc(b.id)}">Cancel booking</button>
  </div>`;
}
function renderMyBookings() {
  const sorted = [...bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  $("myBookingsEmpty").hidden = sorted.length > 0;
  $("myBookingsList").innerHTML = sorted.map(b => bookingRowHTML(b, false)).join("");
  bindCancelButtons($("myBookingsList"));
}
function bindCancelButtons(root) {
  root.querySelectorAll("[data-cancel-booking]").forEach(btn => {
    btn.addEventListener("click", () => {
      const b = bookings.find(x => x.id === btn.dataset.cancelBooking);
      if (!b) return;
      if (!window.confirm(`Cancel booking ${b.reference} (${b.serviceName}, ${prettyDate(b.date)} ${formatTime(b.time)})?`)) return;
      bookings = bookings.filter(x => x.id !== b.id);
      saveBookings();
      renderMyBookings(); renderAdminBookings(); renderSlots();
      adminNotice(`Booking ${b.reference} cancelled.`);
    });
  });
}

/* ---------- FAQ ---------- */
function renderFaqs() {
  $("faqList").innerHTML = FAQS.map((f, i) => `
    <div class="faq-item">
      <button type="button" class="faq-q" aria-expanded="false" aria-controls="faq-a-${i}" id="faq-q-${i}">
        <span>${esc(f.q)}</span><span class="chev" aria-hidden="true">▾</span>
      </button>
      <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}" hidden>${esc(f.a)}</div>
    </div>`).join("");
  document.querySelectorAll(".faq-q").forEach(btn => {
    btn.addEventListener("click", () => {
      const panel = $(btn.getAttribute("aria-controls"));
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });
}

/* ---------- admin ---------- */
function openAdminLogin() {
  $("adminLoginModal").hidden = false;
  $("adminLoginError").hidden = true;
  $("adminPin").value = "";
  $("adminPin").focus();
}
function closeAdminLogin() { $("adminLoginModal").hidden = true; }
function openAdminPanel() {
  closeAdminLogin();
  $("adminPanel").hidden = false;
  document.body.style.overflow = "hidden";
  renderAdminServices(); renderAdminBookings();
  $("adminLogoutBtn").focus();
}
function closeAdminPanel() {
  $("adminPanel").hidden = true;
  document.body.style.overflow = "";
}
function adminNotice(msg) { $("adminNotice").textContent = msg; }

function renderAdminServices() {
  $("adminServicesCount").textContent = services.length;
  $("adminServicesList").innerHTML = services.map(s => `
    <div class="admin-row">
      <div><strong>${esc(s.icon || "✦")} ${esc(s.name)}</strong><br>
      <span class="muted small">${esc(s.category)} · ${formatEGP(s.price)} · ${s.duration} min</span></div>
      <div class="row-actions">
        <button type="button" class="btn btn-outline" data-edit-service="${esc(s.id)}">Edit</button>
        <button type="button" class="btn btn-danger" data-delete-service="${esc(s.id)}">Delete</button>
      </div>
    </div>`).join("") || `<p class="empty-state">No services. Add one, or reset to defaults.</p>`;
  document.querySelectorAll("[data-edit-service]").forEach(btn =>
    btn.addEventListener("click", () => startEditService(btn.dataset.editService)));
  document.querySelectorAll("[data-delete-service]").forEach(btn =>
    btn.addEventListener("click", () => deleteService(btn.dataset.deleteService)));
}
function renderAdminBookings() {
  const sorted = [...bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  $("adminBookingsCount").textContent = sorted.length;
  $("adminBookingsEmpty").hidden = sorted.length > 0;
  $("adminBookingsList").innerHTML = sorted.map(b => bookingRowHTML(b, true)).join("");
  bindCancelButtons($("adminBookingsList"));
}
function refreshCatalogue() {
  renderServices(); renderBookingOptions(); renderSlots(); updateBookingSummary(); renderAdminServices();
}
function startEditService(id) {
  const s = serviceById(id);
  if (!s) return;
  $("adminServiceId").value = s.id;
  $("adminServiceName").value = s.name;
  $("adminServiceCategory").value = s.category;
  $("adminServiceIcon").value = s.icon || "✦";
  $("adminServicePrice").value = s.price;
  $("adminServiceDuration").value = s.duration;
  $("adminServiceDesc").value = s.description;
  $("adminServiceFormTitle").textContent = "Edit service";
  $("adminServiceSubmit").textContent = "Save changes";
  $("adminServiceCancelEdit").hidden = false;
  $("adminServiceError").hidden = true;
  $("adminServiceName").focus();
}
function resetServiceForm() {
  $("adminServiceForm").reset();
  $("adminServiceId").value = "";
  $("adminServiceFormTitle").textContent = "Add a service";
  $("adminServiceSubmit").textContent = "Add service";
  $("adminServiceCancelEdit").hidden = true;
  $("adminServiceError").hidden = true;
}
function handleServiceSubmit(e) {
  e.preventDefault();
  const err = $("adminServiceError");
  const fail = msg => { err.textContent = msg; err.hidden = false; };
  err.hidden = true;
  const id = $("adminServiceId").value;
  const name = $("adminServiceName").value.trim();
  const category = $("adminServiceCategory").value;
  const icon = $("adminServiceIcon").value;
  const price = Number($("adminServicePrice").value);
  const duration = Number($("adminServiceDuration").value);
  const description = $("adminServiceDesc").value.trim();
  if (name.length < 2) return fail("Service name is required (at least 2 characters).");
  if (!CATEGORIES.includes(category)) return fail("Please choose a valid category.");
  if (!Number.isFinite(price) || price < 0) return fail("Price must be 0 or more (EGP).");
  if (!Number.isFinite(duration) || duration < 5) return fail("Duration must be at least 5 minutes.");
  if (description.length < 10) return fail("Description is required (at least 10 characters).");

  if (id) {
    const s = serviceById(id);
    if (!s) return fail("That service no longer exists.");
    Object.assign(s, { name, category, icon, price, duration, description });
    adminNotice(`Service "${name}" updated — the catalogue and booking form now show the change.`);
  } else {
    services.push({ id: "svc-" + Date.now().toString(36), name, category, icon, price, duration, description });
    adminNotice(`Service "${name}" added — it is now live in the catalogue and booking form.`);
  }
  saveServices();
  resetServiceForm();
  refreshCatalogue();
}
function deleteService(id) {
  const s = serviceById(id);
  if (!s) return;
  if (!window.confirm(`Delete service "${s.name}"? Existing bookings keep their details.`)) return;
  services = services.filter(x => x.id !== id);
  saveServices();
  if ($("adminServiceId").value === id) resetServiceForm();
  refreshCatalogue();
  adminNotice(`Service "${s.name}" deleted.`);
}

/* ---------- init ---------- */
function init() {
  // mobile nav
  const toggle = $("navToggle"), nav = $("mainNav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
  }));

  renderFilters(); renderServices(); renderStylists(); renderFaqs();
  renderBookingOptions(); renderMyBookings();

  const dateInput = $("bookingDate");
  const today = new Date();
  dateInput.min = toISODate(today);
  dateInput.max = toISODate(new Date(Date.now() + 30 * 86400000));
  dateInput.value = toISODate(today);
  renderSlots(); updateBookingSummary();

  $("serviceSearch").addEventListener("input", e => { searchTerm = e.target.value; renderServices(); });
  $("bookingService").addEventListener("change", updateBookingSummary);
  $("bookingStylist").addEventListener("change", () => { renderSlots(); updateBookingSummary(); });
  dateInput.addEventListener("change", () => { selectedSlot = null; renderSlots(); updateBookingSummary(); });
  $("bookingForm").addEventListener("submit", handleBookingSubmit);

  // admin wiring
  $("adminOpenBtn").addEventListener("click", openAdminLogin);
  $("adminOpenBtnFooter").addEventListener("click", openAdminLogin);
  document.querySelectorAll("[data-close-login]").forEach(el => el.addEventListener("click", closeAdminLogin));
  $("adminLoginForm").addEventListener("submit", e => {
    e.preventDefault();
    if ($("adminPin").value.trim() === ADMIN_PIN) openAdminPanel();
    else { $("adminLoginError").hidden = false; $("adminPin").select(); }
  });
  $("adminLogoutBtn").addEventListener("click", () => { closeAdminPanel(); adminNotice(""); });
  $("adminResetBtn").addEventListener("click", () => {
    if (!window.confirm("Reset all services to the original 12 defaults? Your edits and added services will be removed. Bookings are kept.")) return;
    services = DEFAULT_SERVICES.map(s => ({ ...s }));
    saveServices(); resetServiceForm(); refreshCatalogue();
    adminNotice("Services reset to the original defaults.");
  });
  $("adminServiceForm").addEventListener("submit", handleServiceSubmit);
  $("adminServiceCancelEdit").addEventListener("click", resetServiceForm);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeAdminLogin(); if (!$("adminPanel").hidden) closeAdminPanel(); }
  });
}
document.addEventListener("DOMContentLoaded", init);
