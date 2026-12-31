/* ================= JulHomes Application Logic ================= */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    customListings: 'julhomes_custom_listings_v1',
    bookings: 'julhomes_bookings_v1',
    wishlist: 'julhomes_wishlist_v1',
    reviews: 'julhomes_reviews_v1',
    currency: 'julhomes_currency_v1'
  };

  /* ---------- Utilities ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Storage quota exceeded or unavailable
    }
  }

  function toISODate(date) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISODate(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }

  function addDays(date, n) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  }

  function diffNights(startISO, endISO) {
    const s = parseISODate(startISO);
    const e = parseISODate(endISO);
    if (!s || !e) return 0;
    const ms = e.getTime() - s.getTime();
    return Math.max(0, Math.round(ms / 86400000));
  }

  function formatShortDate(iso) {
    const d = parseISODate(iso);
    if (!d) return 'Add dates';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatFullDate(iso) {
    const d = parseISODate(iso);
    if (!d) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function getToday() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function getCurrencyObj() {
    return JUL_CURRENCIES[state.currency] || JUL_CURRENCIES.MYR;
  }

  function convertFromMYR(myr) {
    return Math.round(myr * getCurrencyObj().rate);
  }

  function formatMoney(myr, opts = {}) {
    const cur = getCurrencyObj();
    const val = Math.round(myr * cur.rate);
    const formatted = val.toLocaleString('en-US');
    return opts.compact ? `${cur.symbol}${formatted}` : `${cur.symbol} ${formatted}`;
  }

  function calculatePricing(listing, nights) {
    const safeNights = Math.max(1, nights || 1);
    const base = listing.priceMYR * safeNights;
    let discountRate = 0;
    let discountLabel = '';
    if (safeNights >= 28) {
      discountRate = 0.18;
      discountLabel = 'Monthly stay discount (18% off)';
    } else if (safeNights >= 7) {
      discountRate = 0.10;
      discountLabel = 'Weekly stay discount (10% off)';
    }
    const discount = Math.round(base * discountRate);
    const cleaningFee = listing.cleaningFeeMYR || 100;
    const serviceFee = Math.round((base - discount) * 0.11);
    const total = base - discount + cleaningFee + serviceFee;
    return {
      nights: safeNights,
      nightly: listing.priceMYR,
      base,
      discountRate,
      discountLabel,
      discount,
      cleaningFee,
      serviceFee,
      total
    };
  }

  function generateRef() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'JH-';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function toast(message) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  /* ---------- Icons ---------- */
  function categoryIcon(id) {
    const icons = {
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      waves: '<path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" transform="translate(0 1)"/>',
      villa: '<path d="M3 11L12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
      pool: '<path d="M2 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M7 15V6a2 2 0 0 1 4 0"/><path d="M15 15V6a2 2 0 0 1 4 0"/><line x1="7" y1="10" x2="15" y2="10"/>',
      cabin: '<path d="M3 20L12 4l9 16H3z"/><path d="M9 20l3-6 3 6"/>',
      palm: '<path d="M13 20v-9"/><path d="M13 11c-2-4-6-5-9-3 3 0 5 1 6 4"/><path d="M13 11c2-4 6-5 9-3-3 0-5 1-6 4"/><path d="M13 11c-1-5 1-8 5-8-2 2-3 4-2 7"/>',
      arch: '<path d="M4 20h16"/><path d="M6 20V10a6 6 0 0 1 12 0v10"/><path d="M10 20v-5a2 2 0 0 1 4 0v5"/>',
      building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
      hills: '<path d="M2 20l7-11 4.5 6 3.5-4 5 9H2z"/>',
      sparkle: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[id] || icons.grid}</svg>`;
  }

  function amenityIcon(id) {
    const map = {
      wifi: '<path d="M5 12.55a11 11 0 0 1 14 0"/><path d="M8.5 16a6 6 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>',
      pool: '<path d="M2 18c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M7 14V6a2 2 0 0 1 4 0"/><path d="M15 14V6a2 2 0 0 1 4 0"/>',
      kitchen: '<path d="M4 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3"/><path d="M6 12v9"/><path d="M17 3v18"/><path d="M17 3c2 2 3 5 3 8h-3"/>',
      ac: '<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>',
      parking: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16V8h4a2.5 2.5 0 0 1 0 5H9"/>',
      workspace: '<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/>',
      washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><circle cx="8" cy="6.5" r="0.8" fill="currentColor"/>',
      pet: '<circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="5.5" cy="12" r="1.5"/><circle cx="18.5" cy="12" r="1.5"/><path d="M12 12c-2.5 0-4.5 2.5-4.5 4.8 0 1.4 1.1 2.2 2.5 2.2.8 0 1.4-.3 2-.3s1.2.3 2 .3c1.4 0 2.5-.8 2.5-2.2C16.5 14.5 14.5 12 12 12z"/>',
      view: '<path d="M3 18l6-7 4 4.5 3-3.5 5 6H3z"/><circle cx="16.5" cy="6.5" r="2"/>',
      checkin: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${map[id] || map.checkin}</svg>`;
  }

  /* ---------- State ---------- */
  const state = {
    currency: loadJSON(STORAGE_KEYS.currency, 'MYR'),
    customListings: loadJSON(STORAGE_KEYS.customListings, []),
    bookings: loadJSON(STORAGE_KEYS.bookings, []),
    wishlist: loadJSON(STORAGE_KEYS.wishlist, []),
    extraReviews: loadJSON(STORAGE_KEYS.reviews, {}),

    // Search & Filters
    query: '',
    checkIn: null,
    checkOut: null,
    guests: { adults: 2, children: 0, infants: 0, pets: 0 },
    category: 'All',
    sort: 'recommended',
    showTotal: false,
    filters: {
      minPriceMYR: 0,
      maxPriceMYR: 3500,
      bedrooms: 0,
      beds: 0,
      bathrooms: 0,
      amenities: [],
      instantBook: false,
      superhost: false
    },

    // UI state
    mapOpen: false,
    mapRegion: 'all',
    selectedMapId: null,
    calMonthOffset: 0,
    activeDetailId: null,
    cardSlideIndex: {},
    lightbox: { images: [], index: 0 },
    hostSelectedPreset: JUL_PRESET_PHOTOS[0].src,
    hostUploadedDataURL: null,
    editingTripId: null
  };

  function allListings() {
    return [...state.customListings, ...JUL_SEED_LISTINGS];
  }

  function getListingById(id) {
    return allListings().find(l => l.id === id);
  }

  function getListingReviews(listing) {
    const added = state.extraReviews[listing.id] || [];
    return [...added, ...(listing.reviews || [])];
  }

  function getSelectedNights() {
    return diffNights(state.checkIn, state.checkOut);
  }

  function getGuestCount() {
    return state.guests.adults + state.guests.children;
  }

  function activeFilterCount() {
    const f = state.filters;
    let count = 0;
    if (f.minPriceMYR > 0 || f.maxPriceMYR < 3500) count++;
    if (f.bedrooms > 0) count++;
    if (f.beds > 0) count++;
    if (f.bathrooms > 0) count++;
    count += f.amenities.length;
    if (f.instantBook) count++;
    if (f.superhost) count++;
    return count;
  }

  function getFilteredListings() {
    const q = state.query.trim().toLowerCase();
    const guestTotal = getGuestCount();
    const f = state.filters;

    let list = allListings().filter(item => {
      if (q) {
        const hay = `${item.title} ${item.city} ${item.country} ${item.area} ${item.propertyType} ${item.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.category !== 'All' && !item.categories.includes(state.category)) return false;
      if (guestTotal > item.guests) return false;
      if (item.priceMYR < f.minPriceMYR || item.priceMYR > f.maxPriceMYR) return false;
      if (f.bedrooms > 0 && item.bedrooms < f.bedrooms) return false;
      if (f.beds > 0 && item.beds < f.beds) return false;
      if (f.bathrooms > 0 && item.bathrooms < f.bathrooms) return false;
      if (f.instantBook && !item.instantBook) return false;
      if (f.superhost && !item.superhost) return false;
      if (f.amenities.length && !f.amenities.every(a => item.amenities.includes(a))) return false;
      if (state.guests.pets > 0 && !item.amenities.includes('pet')) return false;
      return true;
    });

    switch (state.sort) {
      case 'price-asc':
        list.sort((a, b) => a.priceMYR - b.priceMYR);
        break;
      case 'price-desc':
        list.sort((a, b) => b.priceMYR - a.priceMYR);
        break;
      case 'rating-desc':
        list.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
        break;
      default:
        list.sort((a, b) => (b.guestFavorite ? 1 : 0) - (a.guestFavorite ? 1 : 0) || b.rating - a.rating);
    }

    return list;
  }

  /* ---------- Render Header & Search ---------- */
  function syncHeaderUI() {
    $('#currencyCodeLabel').textContent = state.currency;
    $('#footerCurrencyInfo').textContent = `Currency: ${state.currency} (${getCurrencyObj().symbol})`;

    const nights = getSelectedNights();
    const ciEl = $('#checkInDisplay');
    const coEl = $('#checkOutDisplay');

    if (state.checkIn) {
      ciEl.textContent = formatShortDate(state.checkIn);
      ciEl.classList.add('filled');
    } else {
      ciEl.textContent = 'Add dates';
      ciEl.classList.remove('filled');
    }

    if (state.checkOut) {
      coEl.textContent = formatShortDate(state.checkOut);
      coEl.classList.add('filled');
    } else {
      coEl.textContent = 'Add dates';
      coEl.classList.remove('filled');
    }

    const totalGuests = getGuestCount();
    const guestsEl = $('#guestsDisplay');
    const parts = [];
    if (totalGuests > 0) parts.push(`${totalGuests} guest${totalGuests > 1 ? 's' : ''}`);
    if (state.guests.infants > 0) parts.push(`${state.guests.infants} infant${state.guests.infants > 1 ? 's' : ''}`);
    if (state.guests.pets > 0) parts.push(`${state.guests.pets} pet${state.guests.pets > 1 ? 's' : ''}`);
    guestsEl.textContent = parts.length ? parts.join(', ') : 'Add guests';
    guestsEl.classList.toggle('filled', totalGuests > 0);

    $('#countAdults').textContent = state.guests.adults;
    $('#countChildren').textContent = state.guests.children;
    $('#countInfants').textContent = state.guests.infants;
    $('#countPets').textContent = state.guests.pets;

    // Disable decrement bounds
    $$('.step-btn').forEach(btn => {
      const k = btn.dataset.guest;
      const d = Number(btn.dataset.delta);
      const val = state.guests[k];
      if (d < 0) btn.disabled = k === 'adults' ? val <= 1 : val <= 0;
      else btn.disabled = val >= 12;
    });

    // Mobile search summary
    $('#mobileSearchWhere').textContent = state.query ? state.query : 'Where to?';
    const dateMeta = nights > 0 ? `${formatShortDate(state.checkIn)} – ${formatShortDate(state.checkOut)} (${nights}d)` : 'Any days';
    $('#mobileSearchMeta').textContent = `${dateMeta} · ${totalGuests} guest${totalGuests > 1 ? 's' : ''}`;

    // Badges
    const confirmedCount = state.bookings.filter(b => b.status === 'confirmed').length;
    const badge = $('#tripsBadge');
    badge.textContent = confirmedCount;
    badge.hidden = confirmedCount === 0;
    $('#menuTripsCount').textContent = confirmedCount;
    $('#menuWishlistsCount').textContent = state.wishlist.length;

    // Filter badge
    const fc = activeFilterCount();
    const fBadge = $('#filterCountBadge');
    fBadge.textContent = fc;
    fBadge.hidden = fc === 0;
  }

  function renderCurrencyMenu() {
    const menu = $('#currencyMenu');
    menu.innerHTML = Object.values(JUL_CURRENCIES).map(c => `
      <button type="button" class="menu-item ${c.code === state.currency ? 'active-curr' : ''}" data-curr="${c.code}">
        <span>${c.name}</span>
        <span class="menu-meta">${c.symbol} ${c.code}</span>
      </button>
    `).join('');
    $$('[data-curr]', menu).forEach(btn => {
      btn.addEventListener('click', () => {
        state.currency = btn.dataset.curr;
        saveJSON(STORAGE_KEYS.currency, state.currency);
        menu.hidden = true;
        renderAll();
        toast(`Prices updated to ${state.currency}`);
      });
    });
  }

  function renderDestinationSuggestions(filterText = '') {
    const container = $('#destinationSuggestions');
    const q = filterText.trim().toLowerCase();
    const matches = JUL_SUGGESTED_DESTINATIONS.filter(d =>
      !q || d.label.toLowerCase().includes(q) || d.sub.toLowerCase().includes(q)
    );
    const items = matches.length ? matches : [{ label: filterText.trim(), sub: 'Search all stays matching this area', query: filterText.trim() }];

    container.innerHTML = items.map(d => `
      <button type="button" class="dest-item" data-dest="${escapeHtml(d.query)}">
        <span class="dest-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        </span>
        <span class="dest-info">
          <strong>${escapeHtml(d.label)}</strong>
          <span>${escapeHtml(d.sub)}</span>
        </span>
      </button>
    `).join('');

    $$('.dest-item', container).forEach(btn => {
      btn.addEventListener('click', () => {
        state.query = btn.dataset.dest;
        $('#searchWhereInput').value = state.query;
        openPopover('dates');
        renderAll();
      });
    });
  }

  /* ---------- Dual-Month Calendar ---------- */
  function renderCalendar() {
    const container = $('#searchCalendar');
    const today = getToday();
    const todayISO = toISODate(today);

    const nights = getSelectedNights();
    if (!state.checkIn) {
      $('#datesPopoverTitle').textContent = 'Select check-in date';
    } else if (!state.checkOut) {
      $('#datesPopoverTitle').textContent = `Check-in ${formatShortDate(state.checkIn)} — pick check-out`;
    } else {
      $('#datesPopoverTitle').textContent = `${nights} night${nights > 1 ? 's' : ''} · ${formatShortDate(state.checkIn)} – ${formatShortDate(state.checkOut)}`;
    }

    // Highlight active preset
    $$('.preset-chip').forEach(chip => {
      chip.classList.toggle('active', nights > 0 && Number(chip.dataset.nights) === nights);
    });

    const months = [0, 1].map(idx => {
      const mDate = new Date(today.getFullYear(), today.getMonth() + state.calMonthOffset + idx, 1);
      return buildMonthHTML(mDate, idx, today, todayISO);
    });

    container.innerHTML = months.join('');

    const prevBtn = $('#calPrevBtn');
    const nextBtn = $('#calNextBtn');
    if (prevBtn) {
      prevBtn.disabled = state.calMonthOffset <= 0;
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (state.calMonthOffset > 0) {
          state.calMonthOffset--;
          renderCalendar();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.calMonthOffset++;
        renderCalendar();
      });
    }

    $$('.cal-day[data-iso]', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const iso = btn.dataset.iso;
        if (!state.checkIn || (state.checkIn && state.checkOut)) {
          state.checkIn = iso;
          state.checkOut = null;
        } else {
          if (iso <= state.checkIn) {
            state.checkIn = iso;
            state.checkOut = null;
          } else {
            state.checkOut = iso;
          }
        }
        renderCalendar();
        syncHeaderUI();
        renderAll();
      });
    });
  }

  function buildMonthHTML(mDate, idx, today, todayISO) {
    const year = mDate.getFullYear();
    const month = mDate.getMonth();
    const monthTitle = mDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    let cells = '';
    for (let i = 0; i < firstDay; i++) cells += '<span class="cal-day empty"></span>';

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      const iso = toISODate(d);
      const isPast = d < today;
      const classes = ['cal-day'];
      if (isPast) classes.push('past');
      if (iso === todayISO) classes.push('today');
      if (state.checkIn && !state.checkOut && iso === state.checkIn) classes.push('selected-single');
      if (state.checkIn && state.checkOut) {
        if (iso === state.checkIn) classes.push('range-start');
        else if (iso === state.checkOut) classes.push('range-end');
        else if (iso > state.checkIn && iso < state.checkOut) classes.push('in-range');
      }
      cells += `<button type="button" class="${classes.join(' ')}" ${isPast ? 'disabled' : `data-iso="${iso}"`}>${day}</button>`;
    }

    const leftNav = idx === 0
      ? `<button type="button" class="cal-nav-btn" id="calPrevBtn" aria-label="Previous month">‹</button>`
      : `<span style="width:32px"></span>`;
    const rightNav = idx === 1
      ? `<button type="button" class="cal-nav-btn" id="calNextBtn" aria-label="Next month">›</button>`
      : `<span style="width:32px"></span>`;

    return `
      <div class="cal-month">
        <div class="cal-month-head">${leftNav}<span>${monthTitle}</span>${rightNav}</div>
        <div class="cal-weekdays">${weekdays.map(w => `<span>${w}</span>`).join('')}</div>
        <div class="cal-days">${cells}</div>
      </div>
    `;
  }

  /* ---------- Popover Controls ---------- */
  function openPopover(name) {
    const map = { where: '#popoverWhere', dates: '#popoverDates', guests: '#popoverGuests' };
    Object.entries(map).forEach(([k, sel]) => {
      $(sel).hidden = k !== name;
    });
    $$('.search-seg').forEach(seg => seg.classList.remove('active'));
    if (name === 'where') {
      $('#segWhere').classList.add('active');
      renderDestinationSuggestions($('#searchWhereInput').value);
      setTimeout(() => $('#searchWhereInput').focus(), 20);
    } else if (name === 'dates') {
      $('#segCheckIn').classList.add('active');
      renderCalendar();
    } else if (name === 'guests') {
      $('#segGuests').classList.add('active');
    }
    $('.search-bar').classList.toggle('has-active', Boolean(name));
  }

  function closeAllPopovers() {
    ['#popoverWhere', '#popoverDates', '#popoverGuests', '#currencyMenu', '#accountMenu'].forEach(sel => {
      const el = $(sel);
      if (el) el.hidden = true;
    });
    $$('.search-seg').forEach(seg => seg.classList.remove('active'));
    $('.search-bar').classList.remove('has-active');
  }

  /* ---------- Categories ---------- */
  function renderCategories() {
    const strip = $('#categoriesStrip');
    strip.innerHTML = JUL_CATEGORIES.map(cat => `
      <button type="button" class="cat-btn ${state.category === cat.id ? 'active' : ''}" data-cat="${cat.id}" role="tab" aria-selected="${state.category === cat.id}">
        ${categoryIcon(cat.icon)}
        <span>${cat.label}</span>
      </button>
    `).join('');

    $$('.cat-btn', strip).forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        renderCategories();
        renderListingsAndMap();
        renderSummary();
      });
    });

    updateCategoryArrows();
  }

  function updateCategoryArrows() {
    const strip = $('#categoriesStrip');
    $('#catScrollLeft').hidden = strip.scrollLeft <= 6;
    $('#catScrollRight').hidden = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 6;
  }

  /* ---------- Summary & Chips ---------- */
  function renderSummary(filteredCount) {
    const list = filteredCount !== undefined ? { length: filteredCount } : getFilteredListings();
    const nights = getSelectedNights();
    const guests = getGuestCount();

    const headline = state.query
      ? `Stays in ${state.query}`
      : state.category !== 'All'
        ? `${state.category} stays`
        : 'Explore stays worldwide';

    $('#resultsHeadline').textContent = headline;

    const subParts = [`${list.length} home${list.length === 1 ? '' : 's'}`];
    if (nights > 0) subParts.push(`${nights} night${nights > 1 ? 's' : ''} (${formatShortDate(state.checkIn)} – ${formatShortDate(state.checkOut)})`);
    else subParts.push('Flexible nightly stays');
    subParts.push(`${guests} guest${guests > 1 ? 's' : ''}`);
    $('#resultsSubline').textContent = subParts.join(' · ');

    const chips = [];
    if (state.query) chips.push({ label: state.query, clear: () => { state.query = ''; $('#searchWhereInput').value = ''; } });
    if (nights > 0) {
      chips.push({ label: `${nights} night${nights > 1 ? 's' : ''}`, clear: () => { state.checkIn = null; state.checkOut = null; } });
      if (nights >= 28) chips.push({ label: '18% monthly savings applied', discount: true });
      else if (nights >= 7) chips.push({ label: '10% weekly savings applied', discount: true });
    }
    if (state.category !== 'All') chips.push({ label: state.category, clear: () => { state.category = 'All'; } });
    if (activeFilterCount() > 0) {
      chips.push({ label: `${activeFilterCount()} filter${activeFilterCount() > 1 ? 's' : ''}`, clear: resetFiltersOnly });
    }

    const chipsEl = $('#activeChips');
    chipsEl.innerHTML = chips.map((c, idx) =>
      c.discount
        ? `<span class="active-chip discount-chip">${escapeHtml(c.label)}</span>`
        : `<span class="active-chip">${escapeHtml(c.label)} <button type="button" data-chip-idx="${idx}" aria-label="Remove filter">×</button></span>`
    ).join('');

    $$('[data-chip-idx]', chipsEl).forEach(btn => {
      btn.addEventListener('click', () => {
        const chip = chips[Number(btn.dataset.chipIdx)];
        if (chip && chip.clear) {
          chip.clear();
          renderAll();
        }
      });
    });
  }

  /* ---------- Listings Grid ---------- */
  function buildCardHTML(listing, idx = 0) {
    const isSaved = state.wishlist.includes(listing.id);
    const nights = getSelectedNights();
    const displayNights = nights > 0 ? nights : 3;
    const pricing = calculatePricing(listing, nights > 0 ? nights : 1);
    const totalPricing = calculatePricing(listing, displayNights);
    const slideIdx = state.cardSlideIndex[listing.id] || 0;
    const gallery = listing.gallery && listing.gallery.length ? listing.gallery : [{ src: listing.image, pos: '50% 50%', zoom: 1 }];

    const slidesHTML = gallery.map(g =>
      `<img class="card-img" src="${escapeHtml(g.src)}" alt="${escapeHtml(listing.title)}" loading="lazy" style="object-position:${g.pos || '50% 50%'}; transform:${g.zoom && g.zoom > 1 ? `scale(${g.zoom})` : 'none'}" />`
    ).join('');

    let badgeHTML = '';
    if (nights >= 28) badgeHTML = `<span class="card-badge discount">18% off stay</span>`;
    else if (nights >= 7) badgeHTML = `<span class="card-badge discount">10% off stay</span>`;
    else if (listing.guestFavorite) badgeHTML = `<span class="card-badge">Guest favorite</span>`;

    const primaryPrice = state.showTotal
      ? `${formatMoney(totalPricing.total)} <span class="card-price-unit">total (${displayNights}n)</span>`
      : `${formatMoney(listing.priceMYR)} <span class="card-price-unit">night</span>`;

    const secondaryPrice = state.showTotal
      ? `${formatMoney(listing.priceMYR)} / night`
      : nights > 0
        ? `${formatMoney(pricing.total)} total`
        : `${listing.bedrooms} bed · ${listing.guests} guests`;

    return `
      <article class="listing-card" data-id="${escapeHtml(listing.id)}" style="animation-delay:${Math.min(idx * 40, 280)}ms">
        <div class="card-media">
          <div class="card-track" style="transform:translateX(-${slideIdx * 100}%)">
            ${slidesHTML}
          </div>
          ${badgeHTML}
          <button type="button" class="heart-btn ${isSaved ? 'saved' : ''}" data-save-id="${escapeHtml(listing.id)}" aria-label="${isSaved ? 'Remove from wishlist' : 'Save to wishlist'}">
            <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          ${gallery.length > 1 ? `
            <button type="button" class="card-nav prev" data-slide="${escapeHtml(listing.id)}" data-dir="-1" aria-label="Previous image">‹</button>
            <button type="button" class="card-nav next" data-slide="${escapeHtml(listing.id)}" data-dir="1" aria-label="Next image">›</button>
            <div class="card-dots">
              ${gallery.map((_, i) => `<span class="card-dot ${i === slideIdx ? 'active' : ''}"></span>`).join('')}
            </div>
          ` : ''}
        </div>
        <div class="card-top-row">
          <span class="card-location">${escapeHtml(listing.city)}, ${escapeHtml(listing.country)}</span>
          <span class="card-rating">
            <svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            ${Number(listing.rating).toFixed(2)}
          </span>
        </div>
        <p class="card-title">${escapeHtml(listing.title)}</p>
        <p class="card-meta">${escapeHtml(listing.propertyType)} · ${escapeHtml(listing.host.name)}</p>
        <div class="card-price-row">
          <span class="card-price-main">${primaryPrice}</span>
          <span class="card-price-total" ${nights === 0 && !state.showTotal ? 'style="text-decoration:none"' : ''}>${secondaryPrice}</span>
        </div>
      </article>
    `;
  }

  function renderListingsAndMap() {
    const filtered = getFilteredListings();
    renderSummary(filtered.length);

    const grid = $('#listingsGrid');
    const empty = $('#emptyState');

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
    } else {
      empty.hidden = true;
      const showHostCard = state.category === 'All' && !state.query && activeFilterCount() === 0 && filtered.length % 4 === 3;
      const hostTileHTML = showHostCard ? `
        <button type="button" class="host-cta-card" id="gridHostCtaCard">
          <div class="host-cta-visual">
            <div class="host-cta-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 11L12 4l9 7"/><path d="M5 10v10h14V10"/><line x1="12" y1="13" x2="12" y2="17"/><line x1="10" y1="15" x2="14" y2="15"/>
              </svg>
            </div>
            <h3>Share your space on JulHomes</h3>
            <p>List your house, villa, or loft in under a minute and earn from flexible nightly stays.</p>
            <span class="host-cta-btn">List your home →</span>
          </div>
        </button>
      ` : '';
      grid.innerHTML = filtered.map((l, idx) => buildCardHTML(l, idx)).join('') + hostTileHTML;
      bindCardInteractions(grid);
      const ctaBtn = $('#gridHostCtaCard', grid);
      if (ctaBtn) ctaBtn.addEventListener('click', openHostModal);
    }

    renderMap(filtered);
  }

  function bindCardInteractions(container) {
    $$('.listing-card', container).forEach(card => {
      const id = card.dataset.id;
      card.addEventListener('click', (e) => {
        if (e.target.closest('.heart-btn') || e.target.closest('.card-nav')) return;
        openDetailModal(id);
      });
      card.addEventListener('mouseenter', () => {
        const pin = $(`.map-pin[data-pin-id="${id}"]`);
        if (pin) pin.classList.add('hovered');
      });
      card.addEventListener('mouseleave', () => {
        const pin = $(`.map-pin[data-pin-id="${id}"]`);
        if (pin) pin.classList.remove('hovered');
      });
    });

    $$('[data-save-id]', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWishlist(btn.dataset.saveId);
      });
    });

    $$('[data-slide]', container).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.slide;
        const dir = Number(btn.dataset.dir);
        const listing = getListingById(id);
        const len = listing.gallery.length;
        const cur = state.cardSlideIndex[id] || 0;
        const next = (cur + dir + len) % len;
        state.cardSlideIndex[id] = next;
        const card = btn.closest('.listing-card');
        $('.card-track', card).style.transform = `translateX(-${next * 100}%)`;
        $$('.card-dot', card).forEach((dot, i) => dot.classList.toggle('active', i === next));
      });
    });
  }

  /* ---------- Interactive Map ---------- */
  function renderMap(listings) {
    const layout = $('#catalogLayout');
    const panel = $('#mapPanel');
    layout.classList.toggle('map-open', state.mapOpen);
    panel.hidden = !state.mapOpen;
    $('#toggleMapLabel').textContent = state.mapOpen ? 'Show list' : 'Show map';

    if (!state.mapOpen) return;

    const svg = $('.map-world-svg');
    const view = JUL_REGION_VIEWS[state.mapRegion] || JUL_REGION_VIEWS.all;
    svg.style.transform = `scale(${view.scale}) translate(${view.x}%, ${view.y}%)`;

    const pinsLayer = $('#mapPinsLayer');
    const nights = getSelectedNights();

    pinsLayer.innerHTML = listings.map(l => {
      // Transform pin position relative to region focus
      const px = ((l.mapX - 50) * view.scale) + 50 + (view.x * view.scale);
      const py = ((l.mapY - 50) * view.scale) + 50 + (view.y * view.scale);
      if (px < 4 || px > 96 || py < 6 || py > 92) return '';
      const label = state.showTotal && nights > 0
        ? formatMoney(calculatePricing(l, nights).total, { compact: true })
        : formatMoney(l.priceMYR, { compact: true });
      return `<button type="button" class="map-pin ${state.selectedMapId === l.id ? 'active' : ''}" data-pin-id="${escapeHtml(l.id)}" style="left:${px}%; top:${py}%">${label}</button>`;
    }).join('');

    $$('.map-pin', pinsLayer).forEach(pin => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        state.selectedMapId = pin.dataset.pinId;
        renderMap(listings);
        showMapPreview(state.selectedMapId);
      });
    });

    if (state.selectedMapId && listings.some(l => l.id === state.selectedMapId)) {
      showMapPreview(state.selectedMapId);
    } else {
      $('#mapPreviewCard').hidden = true;
    }
  }

  function showMapPreview(id) {
    const l = getListingById(id);
    const box = $('#mapPreviewCard');
    if (!l) { box.hidden = true; return; }
    const nights = getSelectedNights();
    const priceText = nights > 0
      ? `<strong>${formatMoney(calculatePricing(l, nights).total)}</strong> total (${nights} nights)`
      : `<strong>${formatMoney(l.priceMYR)}</strong> / night`;

    box.innerHTML = `
      <button type="button" class="map-preview-close" id="closeMapPreview" aria-label="Close preview">×</button>
      <img class="map-preview-img" src="${escapeHtml(l.image)}" alt="${escapeHtml(l.title)}" />
      <div class="map-preview-info">
        <div class="card-top-row">
          <span class="card-location">${escapeHtml(l.city)}, ${escapeHtml(l.country)}</span>
          <span class="card-rating">★ ${Number(l.rating).toFixed(2)}</span>
        </div>
        <p class="card-title">${escapeHtml(l.title)}</p>
        <p style="margin:6px 0 0; font-size:13px">${priceText}</p>
      </div>
    `;
    box.hidden = false;
    $('#closeMapPreview', box).addEventListener('click', (e) => {
      e.stopPropagation();
      state.selectedMapId = null;
      box.hidden = true;
      $$('.map-pin').forEach(p => p.classList.remove('active'));
    });
    box.onclick = (e) => {
      if (e.target.closest('#closeMapPreview')) return;
      openDetailModal(l.id);
    };
  }

  /* ---------- Wishlist ---------- */
  function toggleWishlist(id) {
    const idx = state.wishlist.indexOf(id);
    if (idx === -1) {
      state.wishlist.push(id);
      toast('Saved to your wishlists');
    } else {
      state.wishlist.splice(idx, 1);
      toast('Removed from wishlists');
    }
    saveJSON(STORAGE_KEYS.wishlist, state.wishlist);
    syncHeaderUI();
    renderListingsAndMap();
    if (state.activeDetailId === id) {
      updateDetailSaveBtn(id);
    }
    if (!$('#wishlistsModal').hidden) renderWishlistsModal();
  }

  function updateDetailSaveBtn(id) {
    const saved = state.wishlist.includes(id);
    $('#detailSaveBtn').classList.toggle('saved', saved);
    $('#detailSaveLabel').textContent = saved ? 'Saved' : 'Save';
  }

  /* ---------- Property Detail Modal ---------- */
  function openDetailModal(id) {
    const listing = getListingById(id);
    if (!listing) return;
    closeAllPopovers();
    state.activeDetailId = id;
    updateDetailSaveBtn(id);

    // Ensure sensible default dates in the booking widget if user hasn't picked any yet
    if (!state.checkIn || !state.checkOut) {
      const start = addDays(getToday(), 3);
      state.detailCheckIn = toISODate(start);
      state.detailCheckOut = toISODate(addDays(start, 4));
    } else {
      state.detailCheckIn = state.checkIn;
      state.detailCheckOut = state.checkOut;
    }
    state.detailGuests = Math.min(Math.max(1, getGuestCount()), listing.guests);

    renderDetailBody(listing);
    $('#detailModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function renderDetailBody(listing) {
    const body = $('#detailBody');
    const gallery = listing.gallery && listing.gallery.length
      ? listing.gallery
      : [{ src: listing.image, caption: listing.title, pos: '50% 50%', zoom: 1 }];
    const reviews = getListingReviews(listing);
    const totalReviews = listing.reviewsCount + ((state.extraReviews[listing.id] || []).length);

    const galleryHTML = gallery.slice(0, 5).map((g, i) => `
      <div class="gallery-tile ${i === 0 ? 'main' : ''}" data-open-lightbox="${i}">
        <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.caption || listing.title)}" style="object-position:${g.pos || '50% 50%'}; transform:${g.zoom && g.zoom > 1 ? `scale(${g.zoom})` : 'none'}" />
      </div>
    `).join('');

    const guestOptions = Array.from({ length: listing.guests }, (_, i) => i + 1)
      .map(n => `<option value="${n}" ${n === state.detailGuests ? 'selected' : ''}>${n} guest${n > 1 ? 's' : ''}</option>`).join('');

    const amenitiesHTML = listing.amenities.map(aid => {
      const found = JUL_AMENITIES.find(a => a.id === aid);
      if (!found) return '';
      return `<div class="amenity-item">${amenityIcon(aid)}<span>${escapeHtml(found.label)}</span></div>`;
    }).join('');

    const scoreCategories = [
      ['Cleanliness', Math.min(5, listing.rating + 0.02)],
      ['Accuracy', listing.rating],
      ['Check-in', Math.min(5, listing.rating + 0.03)],
      ['Communication', Math.min(5, listing.rating + 0.04)],
      ['Location', Math.max(4.7, listing.rating - 0.02)],
      ['Value', Math.max(4.65, listing.rating - 0.05)]
    ];

    body.innerHTML = `
      <div class="detail-header">
        <h1 class="detail-title" id="detailTitle">${escapeHtml(listing.title)}</h1>
        <div class="detail-meta-bar">
          <strong>★ ${Number(listing.rating).toFixed(2)}</strong>
          <span>·</span>
          <span>${totalReviews} reviews</span>
          ${listing.superhost ? `<span>·</span><strong>Superhost</strong>` : ''}
          <span>·</span>
          <span>${escapeHtml(listing.area)}</span>
        </div>
      </div>

      <div class="detail-gallery">
        ${galleryHTML}
        <button type="button" class="show-all-photos-btn" data-open-lightbox="0">Show all photos (${gallery.length})</button>
      </div>

      <div class="detail-columns">
        <div>
          <div class="detail-host-bar">
            <div>
              <h2>${escapeHtml(listing.propertyType)} hosted by ${escapeHtml(listing.host.name)}</h2>
              <p>${listing.guests} guests · ${listing.bedrooms} bedroom${listing.bedrooms > 1 ? 's' : ''} · ${listing.beds} bed${listing.beds > 1 ? 's' : ''} · ${listing.bathrooms} bath${listing.bathrooms > 1 ? 's' : ''}</p>
            </div>
            <div class="host-avatar">${escapeHtml(listing.host.name.charAt(0).toUpperCase())}</div>
          </div>

          <div class="detail-section">
            <div class="highlights-list">
              ${(listing.highlights || []).map(h => `
                <div class="highlight-item">
                  <svg class="highlight-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"/>
                  </svg>
                  <div>
                    <strong>${escapeHtml(h.title)}</strong>
                    <span>${escapeHtml(h.desc)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="detail-section">
            <h3>About this home</h3>
            <p class="detail-description">${escapeHtml(listing.description)}</p>
          </div>

          <div class="detail-section">
            <h3>What this place offers</h3>
            <div class="amenities-grid">${amenitiesHTML}</div>
          </div>

          <div class="detail-section">
            <div class="reviews-header">
              <h3 style="margin:0">★ ${Number(listing.rating).toFixed(2)} · ${totalReviews} reviews</h3>
            </div>
            <div class="reviews-summary-bars">
              ${scoreCategories.map(([label, score]) => `
                <div class="score-bar-row">
                  <span>${label}</span>
                  <div class="score-bar-track"><div class="score-bar-fill" style="width:${(score / 5) * 100}%"></div></div>
                  <strong>${score.toFixed(1)}</strong>
                </div>
              `).join('')}
            </div>
            <div class="reviews-grid">
              ${reviews.map(r => `
                <div class="review-card">
                  <div class="review-author">
                    <div class="review-avatar">${escapeHtml(r.author.charAt(0).toUpperCase())}</div>
                    <div>
                      <strong>${escapeHtml(r.author)}</strong>
                      <span>${escapeHtml(r.date)} · ★ ${r.rating}</span>
                    </div>
                  </div>
                  <p class="review-text">${escapeHtml(r.text)}</p>
                </div>
              `).join('')}
            </div>

            <form class="add-review-form" id="addReviewForm">
              <h4>Leave a guest review</h4>
              <div class="add-review-row">
                <input type="text" id="reviewAuthor" class="input-plain" required placeholder="Your name" />
                <select id="reviewRating" class="input-plain">
                  <option value="5">5 stars</option>
                  <option value="4.5">4.5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                </select>
              </div>
              <textarea id="reviewText" class="input-plain" rows="2" required placeholder="Share what you loved about this stay..."></textarea>
              <div>
                <button type="submit" class="btn-secondary">Post review</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Sticky Booking Calculator -->
        <aside class="booking-card">
          <div class="booking-price-head">
            <div class="booking-rate">${formatMoney(listing.priceMYR)} <span>night</span></div>
            <div class="booking-rating-mini">★ ${Number(listing.rating).toFixed(2)} · <span style="color:var(--ink-muted)">${totalReviews}</span></div>
          </div>

          <div class="booking-picker-box">
            <div class="booking-dates-split">
              <div class="booking-field">
                <label for="detailCheckInInput">Check-in</label>
                <input type="date" id="detailCheckInInput" min="${toISODate(getToday())}" value="${state.detailCheckIn}" />
              </div>
              <div class="booking-field">
                <label for="detailCheckOutInput">Check-out</label>
                <input type="date" id="detailCheckOutInput" min="${toISODate(addDays(parseISODate(state.detailCheckIn) || getToday(), 1))}" value="${state.detailCheckOut}" />
              </div>
            </div>
            <div class="booking-field">
              <label for="detailGuestsSelect">Guests</label>
              <select id="detailGuestsSelect">${guestOptions}</select>
            </div>
          </div>

          <div class="booking-quick-days">
            ${[1, 3, 5, 7, 14, 30].map(d => `
              <button type="button" class="mini-day-chip" data-quick-nights="${d}">${d} ${d === 1 ? 'night' : 'nights'}</button>
            `).join('')}
          </div>

          <button type="button" class="btn-primary full-width" id="reserveNowBtn">${listing.instantBook ? 'Reserve' : 'Request to book'}</button>
          <p class="booking-note">You won't be charged yet · Flexible day count</p>

          <div class="price-breakdown" id="detailPriceBreakdown"></div>
          <div id="detailDiscountBanner"></div>
        </aside>
      </div>
    `;

    // Bind gallery lightbox
    $$('[data-open-lightbox]', body).forEach(el => {
      el.addEventListener('click', () => openLightbox(gallery, Number(el.dataset.openLightbox)));
    });

    // Bind booking inputs
    const ciInput = $('#detailCheckInInput', body);
    const coInput = $('#detailCheckOutInput', body);
    const gSelect = $('#detailGuestsSelect', body);

    const refreshCalc = () => {
      state.detailCheckIn = ciInput.value;
      state.detailCheckOut = coInput.value;
      state.detailGuests = Number(gSelect.value);
      const ci = parseISODate(state.detailCheckIn);
      if (ci) {
        const minOut = toISODate(addDays(ci, 1));
        coInput.min = minOut;
        if (!state.detailCheckOut || state.detailCheckOut <= state.detailCheckIn) {
          state.detailCheckOut = toISODate(addDays(ci, 2));
          coInput.value = state.detailCheckOut;
        }
      }
      renderDetailPriceBreakdown(listing);
    };

    ciInput.addEventListener('change', refreshCalc);
    coInput.addEventListener('change', refreshCalc);
    gSelect.addEventListener('change', refreshCalc);

    $$('[data-quick-nights]', body).forEach(chip => {
      chip.addEventListener('click', () => {
        const n = Number(chip.dataset.quickNights);
        const start = parseISODate(state.detailCheckIn) || addDays(getToday(), 2);
        state.detailCheckIn = toISODate(start);
        state.detailCheckOut = toISODate(addDays(start, n));
        ciInput.value = state.detailCheckIn;
        coInput.value = state.detailCheckOut;
        renderDetailPriceBreakdown(listing);
      });
    });

    $('#reserveNowBtn', body).addEventListener('click', () => {
      const nights = diffNights(state.detailCheckIn, state.detailCheckOut);
      if (nights < 1) {
        toast('Please select at least 1 night');
        return;
      }
      openCheckoutModal(listing, state.detailCheckIn, state.detailCheckOut, state.detailGuests);
    });

    // Review form
    $('#addReviewForm', body).addEventListener('submit', (e) => {
      e.preventDefault();
      const author = $('#reviewAuthor', body).value.trim();
      const rating = Number($('#reviewRating', body).value);
      const text = $('#reviewText', body).value.trim();
      if (!author || !text) return;
      if (!state.extraReviews[listing.id]) state.extraReviews[listing.id] = [];
      state.extraReviews[listing.id].unshift({
        author,
        rating,
        text,
        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      });
      saveJSON(STORAGE_KEYS.reviews, state.extraReviews);
      toast('Thank you! Your review has been posted.');
      renderDetailBody(listing);
    });

    renderDetailPriceBreakdown(listing);
  }

  function renderDetailPriceBreakdown(listing) {
    const nights = diffNights(state.detailCheckIn, state.detailCheckOut);
    const breakdownEl = $('#detailPriceBreakdown');
    const bannerEl = $('#detailDiscountBanner');

    $$('[data-quick-nights]').forEach(c => {
      c.classList.toggle('active', Number(c.dataset.quickNights) === nights);
    });

    if (nights < 1) {
      breakdownEl.innerHTML = `<p style="font-size:13px; color:var(--accent); margin:0">Check-out must be after check-in.</p>`;
      bannerEl.innerHTML = '';
      return;
    }

    const p = calculatePricing(listing, nights);
    breakdownEl.innerHTML = `
      <div class="price-line">
        <span>${formatMoney(p.nightly)} × ${p.nights} night${p.nights > 1 ? 's' : ''}</span>
        <span>${formatMoney(p.base)}</span>
      </div>
      ${p.discount > 0 ? `
        <div class="price-line discount">
          <span>${p.discountLabel}</span>
          <span>−${formatMoney(p.discount)}</span>
        </div>
      ` : ''}
      <div class="price-line">
        <span>Cleaning fee</span>
        <span>${formatMoney(p.cleaningFee)}</span>
      </div>
      <div class="price-line">
        <span>JulHomes service fee</span>
        <span>${formatMoney(p.serviceFee)}</span>
      </div>
      <div class="price-line total">
        <span>Total</span>
        <span>${formatMoney(p.total)}</span>
      </div>
    `;

    if (p.nights >= 28) {
      bannerEl.innerHTML = `<div class="discount-banner">Monthly saver active — you're saving ${formatMoney(p.discount)} on this stay!</div>`;
    } else if (p.nights >= 7) {
      bannerEl.innerHTML = `<div class="discount-banner">Weekly saver active — you're saving ${formatMoney(p.discount)}!</div>`;
    } else {
      const need = 7 - p.nights;
      bannerEl.innerHTML = `<div class="discount-banner" style="background:var(--surface); color:var(--ink-secondary)">Tip: Stay ${need} more night${need > 1 ? 's' : ''} to unlock 10% weekly savings.</div>`;
    }
  }

  /* ---------- Checkout & Reservation Confirmation ---------- */
  function openCheckoutModal(listing, checkIn, checkOut, guests) {
    const nights = diffNights(checkIn, checkOut);
    const pricing = calculatePricing(listing, nights);
    let paymentMethod = 'card';

    const body = $('#checkoutBody');
    $('#checkoutModalTitle').textContent = 'Confirm and pay';
    body.innerHTML = `
      <div class="checkout-grid">
        <div>
          <div class="checkout-section">
            <h3>Your trip</h3>
            <div class="trip-line">
              <div>
                <strong>Dates</strong>
                <span>${formatFullDate(checkIn)} – ${formatFullDate(checkOut)} (${nights} night${nights > 1 ? 's' : ''})</span>
              </div>
              <button type="button" class="link-btn" id="checkoutEditBtn">Edit</button>
            </div>
            <div class="trip-line">
              <div>
                <strong>Guests</strong>
                <span>${guests} guest${guests > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          <form id="checkoutForm">
            <div class="checkout-section">
              <h3>Guest information</h3>
              <div class="form-grid-2">
                <label class="field-box full-span">
                  <span>Full name</span>
                  <input type="text" id="coName" required placeholder="e.g., Aizul Iman" />
                </label>
                <label class="field-box">
                  <span>Email address</span>
                  <input type="email" id="coEmail" required placeholder="you@example.com" />
                </label>
                <label class="field-box">
                  <span>Phone number</span>
                  <input type="tel" id="coPhone" required placeholder="+60 12 345 6789" />
                </label>
                <label class="field-box full-span">
                  <span>Special note for host (optional)</span>
                  <textarea id="coNote" rows="2" placeholder="Estimated arrival time or special request..."></textarea>
                </label>
              </div>
            </div>

            <div class="checkout-section">
              <h3>Payment method <small style="font-weight:500; color:var(--ink-muted)">(demo checkout)</small></h3>
              <div class="pay-methods">
                <button type="button" class="pay-method active" data-pay="card">Card</button>
                <button type="button" class="pay-method" data-pay="fpx">Online Banking</button>
                <button type="button" class="pay-method" data-pay="arrival">Pay at property</button>
              </div>
              <p style="margin:0; font-size:12.5px; color:var(--ink-muted)">No real payment is processed. Your reservation saves locally under <strong>My trips</strong>.</p>
            </div>

            <button type="submit" class="btn-primary full-width">Confirm reservation · ${formatMoney(pricing.total)}</button>
          </form>
        </div>

        <aside class="checkout-summary-card">
          <div class="checkout-listing-head">
            <img src="${escapeHtml(listing.image)}" alt="${escapeHtml(listing.title)}" />
            <div>
              <small>${escapeHtml(listing.propertyType)}</small>
              <h4>${escapeHtml(listing.title)}</h4>
              <small>★ ${Number(listing.rating).toFixed(2)} · ${escapeHtml(listing.city)}, ${escapeHtml(listing.country)}</small>
            </div>
          </div>
          <h3 style="margin:0 0 12px; font-size:16px">Price details</h3>
          <div class="price-breakdown">
            <div class="price-line">
              <span>${formatMoney(pricing.nightly)} × ${pricing.nights} night${pricing.nights > 1 ? 's' : ''}</span>
              <span>${formatMoney(pricing.base)}</span>
            </div>
            ${pricing.discount > 0 ? `
              <div class="price-line discount">
                <span>${pricing.discountLabel}</span>
                <span>−${formatMoney(pricing.discount)}</span>
              </div>
            ` : ''}
            <div class="price-line">
              <span>Cleaning fee</span>
              <span>${formatMoney(pricing.cleaningFee)}</span>
            </div>
            <div class="price-line">
              <span>JulHomes service fee</span>
              <span>${formatMoney(pricing.serviceFee)}</span>
            </div>
            <div class="price-line total">
              <span>Total (${state.currency})</span>
              <span>${formatMoney(pricing.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    `;

    $('#checkoutEditBtn', body).addEventListener('click', () => {
      $('#checkoutModal').hidden = true;
    });

    $$('.pay-method', body).forEach(btn => {
      btn.addEventListener('click', () => {
        paymentMethod = btn.dataset.pay;
        $$('.pay-method', body).forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    $('#checkoutForm', body).addEventListener('submit', (e) => {
      e.preventDefault();
      const guestName = $('#coName', body).value.trim();
      const email = $('#coEmail', body).value.trim();
      const phone = $('#coPhone', body).value.trim();
      const note = $('#coNote', body).value.trim();

      const booking = {
        id: 'bk-' + Date.now(),
        ref: generateRef(),
        listingId: listing.id,
        title: listing.title,
        city: listing.city,
        country: listing.country,
        image: listing.image,
        checkIn,
        checkOut,
        nights,
        guests,
        guestName,
        email,
        phone,
        note,
        paymentMethod,
        totalMYR: pricing.total,
        createdAt: new Date().toISOString(),
        status: 'confirmed'
      };

      state.bookings.unshift(booking);
      saveJSON(STORAGE_KEYS.bookings, state.bookings);
      syncHeaderUI();

      // Show confirmation view
      $('#checkoutModalTitle').textContent = 'Reservation confirmed';
      body.innerHTML = `
        <div class="confirmation-box">
          <div class="confirm-check">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h2>You're going to ${escapeHtml(listing.city)}!</h2>
          <p style="margin:0; color:var(--ink-secondary)">Hi ${escapeHtml(guestName)}, your stay at <strong>${escapeHtml(listing.title)}</strong> is locked in.</p>
          <div class="confirm-ref">Confirmation #${escapeHtml(booking.ref)}</div>
          <div class="confirm-receipt">
            <div class="price-line"><span>Check-in</span><strong>${formatFullDate(checkIn)}</strong></div>
            <div class="price-line" style="margin-top:8px"><span>Check-out</span><strong>${formatFullDate(checkOut)}</strong></div>
            <div class="price-line" style="margin-top:8px"><span>Duration</span><strong>${nights} night${nights > 1 ? 's' : ''}</strong></div>
            <div class="price-line" style="margin-top:8px"><span>Guests</span><strong>${guests} guest${guests > 1 ? 's' : ''}</strong></div>
            <div class="price-line total"><span>Total (${state.currency})</span><span>${formatMoney(pricing.total)}</span></div>
          </div>
          <div class="confirm-actions">
            <button type="button" class="btn-secondary" id="confirmDoneBtn">Keep exploring</button>
            <button type="button" class="btn-primary" id="confirmViewTripsBtn">View in My trips</button>
          </div>
        </div>
      `;

      $('#confirmDoneBtn', body).addEventListener('click', () => {
        $('#checkoutModal').hidden = true;
        $('#detailModal').hidden = true;
        document.body.style.overflow = '';
      });
      $('#confirmViewTripsBtn', body).addEventListener('click', () => {
        $('#checkoutModal').hidden = true;
        $('#detailModal').hidden = true;
        openTripsModal();
      });

      toast(`Booking ${booking.ref} confirmed!`);
    });

    $('#checkoutModal').hidden = false;
  }

  /* ---------- Filters Modal ---------- */
  function openFiltersModal() {
    closeAllPopovers();
    renderFiltersModal();
    $('#filtersModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function renderFiltersModal() {
    const f = state.filters;
    const cur = getCurrencyObj();
    $$('.curr-sym').forEach(el => { el.textContent = cur.symbol; });

    $('#filterMinPrice').value = convertFromMYR(f.minPriceMYR);
    $('#filterMaxPrice').value = convertFromMYR(f.maxPriceMYR);

    const slider = $('#filterMaxRange');
    slider.min = convertFromMYR(250);
    slider.max = convertFromMYR(3500);
    slider.step = Math.max(5, Math.round(convertFromMYR(50)));
    slider.value = convertFromMYR(f.maxPriceMYR);

    // Price histogram
    const bins = 12;
    const maxP = 1600;
    const counts = new Array(bins).fill(1);
    allListings().forEach(l => {
      const idx = Math.min(bins - 1, Math.floor((l.priceMYR / maxP) * bins));
      counts[idx] += 2;
    });
    const maxCount = Math.max(...counts);
    $('#priceHistogram').innerHTML = counts.map((c, i) => {
      const binPrice = ((i + 0.5) / bins) * maxP;
      const inRange = binPrice >= f.minPriceMYR && binPrice <= f.maxPriceMYR;
      return `<div class="hist-bar ${inRange ? 'in-range' : ''}" style="height:${Math.max(14, Math.round((c / maxCount) * 100))}%"></div>`;
    }).join('');

    // Room chips
    ['bedrooms', 'beds', 'bathrooms'].forEach(key => {
      $$(`[data-room-filter="${key}"] .sel-chip`).forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.val) === f[key]);
      });
    });

    // Amenities checkboxes
    $('#amenitiesFilterGrid').innerHTML = JUL_AMENITIES.map(a => `
      <label class="amenity-check">
        <input type="checkbox" value="${a.id}" ${f.amenities.includes(a.id) ? 'checked' : ''} />
        <span>${escapeHtml(a.label)}</span>
      </label>
    `).join('');

    $('#filterInstantBook').checked = f.instantBook;
    $('#filterSuperhost').checked = f.superhost;

    const mWhere = $('#mobileFilterWhere');
    if (mWhere) mWhere.value = state.query;
    const mCI = $('#mobileFilterCheckIn');
    const mCO = $('#mobileFilterCheckOut');
    if (mCI) { mCI.min = toISODate(getToday()); mCI.value = state.checkIn || ''; }
    if (mCO) { mCO.min = toISODate(addDays(getToday(), 1)); mCO.value = state.checkOut || ''; }
  }

  function resetFiltersOnly() {
    state.filters = {
      minPriceMYR: 0,
      maxPriceMYR: 3500,
      bedrooms: 0,
      beds: 0,
      bathrooms: 0,
      amenities: [],
      instantBook: false,
      superhost: false
    };
  }

  /* ---------- My Trips Modal ---------- */
  function openTripsModal() {
    closeAllPopovers();
    renderTripsBody();
    $('#tripsModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function renderTripsBody() {
    const body = $('#tripsBody');
    if (state.bookings.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding:48px 16px">
          <h2>No trips booked yet</h2>
          <p>Choose a destination and how many nights you want to stay — your confirmed reservations will appear right here.</p>
          <button type="button" class="btn-primary" id="tripsExploreBtn">Start exploring</button>
        </div>
      `;
      $('#tripsExploreBtn', body).addEventListener('click', () => {
        $('#tripsModal').hidden = true;
        document.body.style.overflow = '';
      });
      return;
    }

    body.innerHTML = `<div class="trips-list">${state.bookings.map(b => {
      const isEditing = state.editingTripId === b.id;
      const listing = getListingById(b.listingId);
      return `
        <div class="trip-card ${b.status === 'cancelled' ? 'cancelled' : ''}">
          <img class="trip-card-img" src="${escapeHtml(b.image)}" alt="${escapeHtml(b.title)}" />
          <div>
            <span class="trip-status-pill ${b.status}">${b.status}</span>
            <h3>${escapeHtml(b.title)}</h3>
            <p>${escapeHtml(b.city)}, ${escapeHtml(b.country)} · Ref: <strong>${escapeHtml(b.ref)}</strong></p>
            <p>${formatFullDate(b.checkIn)} – ${formatFullDate(b.checkOut)} · <strong>${b.nights} night${b.nights > 1 ? 's' : ''}</strong> · ${b.guests} guest${b.guests > 1 ? 's' : ''}</p>
            <p style="font-size:12.5px; color:var(--ink-muted)">Guest: ${escapeHtml(b.guestName)} (${escapeHtml(b.email)})</p>
            ${isEditing && listing ? `
              <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:8px; align-items:flex-end">
                <label class="field-box" style="flex:0 0 150px; padding:6px 10px">
                  <span>Check-in</span>
                  <input type="date" id="editCI-${b.id}" value="${b.checkIn}" min="${toISODate(getToday())}" />
                </label>
                <label class="field-box" style="flex:0 0 150px; padding:6px 10px">
                  <span>Check-out</span>
                  <input type="date" id="editCO-${b.id}" value="${b.checkOut}" min="${toISODate(getToday())}" />
                </label>
                <button type="button" class="btn-primary" style="padding:10px 14px; font-size:13px" data-save-trip="${b.id}">Update stay</button>
                <button type="button" class="btn-secondary" style="padding:9px 12px; font-size:13px" data-cancel-edit="1">Cancel</button>
              </div>
            ` : ''}
          </div>
          <div class="trip-card-actions">
            <span class="trip-price-tag">${formatMoney(b.totalMYR)}</span>
            ${b.status === 'confirmed' ? `
              <button type="button" class="btn-secondary" style="padding:8px 13px; font-size:13px" data-edit-trip="${b.id}">Modify dates</button>
              <button type="button" class="btn-danger-outline" data-cancel-trip="${b.id}">Cancel trip</button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('')}</div>`;

    $$('[data-edit-trip]', body).forEach(btn => {
      btn.addEventListener('click', () => {
        state.editingTripId = btn.dataset.editTrip;
        renderTripsBody();
      });
    });

    $$('[data-cancel-edit]', body).forEach(btn => {
      btn.addEventListener('click', () => {
        state.editingTripId = null;
        renderTripsBody();
      });
    });

    $$('[data-save-trip]', body).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.saveTrip;
        const b = state.bookings.find(item => item.id === id);
        const listing = getListingById(b.listingId);
        const ci = $(`#editCI-${id}`).value;
        const co = $(`#editCO-${id}`).value;
        const nights = diffNights(ci, co);
        if (nights < 1) {
          toast('Check-out must be at least 1 night after check-in');
          return;
        }
        const pricing = calculatePricing(listing, nights);
        b.checkIn = ci;
        b.checkOut = co;
        b.nights = nights;
        b.totalMYR = pricing.total;
        state.editingTripId = null;
        saveJSON(STORAGE_KEYS.bookings, state.bookings);
        syncHeaderUI();
        renderTripsBody();
        toast(`Stay updated to ${nights} night${nights > 1 ? 's' : ''} (${formatMoney(pricing.total)})`);
      });
    });

    $$('[data-cancel-trip]', body).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cancelTrip;
        const b = state.bookings.find(item => item.id === id);
        if (b && confirm(`Cancel reservation #${b.ref} at ${b.title}?`)) {
          b.status = 'cancelled';
          saveJSON(STORAGE_KEYS.bookings, state.bookings);
          syncHeaderUI();
          renderTripsBody();
          toast(`Reservation #${b.ref} cancelled`);
        }
      });
    });
  }

  /* ---------- Wishlists Modal ---------- */
  function openWishlistsModal() {
    closeAllPopovers();
    renderWishlistsModal();
    $('#wishlistsModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function renderWishlistsModal() {
    const body = $('#wishlistsBody');
    const saved = state.wishlist.map(id => getListingById(id)).filter(Boolean);
    if (saved.length === 0) {
      body.innerHTML = `
        <div class="empty-state" style="padding:48px 16px">
          <h2>No saved homes yet</h2>
          <p>Tap the heart icon on any home you love to save it here for your next trip.</p>
          <button type="button" class="btn-primary" id="wlExploreBtn">Discover homes</button>
        </div>
      `;
      $('#wlExploreBtn', body).addEventListener('click', () => {
        $('#wishlistsModal').hidden = true;
        document.body.style.overflow = '';
      });
      return;
    }

    body.innerHTML = `<div class="wishlist-grid">${saved.map((l, i) => buildCardHTML(l, i)).join('')}</div>`;
    bindCardInteractions(body);
  }

  /* ---------- Host Your Home Modal ---------- */
  function openHostModal() {
    closeAllPopovers();
    $('#hostAmenitiesGrid').innerHTML = JUL_AMENITIES.map(a => `
      <label class="amenity-check">
        <input type="checkbox" value="${a.id}" ${['wifi', 'kitchen', 'ac'].includes(a.id) ? 'checked' : ''} />
        <span>${escapeHtml(a.label)}</span>
      </label>
    `).join('');

    renderHostPresets();
    $('#hostModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function renderHostPresets() {
    const grid = $('#hostPhotoPresets');
    grid.innerHTML = JUL_PRESET_PHOTOS.map(p => `
      <button type="button" class="preset-photo ${!state.hostUploadedDataURL && state.hostSelectedPreset === p.src ? 'selected' : ''}" data-preset="${p.src}" title="${escapeHtml(p.label)}">
        <img src="${p.src}" alt="${escapeHtml(p.label)}" />
      </button>
    `).join('');

    $$('.preset-photo', grid).forEach(btn => {
      btn.addEventListener('click', () => {
        state.hostUploadedDataURL = null;
        state.hostSelectedPreset = btn.dataset.preset;
        $('#hostPhotoUpload').value = '';
        renderHostPresets();
      });
    });
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(images, index = 0) {
    state.lightbox = { images, index };
    renderLightbox();
    $('#lightbox').hidden = false;
  }

  function renderLightbox() {
    const { images, index } = state.lightbox;
    const img = images[index];
    if (!img) return;
    $('#lightboxImg').src = img.src;
    $('#lightboxImg').alt = img.caption || 'Property photo';
    $('#lightboxCounter').textContent = `${index + 1} / ${images.length}`;
    $('#lightboxCaption').textContent = img.caption || '';
  }

  function stepLightbox(dir) {
    const len = state.lightbox.images.length;
    if (!len) return;
    state.lightbox.index = (state.lightbox.index + dir + len) % len;
    renderLightbox();
  }

  /* ---------- Master Render ---------- */
  function renderAll() {
    syncHeaderUI();
    renderCategories();
    renderListingsAndMap();
  }

  /* ---------- Bind Global Events ---------- */
  function initEvents() {
    // Scroll shadow
    window.addEventListener('scroll', () => {
      $('#siteHeader').classList.toggle('scrolled', window.scrollY > 8);
    }, { passive: true });

    // Brand logo reset
    $('#brandLogo').addEventListener('click', (e) => {
      e.preventDefault();
      state.query = '';
      state.category = 'All';
      $('#searchWhereInput').value = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderAll();
    });

    // Search segments
    $('#segWhere').addEventListener('click', (e) => {
      e.stopPropagation();
      openPopover('where');
    });
    $('#searchWhereInput').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderDestinationSuggestions(state.query);
      renderListingsAndMap();
    });
    $('#searchWhereInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        closeAllPopovers();
        renderAll();
      }
    });

    $('#segCheckIn').addEventListener('click', (e) => {
      e.stopPropagation();
      openPopover('dates');
    });
    $('#segCheckOut').addEventListener('click', (e) => {
      e.stopPropagation();
      openPopover('dates');
    });
    $('#segGuests').addEventListener('click', (e) => {
      if (e.target.closest('#searchSubmitBtn')) return;
      e.stopPropagation();
      openPopover('guests');
    });

    $('#searchSubmitBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllPopovers();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Keep popovers open on inner click
    $$('.search-popover').forEach(p => {
      p.addEventListener('click', (e) => e.stopPropagation());
    });

    // Clear dates & duration presets
    $('#clearDatesBtn').addEventListener('click', () => {
      state.checkIn = null;
      state.checkOut = null;
      renderCalendar();
      syncHeaderUI();
      renderAll();
    });

    $$('.preset-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const nights = Number(chip.dataset.nights);
        const start = parseISODate(state.checkIn) || addDays(getToday(), 3);
        state.checkIn = toISODate(start);
        state.checkOut = toISODate(addDays(start, nights));
        renderCalendar();
        syncHeaderUI();
        renderAll();
      });
    });

    // Guests stepper
    $$('.step-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.guest;
        const delta = Number(btn.dataset.delta);
        const next = state.guests[key] + delta;
        if (key === 'adults') state.guests[key] = Math.min(12, Math.max(1, next));
        else state.guests[key] = Math.min(12, Math.max(0, next));
        syncHeaderUI();
        renderListingsAndMap();
      });
    });

    // Mobile triggers
    $('#mobileSearchTrigger').addEventListener('click', () => {
      openFiltersModal();
    });
    $('#mobileFilterBtn').addEventListener('click', openFiltersModal);

    // Header menus
    $('#currencyBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#currencyMenu');
      const willOpen = menu.hidden;
      closeAllPopovers();
      if (willOpen) {
        renderCurrencyMenu();
        menu.hidden = false;
      }
    });

    $('#accountMenuBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#accountMenu');
      const willOpen = menu.hidden;
      closeAllPopovers();
      if (willOpen) menu.hidden = false;
    });

    $('#openTripsBtn').addEventListener('click', openTripsModal);
    $('#menuTrips').addEventListener('click', openTripsModal);
    $('#menuWishlists').addEventListener('click', openWishlistsModal);
    $('#openHostBtn').addEventListener('click', openHostModal);
    $('#menuHost').addEventListener('click', openHostModal);
    $('#menuResetDemo').addEventListener('click', () => {
      if (confirm('Clear all saved bookings, wishlists, custom listings, and reviews from this browser?')) {
        Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
        state.customListings = [];
        state.bookings = [];
        state.wishlist = [];
        state.extraReviews = {};
        state.currency = 'MYR';
        closeAllPopovers();
        renderAll();
        toast('Demo data reset');
      }
    });

    // Category arrows
    const strip = $('#categoriesStrip');
    $('#catScrollLeft').addEventListener('click', () => strip.scrollBy({ left: -240, behavior: 'smooth' }));
    $('#catScrollRight').addEventListener('click', () => strip.scrollBy({ left: 240, behavior: 'smooth' }));
    strip.addEventListener('scroll', updateCategoryArrows, { passive: true });
    window.addEventListener('resize', updateCategoryArrows, { passive: true });

    // Toolbar controls
    $('#sortSelect').addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderListingsAndMap();
    });

    $('#showTotalToggle').addEventListener('change', (e) => {
      state.showTotal = e.target.checked;
      renderListingsAndMap();
    });

    $('#openFiltersBtn').addEventListener('click', openFiltersModal);

    $('#resetAllFiltersBtn').addEventListener('click', () => {
      state.query = '';
      state.category = 'All';
      $('#searchWhereInput').value = '';
      resetFiltersOnly();
      renderAll();
    });

    // Map toggle & regions
    $('#toggleMapBtn').addEventListener('click', () => {
      state.mapOpen = !state.mapOpen;
      renderListingsAndMap();
    });

    $$('.region-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        state.mapRegion = pill.dataset.region;
        $$('.region-pill').forEach(p => p.classList.toggle('active', p === pill));
        renderMap(getFilteredListings());
      });
    });

    // Footer links
    $$('[data-footer-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.footerCat;
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
    $('#footerTripsLink').addEventListener('click', openTripsModal);
    $('#footerWishlistLink').addEventListener('click', openWishlistsModal);
    $('#footerFiltersLink').addEventListener('click', openFiltersModal);
    $('#footerHostLink').addEventListener('click', openHostModal);

    // Detail modal top actions
    $('#closeDetailBtn').addEventListener('click', () => {
      $('#detailModal').hidden = true;
      document.body.style.overflow = '';
    });
    $('#detailSaveBtn').addEventListener('click', () => {
      if (state.activeDetailId) toggleWishlist(state.activeDetailId);
    });
    $('#detailShareBtn').addEventListener('click', () => {
      const l = getListingById(state.activeDetailId);
      if (l && navigator.clipboard) {
        navigator.clipboard.writeText(`${l.title} — ${l.city}, ${l.country} on JulHomes`).catch(() => {});
      }
      toast('Stay link copied to clipboard');
    });

    // Filters modal interactions
    $('#closeFiltersBtn').addEventListener('click', () => {
      $('#filtersModal').hidden = true;
      document.body.style.overflow = '';
    });
    $('#clearFiltersModalBtn').addEventListener('click', () => {
      resetFiltersOnly();
      renderFiltersModal();
    });
    $('#filterMaxRange').addEventListener('input', (e) => {
      const rate = getCurrencyObj().rate;
      const dispVal = Number(e.target.value);
      state.filters.maxPriceMYR = Math.round(dispVal / rate);
      $('#filterMaxPrice').value = dispVal;
      const maxP = 1600;
      const bars = $$('#priceHistogram .hist-bar');
      bars.forEach((bar, i) => {
        const binPrice = ((i + 0.5) / bars.length) * maxP;
        bar.classList.toggle('in-range', binPrice >= state.filters.minPriceMYR && binPrice <= state.filters.maxPriceMYR);
      });
    });
    $('#filterMinPrice').addEventListener('change', (e) => {
      const rate = getCurrencyObj().rate;
      state.filters.minPriceMYR = Math.max(0, Math.round(Number(e.target.value) / rate));
      renderFiltersModal();
    });
    $('#filterMaxPrice').addEventListener('change', (e) => {
      const rate = getCurrencyObj().rate;
      state.filters.maxPriceMYR = Math.max(150, Math.round(Number(e.target.value) / rate));
      renderFiltersModal();
    });
    $$('[data-room-filter]').forEach(group => {
      const key = group.dataset.roomFilter;
      $$('.sel-chip', group).forEach(chip => {
        chip.addEventListener('click', () => {
          state.filters[key] = Number(chip.dataset.val);
          $$('.sel-chip', group).forEach(c => c.classList.toggle('active', c === chip));
        });
      });
    });
    $('#applyFiltersBtn').addEventListener('click', () => {
      // Mobile search block sync
      const mWhere = $('#mobileFilterWhere');
      if (mWhere) state.query = mWhere.value.trim();
      const mCI = $('#mobileFilterCheckIn');
      const mCO = $('#mobileFilterCheckOut');
      if (mCI && mCO && mCI.value && mCO.value && mCO.value > mCI.value) {
        state.checkIn = mCI.value;
        state.checkOut = mCO.value;
      }
      state.filters.amenities = $$('#amenitiesFilterGrid input:checked').map(el => el.value);
      state.filters.instantBook = $('#filterInstantBook').checked;
      state.filters.superhost = $('#filterSuperhost').checked;
      $('#filtersModal').hidden = true;
      document.body.style.overflow = '';
      renderAll();
    });

    // Close other modals
    $('#closeCheckoutBtn').addEventListener('click', () => { $('#checkoutModal').hidden = true; });
    $('#closeTripsBtn').addEventListener('click', () => {
      state.editingTripId = null;
      $('#tripsModal').hidden = true;
      document.body.style.overflow = '';
    });
    $('#closeWishlistsBtn').addEventListener('click', () => {
      $('#wishlistsModal').hidden = true;
      document.body.style.overflow = '';
    });
    $('#closeHostBtn').addEventListener('click', () => {
      $('#hostModal').hidden = true;
      document.body.style.overflow = '';
    });
    $('#cancelHostBtn').addEventListener('click', () => {
      $('#hostModal').hidden = true;
      document.body.style.overflow = '';
    });

    // Host photo upload
    $('#hostPhotoUpload').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.hostUploadedDataURL = reader.result;
        renderHostPresets();
        toast('Photo uploaded for your new listing');
      };
      reader.readAsDataURL(file);
    });

    // Host form submit
    $('#hostForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#hostTitle').value.trim();
      const city = $('#hostCity').value.trim();
      const country = $('#hostCountry').value.trim();
      const category = $('#hostCategory').value;
      const priceMYR = Math.max(50, Number($('#hostPrice').value));
      const guests = Math.max(1, Number($('#hostGuests').value));
      const bedrooms = Math.max(1, Number($('#hostBedrooms').value));
      const beds = Math.max(1, Number($('#hostBeds').value));
      const bathrooms = Math.max(1, Number($('#hostBathrooms').value));
      const hostName = $('#hostName').value.trim() || 'JulHomes Host';
      const desc = $('#hostDesc').value.trim();
      const amenities = $$('#hostAmenitiesGrid input:checked').map(el => el.value);
      const image = state.hostUploadedDataURL || state.hostSelectedPreset;

      const isSEA = /malaysia|indonesia|thailand|singapore|vietnam|bali|phuket|penang|langkawi|johor|kuala lumpur/i.test(`${city} ${country}`);
      const newListing = {
        id: 'jh-host-' + Date.now(),
        title,
        city,
        country,
        area: `${city}, ${country}`,
        region: isSEA ? 'sea' : 'europe',
        mapX: isSEA ? (72 + Math.random() * 10) : (43 + Math.random() * 10),
        mapY: isSEA ? (53 + Math.random() * 11) : (26 + Math.random() * 8),
        categories: [category],
        propertyType: category === 'City Lofts' ? 'Entire loft' : category === 'Cabins' ? 'Entire cabin' : 'Entire home',
        priceMYR,
        cleaningFeeMYR: Math.round(priceMYR * 0.16),
        guests,
        bedrooms,
        beds,
        bathrooms,
        rating: 5.0,
        reviewsCount: 0,
        guestFavorite: false,
        superhost: false,
        instantBook: true,
        host: {
          name: hostName,
          since: String(new Date().getFullYear()),
          responseRate: '100%',
          bio: 'New JulHomes host welcoming travelers from around the world.'
        },
        image,
        gallery: [{ src: image, caption: title, pos: '50% 50%', zoom: 1 }],
        amenities: amenities.length ? amenities : ['wifi', 'checkin'],
        description: desc,
        highlights: [
          { title: 'Newly listed on JulHomes', desc: 'Be among the first guests to experience this home.' },
          { title: 'Instant Book enabled', desc: 'Pick your dates and reserve right away.' }
        ],
        reviews: [],
        unavailableRanges: []
      };

      state.customListings.unshift(newListing);
      saveJSON(STORAGE_KEYS.customListings, state.customListings);
      state.hostUploadedDataURL = null;
      $('#hostForm').reset();
      $('#hostModal').hidden = true;
      document.body.style.overflow = '';
      state.category = 'All';
      state.query = '';
      $('#searchWhereInput').value = '';
      renderAll();
      toast(`"${title}" is now live on JulHomes!`);
    });

    // Backdrop click close for modals
    $$('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.hidden = true;
          if (backdrop.id !== 'checkoutModal') {
            document.body.style.overflow = '';
          }
          if (backdrop.id === 'tripsModal') state.editingTripId = null;
        }
      });
    });

    // Lightbox events
    $('#closeLightboxBtn').addEventListener('click', () => { $('#lightbox').hidden = true; });
    $('#lightboxPrev').addEventListener('click', () => stepLightbox(-1));
    $('#lightboxNext').addEventListener('click', () => stepLightbox(1));

    // Click outside popovers
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-shell') && !e.target.closest('.dropdown-wrap')) {
        closeAllPopovers();
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (!$('#lightbox').hidden) {
        if (e.key === 'Escape') $('#lightbox').hidden = true;
        else if (e.key === 'ArrowLeft') stepLightbox(-1);
        else if (e.key === 'ArrowRight') stepLightbox(1);
        return;
      }
      if (e.key === 'Escape') {
        closeAllPopovers();
        ['#checkoutModal', '#detailModal', '#filtersModal', '#tripsModal', '#wishlistsModal', '#hostModal'].forEach(sel => {
          const el = $(sel);
          if (!el.hidden) {
            el.hidden = true;
            document.body.style.overflow = '';
          }
        });
      }
    });
  }

  /* ---------- Boot ---------- */
  initEvents();
  renderAll();
})();
