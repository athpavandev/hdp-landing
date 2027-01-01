/* ==========================================================================
   Asha The Hope × SAIU — Hybrid Doctorate landing page
   Interactions + integrations. No dependencies.

   ▶ TO UPDATE THE CAMPAIGN, edit CONFIG below:
     - NEETOCAL_URL  : admissions booking link (all [data-book-cta] links)
     - WHATSAPP_URL  : WhatsApp number link
     - DEADLINE      : ISO-8601 date-time with offset; when it passes, every
                       countdown switches to its graceful "closed" message
     - COHORT        : intake label shown wherever [data-cohort] appears
     - LAST_DAY      : label shown wherever [data-last-day] appears
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    NEETOCAL_URL: 'https://admissions.ashathehope.in/international-doctorate?isSidebarAndCoverImgHidden=true',
    WHATSAPP_URL: 'https://wa.me/918660371460',
    DEADLINE: '2027-06-30T23:59:59+05:30',
    COHORT: 'July 2027',
    LAST_DAY: '30 June 2027',
    PIXEL_ID: '1032833796366232',
    BOOKING_VALUE: 99,
    BOOKING_CURRENCY: 'INR',
    HERO_INTERVAL: 4500
  };

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, ctx) { return (ctx || doc).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(s)); };

  /* ---------------------------------------------------------------- Pixel */
  function track(name, params) {
    try {
      if (typeof window.fbq === 'function') window.fbq('track', name, params || {});
    } catch (e) { /* pixel is best-effort; never block navigation */ }
  }

  function bindPixelEvents() {
    // Event delegation so CTAs created later (e.g. the eligibility result) are tracked too.
    doc.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('[data-book-cta]') : null;
      if (!link) return;
      track('InitiateCheckout', {
        content_name: link.getAttribute('data-book-cta') || 'Open-Book',
        content_category: 'Hybrid Doctorate Admission Call',
        value: CONFIG.BOOKING_VALUE,
        currency: CONFIG.BOOKING_CURRENCY
      });
    });

    var book = $('#book');
    if (book && 'IntersectionObserver' in window) {
      var seen = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!seen && entry.isIntersecting) {
            seen = true;
            track('InitiateCheckout', {
              content_name: 'BookingCalendarView',
              content_category: 'Hybrid Doctorate Admission Call',
              value: CONFIG.BOOKING_VALUE,
              currency: CONFIG.BOOKING_CURRENCY
            });
            io.disconnect();
          }
        });
      }, { threshold: 0.35 });
      io.observe(book);
    }
  }

  /* ------------------------------------------------------ Config → DOM */
  function applyConfig() {
    $$('[data-book-cta]').forEach(function (a) { a.setAttribute('href', CONFIG.NEETOCAL_URL); });
    $$('a[href*="wa.me"]').forEach(function (a) { a.setAttribute('href', CONFIG.WHATSAPP_URL); });
    $$('[data-cohort]').forEach(function (el) { el.textContent = CONFIG.COHORT; });
    $$('[data-last-day]').forEach(function (el) { el.textContent = CONFIG.LAST_DAY; });
    var yr = $('#yr');
    if (yr) yr.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------- Header / progress */
  function initHeader() {
    var header = $('#siteHeader');
    var progress = $('#scrollProgress');
    var ticking = false;
    var maxScroll = 1;
    var lastScrolled = null;

    function measure() {
      maxScroll = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
    }
    function update() {
      ticking = false;
      var y = window.scrollY || root.scrollTop || 0;
      var scrolled = y > 8;
      if (header && scrolled !== lastScrolled) {
        lastScrolled = scrolled;
        header.classList.toggle('is-scrolled', scrolled);
      }
      if (progress) {
        var p = Math.min(1, Math.max(0, y / maxScroll));
        progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      }
      updateMobileCta(y);
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    function onResize() {
      measure();
      onScroll();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', measure);
    measure();
    if ('ResizeObserver' in window) {
      // Keep the progress-bar denominator fresh when sections expand/collapse.
      var ro = new ResizeObserver(measure);
      ro.observe(doc.documentElement);
    }
    update();

    // Active nav highlighting
    var navLinks = $$('.nav-links a[data-nav]');
    if (navLinks.length && 'IntersectionObserver' in window) {
      var linkFor = {};
      navLinks.forEach(function (a) { linkFor[a.getAttribute('data-nav')] = a; });
      var navIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (a) { a.classList.remove('is-active'); });
            var active = linkFor[entry.target.id];
            if (active) active.classList.add('is-active');
          }
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      Object.keys(linkFor).forEach(function (id) {
        var sec = doc.getElementById(id);
        if (sec) navIo.observe(sec);
      });
    }
  }

  /* ---------------------------------------------------------- Mobile menu */
  function initMobileMenu() {
    var toggle = $('#menuToggle');
    var menu = $('#mobileMenu');
    var closeBtn = $('#menuClose');
    if (!toggle || !menu) return;
    var lastFocus = null;

    function open() {
      lastFocus = doc.activeElement;
      menu.removeAttribute('inert');
      menu.classList.add('is-open');
      menu.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      doc.body.classList.add('menu-open');
      var first = $('.mm-links a', menu);
      if (first) first.focus();
    }
    function close() {
      menu.classList.remove('is-open');
      menu.setAttribute('inert', '');
      menu.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      doc.body.classList.remove('menu-open');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }
    toggle.addEventListener('click', function () {
      if (menu.classList.contains('is-open')) close(); else open();
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    $$('a', menu).forEach(function (a) { a.addEventListener('click', close); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 980 && menu.classList.contains('is-open')) close();
    });
    // Keep Tab inside the open dialog
    menu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !menu.classList.contains('is-open')) return;
      var focusables = $$('a[href], button:not([disabled])', menu).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ------------------------------------------------------------ Countdown */
  function initCountdowns() {
    var instances = $$('[data-countdown]');
    if (!instances.length) return;
    var deadline = new Date(CONFIG.DEADLINE).getTime();
    var wasClosed = null;

    function setClosed(el, closed) {
      var state = closed ? 'closed' : 'open';
      if (el.getAttribute('data-cd-state') === state) return; // only touch the DOM on state changes
      el.setAttribute('data-cd-state', state);
      el.classList.toggle('is-closed', closed);
      var msg = el.getAttribute('data-closed-text') || 'Applications for this cohort have closed.';
      var label = $('[data-cd-label]', el);
      var inlineLabel = $('.cd-label', el);
      if (label) {
        if (!label.hasAttribute('data-open-label')) label.setAttribute('data-open-label', label.textContent);
        label.textContent = closed ? msg : label.getAttribute('data-open-label');
      }
      if (inlineLabel) {
        if (!inlineLabel.hasAttribute('data-open-html')) inlineLabel.setAttribute('data-open-html', inlineLabel.innerHTML);
        if (closed) inlineLabel.textContent = msg;
        else inlineLabel.innerHTML = inlineLabel.getAttribute('data-open-html');
      }
    }

    function tick() {
      var diff = deadline - Date.now();
      var closed = !(diff > 0);
      instances.forEach(function (el) {
        if (closed) { setClosed(el, true); return; }
        setClosed(el, false);
        var s = Math.floor(diff / 1000);
        var d = Math.floor(s / 86400); s -= d * 86400;
        var h = Math.floor(s / 3600); s -= h * 3600;
        var m = Math.floor(s / 60); s -= m * 60;
        var vals = { days: d, hours: h, mins: m, secs: s };
        Object.keys(vals).forEach(function (k) {
          var node = el.querySelector('[data-cd="' + k + '"]');
          if (node) node.textContent = vals[k] < 10 ? '0' + vals[k] : String(vals[k]);
        });
      });
      if (wasClosed !== closed) {
        wasClosed = closed;
        if (closed) doc.body.classList.add('cohort-closed');
        else doc.body.classList.remove('cohort-closed');
      }
    }
    tick();
    window.setInterval(tick, 1000);
  }

  /* --------------------------------------------------- Announcement band */
  // Live "closes in" chip in the top band. Uses the same CONFIG.DEADLINE as the
  // hero countdown, so it flips to "Applications closed" at the same moment.
  function initAnnounceEta() {
    var chip = $('[data-announce-eta]');
    if (!chip) return;
    var textEl = $('[data-eta-text]', chip);
    if (!textEl) return;
    var deadline = new Date(CONFIG.DEADLINE).getTime();
    chip.setAttribute('title', 'Last day ' + CONFIG.LAST_DAY);

    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function update() {
      var diff = deadline - Date.now();
      if (!(diff > 0)) {
        chip.classList.add('is-closed');
        textEl.textContent = 'Applications closed';
        return;
      }
      chip.classList.remove('is-closed');
      var totalMins = Math.floor(diff / 60000);
      var days = Math.floor(totalMins / 1440);
      if (days >= 1) {
        textEl.innerHTML = 'Closes in <b>' + days + (days === 1 ? ' day' : ' days') + '</b>';
      } else {
        var hours = Math.floor((totalMins % 1440) / 60);
        var mins = totalMins % 60;
        textEl.innerHTML = 'Closes in <b>' + pad(hours) + 'h ' + pad(mins) + 'm</b>';
      }
    }
    update();
    window.setInterval(update, 30000);
  }

  /* ----------------------------------------------------------- Hero slider */
  function initHeroSlider() {
    var slider = $('#heroSlider');
    if (!slider) return;
    var slides = $$('.hero-slide', slider);
    if (slides.length < 2) return;
    var dotsWrap = $('#heroDots');
    var countEl = $('#heroCount');
    var prevBtn = $('#heroPrev');
    var nextBtn = $('#heroNext');
    var progressEl = $('#heroProgress');
    var current = 0;
    var timer = null;
    var paused = false;
    var inView = true;
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    if (progressEl) progressEl.style.setProperty('--hero-dur', CONFIG.HERO_INTERVAL + 'ms');

    // Slides 2+ start as data-src so phones only download the photo on screen
    // (plus the next one, warmed during idle time).
    function hydrateSlide(i) {
      var slide = slides[((i % slides.length) + slides.length) % slides.length];
      if (!slide) return;
      var img = slide.querySelector('img[data-src]');
      if (!img) return;
      var src = img.getAttribute('data-src');
      var ss = img.getAttribute('data-srcset');
      if (ss) img.setAttribute('srcset', ss);
      img.setAttribute('src', src);
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    }
    var whenIdle = window.requestIdleCallback
      ? function (fn) { window.requestIdleCallback(fn, { timeout: 2500 }); }
      : function (fn) { window.setTimeout(fn, 1000); };

    function restartProgress() {
      if (!progressEl) return;
      progressEl.classList.remove('is-paused');
      progressEl.style.animation = 'none';
      void progressEl.offsetWidth;
      progressEl.style.animation = '';
    }
    function syncProgressPause() {
      if (progressEl) progressEl.classList.toggle('is-paused', paused || doc.hidden || !inView);
    }
    function setPaused(v) {
      paused = v;
      syncProgressPause();
    }

    var dots = slides.map(function (_, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'hero-dot';
      b.setAttribute('aria-label', 'Show photo ' + (i + 1) + ' of ' + slides.length);
      b.addEventListener('click', function () { go(i, true); });
      if (dotsWrap) dotsWrap.appendChild(b);
      return b;
    });

    function go(index, user) {
      current = (index + slides.length) % slides.length;
      hydrateSlide(current);
      slides.forEach(function (s, i) {
        var on = i === current;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === current);
        if (i === current) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
      if (countEl) countEl.textContent = pad(current + 1) + ' / ' + pad(slides.length);
      restartProgress();
      syncProgressPause();
      var warm = current + 1;
      whenIdle(function () { hydrateSlide(warm); });
      if (user) restart();
    }
    function next() { go(current + 1); }
    function prev() { go(current - 1); }
    function start() {
      if (reduceMotion) return;
      stop();
      timer = window.setInterval(function () {
        if (!paused && !doc.hidden && inView) next();
      }, CONFIG.HERO_INTERVAL);
    }
    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    function restart() { stop(); start(); }

    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restart(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); restart(); });
    slider.addEventListener('mouseenter', function () { setPaused(true); });
    slider.addEventListener('mouseleave', function () { setPaused(false); });
    slider.addEventListener('focusin', function () { setPaused(true); });
    slider.addEventListener('focusout', function () { setPaused(false); });
    slider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { prev(); restart(); }
      if (e.key === 'ArrowRight') { next(); restart(); }
    });
    doc.addEventListener('visibilitychange', function () {
      syncProgressPause();
      if (!doc.hidden) restart();
    });
    // Stop rotating (and the progress bar) while the hero is scrolled away.
    if ('IntersectionObserver' in window) {
      var heroIo = new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        syncProgressPause();
        if (inView) whenIdle(function () { hydrateSlide(current + 1); });
      }, { threshold: 0.05 });
      heroIo.observe(slider);
    }

    // Pointer swipe
    var startX = 0, startY = 0, tracking = false;
    slider.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      tracking = true; startX = e.clientX; startY = e.clientY;
    });
    slider.addEventListener('pointerup', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next(); else prev();
        restart();
      }
    });
    slider.addEventListener('pointercancel', function () { tracking = false; });

    go(0);
    start();
  }

  /* ----------------------------------------------------- Logo marquee dup */
  // Pause CSS marquees while they are outside the viewport so nothing keeps
  // compositing/painting offscreen on phones.
  function pauseWhenOffscreen(el) {
    if (!el || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      el.classList.toggle('is-offscreen', !entries[0].isIntersecting);
    }, { threshold: 0 });
    io.observe(el);
  }

  function initLogoMarquee() {
    var track = $('#logoTrack');
    if (!track) return;
    pauseWhenOffscreen(track.parentElement);
    // Phones get a static, swipeable strip (see CSS) — no clones, no motion.
    if (isSmallScreen || reduceMotion) return;
    var items = $$('.logo-pill', track);
    items.forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.classList.add('is-clone');
      clone.setAttribute('aria-hidden', 'true');
      $$('img', clone).forEach(function (img) { img.setAttribute('alt', ''); });
      track.appendChild(clone);
    });
  }

  /* --------------------------------------------------------- Reveal/count */
  function initReveal() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      initCounters(true);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    initCounters(false);
  }

  function initCounters(instant) {
    var nums = $$('.stat-num[data-count]');
    if (!nums.length) return;
    function format(n, el) {
      var suffix = el.getAttribute('data-suffix') || '';
      var plain = el.getAttribute('data-plain') === 'true';
      var text = plain ? String(Math.round(n)) : Math.round(n).toLocaleString('en-IN');
      return text + suffix;
    }
    function run(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (instant) { el.textContent = format(target, el); return; }
      var dur = 1500;
      var t0 = null;
      function frame(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(target * eased, el);
        if (p < 1) window.requestAnimationFrame(frame);
        else el.textContent = format(target, el);
      }
      window.requestAnimationFrame(frame);
    }
    if (instant || !('IntersectionObserver' in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------- Discipline filter */
  function initDisciplineFilter() {
    var buttons = $$('.filter-btn');
    var cards = $$('.disc-card');
    var countEl = $('#filterCount');
    if (!buttons.length || !cards.length) return;

    function apply(filter, label) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          shown += 1;
          card.style.animation = 'none';
          // force reflow to replay the entrance animation
          void card.offsetWidth;
          card.style.animation = '';
          card.style.animationDelay = ((shown - 1) * 0.045) + 's';
        }
      });
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-filter') === filter;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (countEl) {
        countEl.textContent = filter === 'all'
          ? 'Showing all ' + shown + ' disciplines'
          : 'Showing ' + shown + ' disciplines in ' + label;
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        var label = btn.childNodes[0] ? btn.childNodes[0].textContent.trim() : '';
        apply(filter, label);
      });
    });
  }

  /* ---------------------------------------------------- Vimeo click-to-load */
  function initVideos() {
    $$('.video-facade[data-video]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.video-card');
        if (!card || card.querySelector('iframe')) return;
        var id = btn.getAttribute('data-video');
        var title = btn.getAttribute('data-video-title') || 'Community video';
        var iframe = doc.createElement('iframe');
        iframe.src = 'https://player.vimeo.com/video/' + encodeURIComponent(id) +
          '?autoplay=1&title=0&byline=0&portrait=0&dnt=1';
        iframe.title = title + ' — video testimonial';
        iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('loading', 'lazy');
        card.appendChild(iframe);
        btn.setAttribute('hidden', '');
      });
    });
  }

  /* -------------------------------------------------- Video carousel nav */
  function initVideoCarousel() {
    var row = $('#videoRow');
    if (!row) return;
    var cards = $$('.video-card', row);
    var dotsWrap = $('#videoDots');
    var prevBtn = $('#videoPrev');
    var nextBtn = $('#videoNext');
    if (cards.length < 2) return;

    var dots = cards.map(function (_, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'vc-dot';
      b.setAttribute('aria-label', 'Show video ' + (i + 1) + ' of ' + cards.length);
      b.addEventListener('click', function () { scrollToCard(i); });
      if (dotsWrap) dotsWrap.appendChild(b);
      return b;
    });

    function cardLeft(i) {
      return cards[i].getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
    }
    function scrollToCard(i) {
      var idx = Math.max(0, Math.min(cards.length - 1, i));
      row.scrollTo({ left: cardLeft(idx), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    function nearest() {
      var center = row.scrollLeft + row.clientWidth / 2;
      var best = 0, bestDist = Infinity;
      cards.forEach(function (c, i) {
        var mid = cardLeft(i) + c.getBoundingClientRect().width / 2;
        var d = Math.abs(mid - center);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }
    function sync() {
      var i = nearest();
      dots.forEach(function (d, n) {
        d.classList.toggle('is-active', n === i);
        if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }
    if (prevBtn) prevBtn.addEventListener('click', function () { scrollToCard(nearest() - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollToCard(nearest() + 1); });
    row.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  }

  /* --------------------------------------------------- Gallery + lightbox */
  // Newest first — latest event photos (22nd HDAT & Convocation + 23rd HDAT
  // meet at the office, November 2026) lead the marquee.
  // `sm: true` items have a 900px-wide `-sm.jpg` sibling used on phones and
  // in gallery cards; `w` is the full-size width (for accurate srcset picks).
  var GALLERY = [
    { f: 'hdat22-convocation-graduates.jpg', cap: 'Graduates in ceremonial gowns at the 22nd HDAT & Convocation, November 2026', w: 1400, sm: true },
    { f: 'hdat22-convocation-lineup.jpg', cap: 'The graduating cohort lined up on stage at the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat22-convocation-certificates.jpg', cap: 'Graduates holding their certificates at the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat22-cultural-performance.jpg', cap: 'A cultural performance on stage at the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat22-lamp-lighting.jpg', cap: 'Lamp lighting to open the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat22-felicitation-stage.jpg', cap: 'Felicitation on stage at the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat22-felicitation-bouquet.jpg', cap: 'A bouquet and a memento on stage at the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat22-certificate-presentation.jpg', cap: 'A framed certificate presented on stage at the 22nd HDAT & Convocation', w: 1400, sm: true },
    { f: 'hdat23-office-meet-group.jpg', cap: 'A group photo at the 23rd HDAT meet at the Asha The Hope office', w: 1400, sm: true },
    { f: 'hdat23-mandala-artwork.jpg', cap: 'Mandala artwork created during the 23rd HDAT meet at the office', w: 1400, sm: true },
    { f: 'hdat23-mandala-workshop.jpg', cap: 'A participant drawing a mandala at the 23rd HDAT meet at the office', w: 1400, sm: true },
    { f: 'hdat23-office-session.jpg', cap: 'A session in progress at the 23rd HDAT meet at the Asha The Hope office', w: 1400, sm: true },
    { f: '8sCWUheHHR4376DPvrpojxZoH0wD6ZsAX5JfFrxb.jpg', cap: 'Graduates of the Hybrid Doctorate programme at convocation', w: 1280, sm: true },
    { f: 'KRVK4Rlthc1UTkyIS1sDxu4i7gdabA9UYGpjxP10.jpg', cap: 'The Hybrid Doctorate cohort on stage at convocation', w: 1400, sm: true },
    { f: 'X85DPuBBOT6GHrbYXtD2Nc8j47nLlQFJS6lqD8Kk.jpg', cap: 'Doctoral graduates in ceremonial gowns with their certificates', w: 1400, sm: true },
    { f: 'imgwDD15okSRtF9pY4HOXtlgr4LPmMlQsC2mU8xS.jpg', cap: 'Practitioners at an Asha The Hope programme gathering', w: 1400, sm: true },
    { f: 'sLB8v8D5mKlfGJMbVRNXwIWmQZE3qmkKYq3xlGkv.jpg', cap: 'Dr. Asha greeting a graduate at convocation', w: 1400, sm: true },
    { f: 'kYyZqEcQsrVHNJmgnRIokmQD1TJnp5aSt7mGAovQ.jpg', cap: 'Faculty and guests at the launch of Atma Vimarsa', w: 1400, sm: true },
    { f: 'bHkg1EoOb1XmIvePRrp4z6XBB378RbCjPfnHtEGZ.jpg', cap: 'Faculty on stage at a Hybrid Doctorate programme event', w: 1400, sm: true },
    { f: 'Eo6gb5w4MWIXRw57yfwGTVcY95HJEK5e1NE3mnMi.jpg', cap: 'Authors and faculty with copies of Atma Vimarsa at the book launch', w: 1400, sm: true },
    { f: 'k3In3orzwdO2CQZzdUqmbwIGh6nAnDv2a7rfL1Tz.jpg', cap: 'A moment from Asha The Hope’s workshops and community programmes', w: 896 },
    { f: 'CpKk2W3eIXrFzyxjJ7gmm7fZjSmV15dP6fv3VLm9.jpg', cap: 'A moment from Asha The Hope’s workshops and community programmes', w: 960 },
    { f: 'Ymn54YvfX0zh0csxRTD7rlVeceQPdFWIKGOKPo6o.jpg', cap: 'A moment from Asha The Hope’s workshops and community programmes', w: 960 },
    { f: '3budhPDM5xg9iNpFDEo4Kkk6qmRfzJEkchUtZ4Jp.jpg', cap: 'A moment from Asha The Hope’s workshops and community programmes', w: 1400, sm: true },
    { f: 'THNXKS0BvaywTMlNsRkOwrXzFLuh1QKTAz01XSpB.jpg', cap: 'A moment from Asha The Hope’s workshops and community programmes', w: 1400, sm: true },
    { f: 'HrrQj7XtyNYx8k91mjqwMc9FPzZ1zcbMwg1mXMwo.jpg', cap: 'A moment from Asha The Hope’s workshops and community programmes', w: 1400, sm: true },
    { f: 'ztZpbY4DmMxwvNi8z9GqWK3Xzj0jxBqMY2SwhycH.webp', cap: 'Asha The Hope — community artwork', w: 402 },
    { f: 'Q4mf9MSmQKxZquRUf0lWUOiE5AHbfoNL63akpFku.webp', cap: 'From Asha The Hope’s community programmes', w: 459 }
  ];
  var GALLERY_BASE = 'assets/gallery/';
  var GALLERY_SIZES = '(max-width:759px) 280px, 310px';
  var isSmallScreen = !!(window.matchMedia && window.matchMedia('(max-width: 759px)').matches);

  // 900px phone-sized variant + full-size file for each photo that has one.
  function gallerySrcset(item) {
    if (!item.sm) return '';
    return GALLERY_BASE + item.f.replace(/\.[a-z0-9]+$/i, '-sm.jpg') + ' 900w, ' +
      GALLERY_BASE + item.f + ' ' + (item.w || 1400) + 'w';
  }

  function initGallery() {
    var track = $('#photoTrack');
    var lightbox = $('#lightbox');
    if (!track || !lightbox) return;

    var lbImg = $('#lbImg');
    var lbCap = $('#lbCap');
    var lbCount = $('#lbCount');
    var lbClose = $('#lbClose');
    var lbPrev = $('#lbPrev');
    var lbNext = $('#lbNext');
    var current = 0;
    var lastTrigger = null;

    function loadPhoto(img) {
      var src = img.getAttribute('data-src');
      if (!src) return;
      var ss = img.getAttribute('data-srcset');
      if (ss) img.setAttribute('srcset', ss);
      img.setAttribute('src', src);
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    }

    function buildItems(duplicate) {
      var frag = doc.createDocumentFragment();
      GALLERY.forEach(function (item, i) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'photo-item';
        if (duplicate) {
          btn.classList.add('is-clone');
          btn.setAttribute('aria-hidden', 'true');
          btn.setAttribute('tabindex', '-1');
        } else {
          btn.setAttribute('aria-label', 'View photo: ' + item.cap);
          btn.setAttribute('data-index', String(i));
        }
        var img = doc.createElement('img');
        img.alt = duplicate ? '' : item.cap;
        img.decoding = 'async';
        img.draggable = false;
        img.setAttribute('sizes', GALLERY_SIZES);
        var ss = gallerySrcset(item);
        // Defer the gallery until a photo approaches the viewport. On phones
        // (static swipe row) each photo loads individually as it is swiped to;
        // on desktop the whole marquee is hydrated just before it scrolls in.
        if (defer) {
          img.setAttribute('data-src', GALLERY_BASE + item.f);
          if (ss) img.setAttribute('data-srcset', ss);
        } else {
          if (ss) img.setAttribute('srcset', ss);
          img.src = GALLERY_BASE + item.f;
        }
        btn.appendChild(img);
        frag.appendChild(btn);
      });
      return frag;
    }
    var defer = 'IntersectionObserver' in window && !!doc.getElementById('moments');
    var useClones = !isSmallScreen && !reduceMotion;
    track.appendChild(buildItems(false));
    if (useClones) track.appendChild(buildItems(true));
    pauseWhenOffscreen(track.parentElement);

    if (defer) {
      if (isSmallScreen) {
        var photoIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var img = entry.target.querySelector('img[data-src]');
            if (img) loadPhoto(img);
            photoIo.unobserve(entry.target);
          });
        }, { rootMargin: '450px 500px' });
        $$('.photo-item', track).forEach(function (btn) { photoIo.observe(btn); });
      } else {
        var loadAll = function () {
          $$('img[data-src]', track).forEach(function (img) {
            img.loading = 'eager';
            loadPhoto(img);
          });
        };
        var preIo = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { loadAll(); preIo.disconnect(); }
        }, { rootMargin: '1000px 0px' });
        preIo.observe(doc.getElementById('moments'));
      }
    }

    function show(index) {
      current = (index + GALLERY.length) % GALLERY.length;
      var item = GALLERY[current];
      var ss = gallerySrcset(item);
      if (ss) {
        lbImg.setAttribute('srcset', ss);
        lbImg.setAttribute('sizes', '(max-width:759px) 300px, 1040px');
      } else {
        lbImg.removeAttribute('srcset');
        lbImg.removeAttribute('sizes');
      }
      lbImg.src = GALLERY_BASE + item.f;
      lbImg.alt = item.cap;
      lbCap.textContent = item.cap;
      lbCount.textContent = (current + 1 < 10 ? '0' : '') + (current + 1) + ' / ' + GALLERY.length;
    }
    function open(index, trigger) {
      lastTrigger = trigger || doc.activeElement;
      show(index);
      lightbox.hidden = false;
      doc.body.classList.add('lightbox-open');
      window.requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
      if (lbClose) lbClose.focus();
    }
    function close() {
      lightbox.classList.remove('is-open');
      doc.body.classList.remove('lightbox-open');
      var finish = function () {
        lightbox.hidden = true;
        lbImg.removeAttribute('src');
        lbImg.removeAttribute('srcset');
        lbImg.removeAttribute('sizes');
        if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
      };
      if (reduceMotion) finish(); else window.setTimeout(finish, 260);
    }

    track.addEventListener('click', function (e) {
      var btn = e.target.closest('.photo-item');
      if (!btn || btn.getAttribute('aria-hidden') === 'true') return;
      open(parseInt(btn.getAttribute('data-index'), 10) || 0, btn);
    });
    // Press-and-hold (or drag) pauses the desktop marquee; release resumes it
    var marquee = track.parentElement;
    if (marquee && !isSmallScreen) {
      marquee.addEventListener('pointerdown', function () { marquee.classList.add('is-paused'); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
        marquee.addEventListener(ev, function () { marquee.classList.remove('is-paused'); });
      });
    }
    if (lbClose) lbClose.addEventListener('click', close);
    if (lbPrev) lbPrev.addEventListener('click', function () { show(current - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { show(current + 1); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
    // Touch / pointer swipe inside the lightbox
    var lbStartX = 0, lbStartY = 0, lbTrack = false;
    lightbox.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('.lb-btn')) return;
      lbTrack = true; lbStartX = e.clientX; lbStartY = e.clientY;
    });
    lightbox.addEventListener('pointerup', function (e) {
      if (!lbTrack) return;
      lbTrack = false;
      var dx = e.clientX - lbStartX;
      var dy = e.clientY - lbStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) show(current + 1); else show(current - 1);
      }
    });
    lightbox.addEventListener('pointercancel', function () { lbTrack = false; });
    doc.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
      else if (e.key === 'Tab') {
        var f = [lbClose, lbPrev, lbNext].filter(Boolean);
        var idx = f.indexOf(doc.activeElement);
        if (idx === -1) { e.preventDefault(); f[0].focus(); }
        else if (e.shiftKey && idx === 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && idx === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* ------------------------------------------------------------------ FAQ */
  function initFaq() {
    var items = $$('.faq-item');
    if (!items.length) return;
    var search = $('#faqSearch');
    var clearBtn = $('#faqClear');
    var topicBtns = $$('.topic-btn');
    var countEl = $('#faqCount');
    var emptyEl = $('#faqEmpty');
    var activeTopic = 'all';
    // Cache the searchable text once — avoids re-reading the whole FAQ DOM on
    // every keystroke while typing on a phone.
    var itemText = items.map(function (item) { return (item.textContent || '').toLowerCase(); });

    function closeItem(item) {
      item.classList.remove('is-open');
      var b = $('.faq-q', item);
      if (b) b.setAttribute('aria-expanded', 'false');
    }
    function openItem(item) {
      items.forEach(closeItem);
      item.classList.add('is-open');
      var b = $('.faq-q', item);
      if (b) b.setAttribute('aria-expanded', 'true');
    }

    items.forEach(function (item) {
      var btn = $('.faq-q', item);
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (item.classList.contains('is-open')) closeItem(item);
        else openItem(item);
      });
    });

    function applyFilter() {
      var raw = search ? search.value.trim() : '';
      var q = raw.toLowerCase();
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      var shown = 0;
      items.forEach(function (item, i) {
        var topic = item.getAttribute('data-topic') || '';
        var matchesTopic = activeTopic === 'all' || topic === activeTopic;
        var matchesText = tokens.every(function (t) { return itemText[i].indexOf(t) !== -1; });
        var match = matchesTopic && matchesText;
        item.classList.toggle('is-hidden', !match);
        if (match) shown += 1;
        else closeItem(item);
      });
      if (countEl) {
        if (!q && activeTopic === 'all') {
          countEl.textContent = 'Showing all ' + items.length + ' questions';
        } else {
          countEl.textContent = 'Showing ' + shown + ' of ' + items.length + ' questions' + (q ? ' for “' + raw + '”' : '');
        }
      }
      if (emptyEl) emptyEl.hidden = shown !== 0;
      if (clearBtn) clearBtn.hidden = !raw;
    }

    var searchTimer = null;
    function applySoon() {
      if (searchTimer) window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () { searchTimer = null; applyFilter(); }, 110);
    }
    function applyNow() {
      if (searchTimer) { window.clearTimeout(searchTimer); searchTimer = null; }
      applyFilter();
    }

    if (search) {
      search.addEventListener('input', applySoon);
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { search.value = ''; applyNow(); }
        if (e.key === 'Enter') {
          applyNow();
          var visible = items.filter(function (it) { return !it.classList.contains('is-hidden'); });
          if (visible.length) { openItem(visible[0]); }
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!search) return;
        search.value = '';
        applyNow();
        search.focus();
      });
    }
    topicBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTopic = btn.getAttribute('data-topic') || 'all';
        topicBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        applyNow();
      });
    });

    applyFilter();
  }

  /* --------------------------------------------------- Timeline explorer */
  function initTimeline() {
    var range = $('#tlRange');
    var scrub = $('#tlScrub');
    if (!range) return;
    var fill = $('#tlFill');
    var monthEl = $('#tlMonth');
    var titleEl = $('#tlTitle');
    var descEl = $('#tlDesc');
    var segs = $$('.tl-seg');
    var phases = {
      learn: {
        title: 'Coursework · Ten disciplines, studied in depth',
        desc: 'Doctoral modalities across 20 months, with weekly guided instruction, mentorship and supervision throughout.',
        min: 1, max: 20, jump: 10
      },
      research: {
        title: 'Research · Thesis & viva',
        desc: 'Thesis development, data, analysis, writing & viva across the final six months.',
        min: 21, max: 30, jump: 25
      }
    };

    function render() {
      var month = Math.max(1, Math.min(30, parseInt(range.value, 10) || 1));
      var key = month <= 20 ? 'learn' : 'research';
      var phase = phases[key];
      var pct = ((month - 1) / 29) * 100;
      if (fill) fill.style.width = Math.max(6, pct) + '%';
      if (scrub) scrub.classList.toggle('is-research', key === 'research');
      if (monthEl) monthEl.textContent = String(month);
      if (titleEl) titleEl.textContent = phase.title;
      if (descEl) descEl.textContent = phase.desc;
      range.setAttribute('aria-valuetext', 'Month ' + month + ' of 30, ' + (key === 'research' ? 'research and thesis phase' : 'coursework phase'));
      segs.forEach(function (seg) {
        var on = seg.getAttribute('data-tl-phase') === key;
        seg.classList.toggle('is-current', on);
        seg.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    range.addEventListener('input', render);
    segs.forEach(function (seg) {
      seg.addEventListener('click', function () {
        var key = seg.getAttribute('data-tl-phase');
        var phase = phases[key] || phases.learn;
        range.value = String(phase.jump);
        render();
      });
    });
    render();
  }

  /* ----------------------------------------------------- Eligibility quiz */
  function initQuiz() {
    var stage = $('#quizStage');
    if (!stage) return;
    var backBtn = $('#quizBack');
    var stepLabel = $('#quizStepLabel');
    var progress = $('#quizProgress');
    var total = 3;

    var QUESTIONS = [
      {
        key: 'practice',
        q: 'Are you already working in healing, wellness, education or a related field?',
        hint: 'There is no wrong answer — this just helps us point you to the right next step.',
        options: [
          { label: 'Yes — I practise, teach or facilitate', value: 'yes' },
          { label: 'I am training or just starting out', value: 'starting' },
          { label: 'Not yet', value: 'no' }
        ]
      },
      {
        key: 'qualification',
        q: 'What is your highest qualification today?',
        hint: 'Applicants are reviewed individually — experience matters too.',
        options: [
          { label: 'Master\u2019s degree in a related discipline', value: 'masters' },
          { label: 'Bachelor\u2019s degree + 5 or more years\u2019 experience', value: 'bachelor5' },
          { label: 'Bachelor\u2019s degree + less than 5 years\u2019 experience', value: 'bachelor' },
          { label: 'Other qualification, or not sure', value: 'other' }
        ]
      },
      {
        key: 'commit',
        q: 'Can you set aside about 3 hours a week for one live class, plus study time?',
        hint: 'The programme runs online for 30 months, with one 3-hour class a week.',
        options: [
          { label: 'Yes — I am ready to commit', value: 'ready' },
          { label: 'I would need to rearrange my schedule', value: 'maybe' },
          { label: 'Not right now', value: 'notnow' }
        ]
      }
    ];

    var answers = {};
    var step = 0;
    var BOOK = CONFIG.NEETOCAL_URL;
    var WA = CONFIG.WHATSAPP_URL;

    function resultFor(a) {
      if (a.practice === 'no') {
        return {
          tone: 'guide',
          kicker: 'An honest steer',
          title: 'Start with a diploma, then aim for the doctorate.',
          body: 'This is a doctorate, and it asks for doctoral commitment. If you are taking your very first step into this work, one of Asha The Hope\u2019s diploma programmes is the better starting point — and admissions will gladly guide you there.',
          cta: 'Talk to admissions first',
          secondary: { label: 'Ask on WhatsApp', href: WA }
        };
      }
      if (a.qualification === 'masters' || a.qualification === 'bachelor5') {
        if (a.commit === 'ready') {
          return {
            tone: 'ready',
            kicker: 'You look ready to apply',
            title: 'You meet the stated entry requirements.',
            body: 'Based on your answers, you meet the qualification requirement and can commit to the weekly rhythm. The next step is a one-on-one admissions call to confirm eligibility, walk through the ten disciplines and the full fee options.',
            cta: 'Book your admissions call · ₹99',
            secondary: { label: 'Ask on WhatsApp', href: WA }
          };
        }
        return {
          tone: 'ready',
          kicker: 'Eligible — timing is the question',
          title: 'You meet the entry requirements. Let\u2019s talk about how it fits.',
          body: 'Admissions can talk through how one 3-hour class a week and the 30-month path fit around your practice and your schedule — honestly, with no pressure.',
          cta: 'Book your admissions call · ₹99',
          secondary: { label: 'Ask on WhatsApp', href: WA }
        };
      }
      if (a.commit === 'notnow') {
        return {
          tone: 'guide',
          kicker: 'Worth a conversation later',
          title: 'The timing isn\u2019t there yet — that\u2019s okay.',
          body: 'Entry is reviewed individually, and a bachelor\u2019s with less than five years\u2019 experience can still be assessed on the strength of your practice. When you are ready, a short call is the easiest way to know for sure.',
          cta: 'Book an admissions call · ₹99',
          secondary: { label: 'Ask on WhatsApp', href: WA }
        };
      }
      return {
        tone: 'check',
        kicker: 'Your experience may still count',
        title: 'Don\u2019t rule yourself out — applicants are reviewed individually.',
        body: 'A bachelor\u2019s with less than five years\u2019 experience, or another qualification, can still be assessed on the strength of your professional background. Talk to admissions before you decide.',
        cta: 'Check my eligibility on a call · ₹99',
        secondary: { label: 'Ask on WhatsApp', href: WA }
      };
    }

    function renderStep() {
      if (backBtn) backBtn.hidden = step === 0 || step >= QUESTIONS.length;
      if (step >= QUESTIONS.length) { renderResult(); return; }
      var item = QUESTIONS[step];
      if (stepLabel) stepLabel.textContent = 'Question ' + (step + 1) + ' of ' + total;
      if (progress) progress.style.width = ((step) / total * 100 + 8) + '%';

      var wrap = doc.createElement('div');
      wrap.className = 'quiz-q';
      var h = doc.createElement('h4');
      h.className = 'quiz-question';
      h.textContent = item.q;
      var hint = doc.createElement('p');
      hint.className = 'quiz-hint';
      hint.textContent = item.hint;
      var opts = doc.createElement('div');
      opts.className = 'quiz-options';
      item.options.forEach(function (opt) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'quiz-option';
        if (answers[item.key] === opt.value) b.classList.add('is-selected');
        var mark = doc.createElement('span');
        mark.className = 'quiz-option-mark';
        mark.setAttribute('aria-hidden', 'true');
        var txt = doc.createElement('span');
        txt.className = 'quiz-option-text';
        txt.textContent = opt.label;
        var arrow = doc.createElement('span');
        arrow.className = 'quiz-option-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = '<svg class="ic"><use href="#i-arrow"/></svg>';
        b.appendChild(mark); b.appendChild(txt); b.appendChild(arrow);
        b.addEventListener('click', function () {
          answers[item.key] = opt.value;
          // brief visual confirmation before advancing
          b.classList.add('is-selected');
          window.setTimeout(function () {
            step += 1;
            renderStep();
            var focusTarget = stage.querySelector('.quiz-option') || stage.querySelector('.quiz-result-cta');
            if (focusTarget) focusTarget.focus({ preventScroll: true });
          }, reduceMotion ? 0 : 170);
        });
        opts.appendChild(b);
      });
      wrap.appendChild(h);
      wrap.appendChild(hint);
      wrap.appendChild(opts);
      stage.innerHTML = '';
      stage.appendChild(wrap);
    }

    function renderResult() {
      var res = resultFor(answers);
      if (stepLabel) stepLabel.textContent = 'Your result';
      if (progress) progress.style.width = '100%';
      var box = doc.createElement('div');
      box.className = 'quiz-result quiz-result--' + res.tone;
      box.innerHTML =
        '<span class="quiz-result-kicker">' + res.kicker + '</span>' +
        '<h4 class="quiz-result-title">' + res.title + '</h4>' +
        '<p class="quiz-result-body">' + res.body + '</p>' +
        '<div class="quiz-result-actions">' +
          '<a class="btn btn-primary btn-lg quiz-result-cta" data-book-cta="Open-EligibilityResult" href="' + BOOK + '">' + res.cta + ' <svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg></a>' +
          '<a class="btn btn-quiz-ghost" href="' + res.secondary.href + '"' + (res.secondary.href.indexOf('wa.me') !== -1 ? ' target="_blank" rel="noopener"' : '') + '>' + res.secondary.label + '</a>' +
        '</div>' +
        '<div class="quiz-result-foot">' +
          '<span>This is a guide, not an admission decision. Every application is reviewed individually.</span>' +
          '<button class="quiz-restart" type="button"><svg class="ic" aria-hidden="true"><use href="#i-refresh"/></svg> Start over</button>' +
        '</div>';
      stage.innerHTML = '';
      stage.appendChild(box);
      var restart = box.querySelector('.quiz-restart');
      if (restart) restart.addEventListener('click', function () {
        answers = {}; step = 0; renderStep();
        var first = stage.querySelector('.quiz-option');
        if (first) first.focus({ preventScroll: true });
      });
      if (backBtn) backBtn.hidden = true;
    }

    if (backBtn) backBtn.addEventListener('click', function () {
      if (step === QUESTIONS.length) { step = QUESTIONS.length - 1; renderStep(); }
      else if (step > 0) { step -= 1; renderStep(); }
    });

    renderStep();
  }

  /* ------------------------------------------------------- Mini calendar */
  function initMiniCalendar() {
    var grid = $('#miniCalGrid');
    if (!grid) return;
    var parts = String(CONFIG.COHORT || '').trim().split(/\s+/);
    var months = ['january','february','march','april','may','june','july','august','september','october','november','december'];
    var monthIdx = months.indexOf((parts[0] || '').toLowerCase());
    var year = parseInt(parts[1], 10);
    if (monthIdx === -1 || !year) return;

    var first = new Date(year, monthIdx, 1);
    var daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    var daysPrev = new Date(year, monthIdx, 0).getDate();
    var offset = (first.getDay() + 6) % 7; // Monday-first grid
    // Illustrative "selected" day: second Wednesday of the cohort month
    var pickDay = 0;
    for (var d = 8; d <= 16; d++) { if (new Date(year, monthIdx, d).getDay() === 3) { pickDay = d; break; } }

    var html = '<span class="mc-dow">Mo</span><span class="mc-dow">Tu</span><span class="mc-dow">We</span><span class="mc-dow">Th</span><span class="mc-dow">Fr</span><span class="mc-dow">Sa</span><span class="mc-dow">Su</span>';
    for (var i = offset - 1; i >= 0; i--) html += '<span class="mc-cell is-muted">' + (daysPrev - i) + '</span>';
    for (var day = 1; day <= daysInMonth; day++) {
      var dow = new Date(year, monthIdx, day).getDay();
      var cls = 'mc-cell';
      if (dow === 3 && day === pickDay) cls += ' is-pick';
      else if (dow !== 0 && dow !== 6) cls += ' is-free';
      html += '<span class="' + cls + '">' + day + '</span>';
    }
    var total = offset + daysInMonth;
    var trailing = (7 - (total % 7)) % 7;
    for (var t = 1; t <= trailing; t++) html += '<span class="mc-cell is-muted">' + t + '</span>';
    grid.innerHTML = html;
  }

  /* ------------------------------------------------------- Mobile sticky CTA */
  var bookInView = false;
  var lastCtaShow = null;
  function updateMobileCta(y) {
    var bar = $('#mobileCta');
    if (!bar) return;
    var show = y > 560 && !bookInView && !doc.body.classList.contains('menu-open');
    if (show === lastCtaShow) return;
    lastCtaShow = show;
    bar.classList.toggle('is-visible', show);
    bar.setAttribute('aria-hidden', show ? 'false' : 'true');
    if (!show) bar.setAttribute('inert', '');
    else bar.removeAttribute('inert');
  }
  function initMobileCta() {
    var bar = $('#mobileCta');
    var book = $('#book');
    if (!bar) return;
    if ('IntersectionObserver' in window && book) {
      var io = new IntersectionObserver(function (entries) {
        bookInView = entries[0].isIntersecting;
        updateMobileCta(window.scrollY || 0);
      }, { threshold: 0.08 });
      io.observe(book);
    }
  }

  /* ------------------------------------------------------------------ Boot */
  function boot() {
    applyConfig();
    initHeader();
    initMobileMenu();
    initCountdowns();
    initAnnounceEta();
    // Pause decorative CSS animations once their band scrolls offscreen.
    pauseWhenOffscreen($('.announce'));
    pauseWhenOffscreen($('.hero'));
    initHeroSlider();
    initLogoMarquee();
    initReveal();
    initDisciplineFilter();
    initVideos();
    initVideoCarousel();
    initGallery();
    initFaq();
    initTimeline();
    initQuiz();
    initMiniCalendar();
    initMobileCta();
    bindPixelEvents();
    // Update the mobile CTA state now that everything is wired
    updateMobileCta(window.scrollY || 0);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
