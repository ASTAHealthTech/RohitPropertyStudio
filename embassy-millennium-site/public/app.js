/* Embassy Millennium site: enquiry form, small UI touches and motion. Plain JS, no build step. */
(function () {
  "use strict";

  // Enquiries go to the 100 Yards lead system, which files them in the CRM, checks the budget
  // against the project's starting price and tells the ad platforms only about genuine leads.
  var LEAD_API = "https://100yards.in/api/lead";
  var GOOGLE_LEAD = "AW-18592672661/BRITCLufpb8dEJXX1qFF";
  var PROJECT = { slug: "embassy-millennium", name: "Embassy Millennium" };

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- where the visitor came from (same keys as 100yards.in) ---- */
  var ATTR_KEY = "hy_attribution";
  function attribution() {
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem(ATTR_KEY) || "{}"); } catch (e) { /* storage blocked */ }
    var params = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"].forEach(function (k) {
      var v = params.get(k); if (v) stored[k] = v.slice(0, 300);
    });
    if (!stored.referrer && document.referrer && document.referrer.indexOf(location.host) === -1) stored.referrer = document.referrer.slice(0, 300);
    try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(stored)); } catch (e) { /* storage blocked */ }
    return stored;
  }
  attribution();

  /* ---- top bar and phone button ---- */
  var bar = $("#bar");
  function onScroll() { bar.classList.toggle("is-solid", window.scrollY > 80); }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  var dock = $(".dock"), formBox = $("#enquire");
  if (dock && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      dock.classList.toggle("is-away", entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(formBox);
  }

  /* ---- "Get floor plan" picks the home in the form ---- */
  $$("[data-pick]").forEach(function (button) {
    button.addEventListener("click", function () {
      $("#lead-home").value = button.getAttribute("data-pick");
      formBox.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setTimeout(function () { $("#lead-name").focus({ preventScroll: true }); }, reduce ? 0 : 700);
    });
  });

  /* ---- the enquiry form ---- */
  var form = $("#lead"), errorBox = $(".form__error", form), done = $("#lead-done");
  function fail(message, field) {
    errorBox.textContent = message; errorBox.hidden = false;
    if (field) { field.closest(".field").classList.add("is-bad"); field.focus(); }
  }
  form.addEventListener("input", function (e) {
    var f = e.target.closest(".field"); if (f) f.classList.remove("is-bad");
    errorBox.hidden = true;
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorBox.hidden = true;
    var name = form.name.value.trim(), phone = form.phone.value.trim();
    if (name.length < 2) return fail("Please enter your name.", form.name);
    if (phone.replace(/\D/g, "").length < 10) return fail("Please enter a valid 10-digit mobile number.", form.phone);
    if (!form.home.value) return fail("Please choose the home you want.", form.home);
    if (!form.budget.value) return fail("Please choose your budget.", form.budget);

    var button = $("button[type=submit]", form);
    button.disabled = true; button.textContent = "Sending…";
    fetch(LEAD_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "ad", name: name, phone: phone, email: "",
        projectSlug: PROJECT.slug, projectName: PROJECT.name,
        answers: { home: form.home.value, budget: form.budget.value },
        consent: true, website: form.website.value,
        sourcePath: "/embassy-site", attribution: attribution(), turnstileToken: ""
      })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (result) {
        if (!response.ok) throw new Error(result.message || "The form could not be sent. Please try again.");
        return result;
      });
    }).then(function (result) {
      if (result.inRange === false) $(".done__msg", done).textContent = "Homes in this project start above the budget you chose, so an advisor may not call about it.";
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
      // Google is told about a lead only when it is new and the budget can buy here.
      try { if (result.qualified !== false && window.gtag) window.gtag("event", "conversion", { send_to: GOOGLE_LEAD }); } catch (err) { /* tag blocked */ }
      try { if (window.gtag) window.gtag("event", "generate_lead", { form: "embassy" }); } catch (err) { /* tag blocked */ }
    }).catch(function (err) {
      fail(err && err.message ? err.message : "The form could not be sent. Please try again.");
      button.disabled = false; button.textContent = "Send me the price sheet";
    });
  });

  /* ---- hero film: the six towers come alive (skipped for reduced motion and data saver) ---- */
  (function () {
    var conn = navigator.connection || {};
    if (reduce || conn.saveData) return;
    var media = $(".hero__media");
    var v = document.createElement("video");
    v.className = "hero__video"; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
    v.preload = "auto";
    v.src = window.innerWidth > 900 ? "/video/hero-loop-1080.mp4" : "/video/hero-loop-720.mp4";
    v.addEventListener("playing", function () { media.classList.add("has-video"); }, { once: true });
    media.appendChild(v);
    var p = v.play(); if (p && p.catch) p.catch(function () { v.remove(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) v.pause(); else v.play().catch(function () {}); });
  })();

  /* ---- motion ---- */
  var root = document.documentElement;
  if (reduce || !window.gsap || !window.ScrollTrigger) { root.classList.remove("js-motion"); window.__motion = "off"; return; }
  var gsap = window.gsap; gsap.registerPlugin(window.ScrollTrigger);
  window.__motion = "on";
  var desktop = window.matchMedia("(min-width: 900px) and (pointer: fine)").matches;

  // Headlines: each word rises out of a mask. The gold project name rises as one piece.
  $$("[data-words]").forEach(function (el) {
    var parts = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 1) { parts.push(node.outerHTML); return; }
      node.textContent.split(/(\s+)/).forEach(function (w) { if (w.trim()) parts.push(w); else if (w) parts.push(" "); });
    });
    el.innerHTML = parts.map(function (p) {
      if (p === " ") return " ";
      var block = /^<span class="hero__name"/.test(p);
      return '<span class="w' + (block ? " w--block" : "") + '"><span class="w__i">' + p + "</span></span>";
    }).join("");
    var inner = $$(".w__i", el);
    var isHero = !!el.closest(".hero");
    gsap.fromTo(inner, { yPercent: 115 }, {
      yPercent: 0, duration: 1.05, ease: "power3.out", stagger: 0.06, delay: isHero ? 0.25 : 0,
      scrollTrigger: isHero ? null : { trigger: el, start: "top 86%", once: true }
    });
  });

  // Hero lines and the form card arrive after the headline.
  gsap.fromTo("[data-in]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.55 });

  // Blocks fade and lift as they enter.
  window.ScrollTrigger.batch("[data-rise]", {
    start: "top 88%", once: true,
    onEnter: function (els) { gsap.fromTo(els, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09 }); }
  });

  // Numbers count up once.
  $$("[data-count]").forEach(function (el) {
    var target = Number(el.getAttribute("data-count")), suffix = el.getAttribute("data-suffix") || "", c = { v: 0 };
    window.ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: function () {
      gsap.to(c, { v: target, duration: 1.4, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(c.v).toLocaleString("en-IN") + suffix; } });
    } });
  });

  // Story pictures wipe open from the bottom; pictures drift slowly against the scroll on desktop.
  $$("[data-wipe]").forEach(function (el) {
    gsap.fromTo(el, { clipPath: "inset(18% 0 0 0 round 22px)" }, { clipPath: "inset(0% 0 0 0 round 22px)", duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });
  if (desktop) {
    $$("[data-drift]").forEach(function (el) {
      gsap.fromTo(el, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.8 } });
    });
  }
})();
