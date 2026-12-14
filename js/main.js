/* ==========================================================================
   Smile With Dr. Phil — Main JavaScript
   ========================================================================== */

(function () {
  'use strict';

  /* --- Mobile Navigation --- */
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    function setMenu(open) {
      hamburger.classList.toggle('open', open);
      navLinks.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    hamburger.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('open'));
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    // Close menu on outside click
    document.addEventListener('click', function (e) {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        setMenu(false);
      }
    });
  }

  /* --- Scroll Fade-In Animation --- */
  function initFadeIn() {
    var elements = document.querySelectorAll('.fade-in');
    if (!elements.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --- Rotating Quotes --- */
  function initQuoteRotator() {
    var block = document.querySelector('.quote-band blockquote');
    if (!block) return;
    var p = block.querySelector('p');
    var cite = block.querySelector('cite');
    if (!p || !cite) return;

    var quotes = [
      {
        text: '“He is incredibly knowledgeable, but what sets him apart is how approachable and genuinely encouraging he is. I walked out feeling like I wasn’t alone in the learning curve, and for the first time I believed I can really do this.”',
        cite: 'Dr. Locke McAllister · Joplin, MO'
      },
      {
        text: '“Dr. Platt’s lecture was incredibly engaging from start to finish. It was both accessible to newer Invisalign providers and relevant to seasoned veterans, which is a difficult balance to achieve. I’m glad I had the chance to hear it.”',
        cite: 'Dr. Blake Roberts · Joplin, MO'
      },
      {
        text: '“Dr. Phillip Platt is an engaging speaker that has the technical knowledge and charisma to captivate a room. His presentation on case selection, team engagement, and getting to yes in regard to Invisalign is invaluable and relatable. His easy-to-implement principles have me ready for action Monday morning!”',
        cite: 'Dr. Jay Brown · Joplin, MO'
      },
      {
        text: '“Dr. Platt kept the audience engaged throughout by asking questions and inviting discussion. I’ve heard him speak at other study club events, and he’s a presenter I look forward to hearing again.”',
        cite: 'Dr. Parth Patel · Joplin, MO'
      }
    ];

    // Lock the band's height to the tallest quote so rotation never shifts layout.
    function lockHeight() {
      var original = p.textContent;
      var max = 0;
      quotes.forEach(function (q) {
        p.textContent = q.text;
        if (block.offsetHeight > max) max = block.offsetHeight;
      });
      p.textContent = original;
      block.style.minHeight = max + 'px';
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(lockHeight);
    } else {
      window.addEventListener('load', lockHeight);
    }

    // Hold each quote long enough to read: ~0.3s per word plus a 4s buffer, never under 10s.
    function holdMs(text) {
      var words = text.split(/\s+/).length;
      return Math.max(10000, words * 300 + 4000);
    }

    var i = 0;
    var timer = null;
    var fading = false;

    // Prev / dots / next controls, so visitors can see there are more quotes and move at their own pace.
    var nav = document.querySelector('.quote-nav');
    var dotsWrap = nav ? nav.querySelector('.quote-dots') : null;
    var dots = [];
    if (dotsWrap) {
      quotes.forEach(function (q, idx) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'quote-dot';
        d.setAttribute('aria-label', 'Show testimonial ' + (idx + 1) + ' of ' + quotes.length);
        d.addEventListener('click', function () { goTo(idx); });
        dotsWrap.appendChild(d);
        dots.push(d);
      });
    }

    function markDots() {
      dots.forEach(function (d, idx) {
        d.classList.toggle('active', idx === i);
        d.setAttribute('aria-current', idx === i ? 'true' : 'false');
      });
    }

    var paused = false;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function schedule() {
      clearTimeout(timer);
      if (paused || reduceMotion) return;   // manual arrows/dots still work
      timer = setTimeout(function () { goTo((i + 1) % quotes.length); }, holdMs(quotes[i].text));
    }
    var band = block.closest('.quote-band') || block;
    function pause() { paused = true; clearTimeout(timer); }
    function resume() { paused = false; schedule(); }
    band.addEventListener('mouseenter', pause);
    band.addEventListener('mouseleave', resume);
    band.addEventListener('focusin', pause);
    band.addEventListener('focusout', function (e) { if (!band.contains(e.relatedTarget)) resume(); });

    function goTo(idx) {
      if (fading || idx === i) { schedule(); return; }
      fading = true;
      block.classList.add('quote-fading');
      setTimeout(function () {
        i = idx;
        p.textContent = quotes[i].text;
        cite.textContent = quotes[i].cite;
        block.classList.remove('quote-fading');
        markDots();
        fading = false;
        schedule();
      }, 600);
    }

    if (nav) {
      nav.querySelector('.quote-prev').addEventListener('click', function () {
        goTo((i - 1 + quotes.length) % quotes.length);
      });
      nav.querySelector('.quote-next').addEventListener('click', function () {
        goTo((i + 1) % quotes.length);
      });
      nav.hidden = false;
    }

    markDots();
    schedule();
  }

  /* --- Swipe rows on phones (stage photos, cases): dots follow the swipe --- */
  function initSwipeDots(rowSel, dotsSel, itemSel, startIndex) {
    var row = document.querySelector(rowSel);
    var dotsWrap = document.querySelector(dotsSel);
    if (!row || !dotsWrap) return;
    var items = row.querySelectorAll(itemSel);
    // Phones only (the row scrolls sideways there): open on a chosen card instead of the first one.
    if (startIndex && items[startIndex] && row.scrollWidth > row.clientWidth) {
      var it = items[startIndex];
      row.scrollLeft = it.offsetLeft - row.offsetLeft - (row.clientWidth - it.offsetWidth) / 2;
    }
    var dots = [];
    for (var k = 0; k < items.length; k++) {
      dots.push(dotsWrap.appendChild(document.createElement('span')));
    }
    function update() {
      var center = row.scrollLeft + row.clientWidth / 2;
      var best = 0, bestDist = Infinity;
      for (var j = 0; j < items.length; j++) {
        var c = items[j].offsetLeft + items[j].offsetWidth / 2 - row.offsetLeft;
        var dist = Math.abs(c - center);
        if (dist < bestDist) { bestDist = dist; best = j; }
      }
      dots.forEach(function (d, j) { d.classList.toggle('active', j === best); });
    }
    row.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
  function initPhotoDots() {
    initSwipeDots('.talk-photos', '.photo-dots', ':scope > figure');
    initSwipeDots('.case-grid', '.case-dots', ':scope > .case-card', 1);   // phones open on the deep bite case
  }

  /* --- Speaking inquiry form: posts to the smilewithdrphil@gmail.com Google Form (responses + notifications there) --- */
  // Analytics: no-op if Google Analytics is blocked or not loaded.
  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }

  function initClickTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('[data-track]');
      if (el) track(el.getAttribute('data-track').replace(/-/g, '_'), { link_text: (el.textContent || '').trim().slice(0, 80) });
    });
  }

  function initInquiryForm() {
    var form = document.getElementById('inquiry-form');
    if (!form) return;
    var GFORM = 'https://docs.google.com/forms/d/e/1FAIpQLSdKpefWxCP4XLTXXdBCIzYMHo-54GX5jqddrv3iEcIow_Ruzw/formResponse';
    // Field IDs of that Google Form. Every question there is "required", so optional site fields
    // are sent as "(not provided)" when blank; otherwise Google would silently reject the submission.
    var ENTRY = {
      email: 'emailAddress',
      name: 'entry.76457668',
      phone: 'entry.247420456',
      location: 'entry.1149986215',
      format: 'entry.1337061327',
      date: 'entry.331885898',
      message: 'entry.1802996655'
    };
    var errorBox = form.querySelector('.form-error');
    var success = form.querySelector('.form-success');
    var button = form.querySelector('button[type="submit"]');

    function val(name) { return (form.elements[name].value || '').trim(); }
    function orBlank(v) { return v || '(not provided)'; }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errorBox.hidden = true;
      var name = val('name'), email = val('email'), format = val('format');
      var problem = !name ? 'name' : (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'email' : (!format ? 'format' : ''));
      if (problem) {
        errorBox.textContent = 'Please add your name, a valid email, and a preferred format so I can reply.';
        errorBox.hidden = false;
        form.elements[problem].focus();
        return;
      }
      var body = new URLSearchParams();
      body.append(ENTRY.email, email);
      body.append(ENTRY.name, name);
      body.append(ENTRY.phone, orBlank(val('phone')));
      body.append(ENTRY.location, orBlank(val('location')));
      body.append(ENTRY.format, format);
      body.append(ENTRY.date, orBlank(val('date')));
      body.append(ENTRY.message, orBlank(val('message')));

      button.disabled = true;
      button.textContent = 'Sending…';
      fetch(GFORM, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () {
          Array.prototype.forEach.call(form.querySelectorAll('h3, .inquiry-sub, .field-row, .field, button'), function (el) {
            if (!success.contains(el)) el.hidden = true;
          });
          success.hidden = false;
          track('generate_lead', { form_name: 'speaker_inquiry', event_format: val('format') });
        })
        .catch(function () {
          button.disabled = false;
          button.textContent = 'Send inquiry';
          errorBox.innerHTML = 'Something went wrong sending that. Please email <a href="mailto:smilewithdrphil@gmail.com">smilewithdrphil@gmail.com</a> instead.';
          errorBox.hidden = false;
        });
    });
  }

  /* --- Phone floating booking bar --- */
  function initBookBar() {
    var bar = document.querySelector('.mobile-book-bar');
    var hero = document.querySelector('.hero');
    var book = document.getElementById('book');
    if (!bar || !hero || !book) return;
    function update() {
      var pastHero = hero.getBoundingClientRect().bottom < 0;
      var atBook = book.getBoundingClientRect().top < window.innerHeight;
      var show = pastHero && !atBook;
      bar.classList.toggle('show', show);
      var link = bar.querySelector('a'); if (link) link.tabIndex = show ? 0 : -1;
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* --- Init --- */
  document.addEventListener('DOMContentLoaded', function () {
    initFadeIn();
    initQuoteRotator();
    initPhotoDots();
    initInquiryForm();
    initBookBar();
    initClickTracking();
  });
})();
