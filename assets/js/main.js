/* Class A Spa & Yoga — main.js (vanilla, guarded) */
(function () {
  "use strict";

  /* ---------- Mobile full-screen menu ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");
  var menuClose = document.getElementById("menuClose");
  var lastFocus = null;

  function openMenu() {
    if (!menu) return;
    lastFocus = document.activeElement;
    menu.classList.add("open");
    if (burger) burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (menuClose) menuClose.focus();
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (burger) burger.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (menu) {
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  var lbLastFocus = null;

  function openLightbox(src, alt) {
    if (!lightbox || !lbImg) return;
    lbLastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || "";
    lightbox.classList.add("open");
    if (lbClose) lbClose.focus();
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lbImg.src = "";
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
  }
  document.querySelectorAll(".gallery-grid button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var full = btn.getAttribute("data-full");
      var img = btn.querySelector("img");
      openLightbox(full, img ? img.alt : "");
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* ESC closes menu + lightbox */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lightbox && lightbox.classList.contains("open")) closeLightbox();
      if (menu && menu.classList.contains("open")) closeMenu();
    }
  });

  /* ---------- Booking form → wa.me + localStorage + toast ---------- */
  var form = document.getElementById("bookingForm");
  var WA = "966591582344";

  function showError(id, msg) {
    var el = document.getElementById("err-" + id);
    if (el) el.textContent = msg || "";
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var service = form.service.value;
      var date = form.date.value;
      var notes = form.notes.value.trim();

      var ok = true;
      showError("name", ""); showError("phone", ""); showError("service", "");

      if (!name) { showError("name", "الرجاء كتابة الاسم"); ok = false; }
      if (!phone || !/^[0-9+\s-]{8,}$/.test(phone)) { showError("phone", "الرجاء كتابة رقم جوال صحيح"); ok = false; }
      if (!service) { showError("service", "الرجاء اختيار الخدمة"); ok = false; }

      if (!ok) {
        var firstErr = form.querySelector(".err:not(:empty)");
        if (firstErr) {
          var fieldInput = firstErr.closest(".field").querySelector("input, select, textarea");
          if (fieldInput) fieldInput.focus();
        }
        return;
      }

      /* Save demo record to localStorage */
      try {
        var store = JSON.parse(localStorage.getItem("classa_bookings") || "[]");
        store.push({ name: name, phone: phone, service: service, date: date, notes: notes, at: new Date().toISOString() });
        localStorage.setItem("classa_bookings", JSON.stringify(store));
      } catch (err) { /* storage may be unavailable; ignore */ }

      /* Build WhatsApp message */
      var lines = [
        "السلام عليكم، أرغب بحجز موعد في Class A Spa & Yoga:",
        "الاسم: " + name,
        "الجوال: " + phone,
        "الخدمة: " + service
      ];
      if (date) lines.push("التاريخ المفضّل: " + date);
      if (notes) lines.push("ملاحظات: " + notes);
      var msg = encodeURIComponent(lines.join("\n"));

      showToast();
      form.reset();
      setTimeout(function () {
        window.open("https://wa.me/" + WA + "?text=" + msg, "_blank", "noopener");
      }, 700);
    });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast() {
    if (!toast) return;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 3500);
  }

  /* ---------- Scroll reveal (IntersectionObserver + fallback) ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
  /* Safety fallback: ensure nothing stays hidden */
  setTimeout(function () {
    document.querySelectorAll(".reveal:not(.in)").forEach(function (el) { el.classList.add("in"); });
  }, 1800);
})();
