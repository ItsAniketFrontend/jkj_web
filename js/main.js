/* JKJ Jewellers — interactions
   - navbar elevation on scroll (IntersectionObserver, no scroll listener)
   - custom mobile drawer + collections accordion
   - scroll reveal (IntersectionObserver)
   Honors prefers-reduced-motion. */

document.addEventListener("DOMContentLoaded", function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Navbar elevation: observe a 1px sentinel at top of page ---- */
  var navbar = document.getElementById("jkjnav");
  var sentinel = document.getElementById("nav-sentinel");
  if (navbar && sentinel) {
    var navObserver = new IntersectionObserver(function (entries) {
      navbar.classList.toggle("scrolled", !entries[0].isIntersecting);
    }, { threshold: 0 });
    navObserver.observe(sentinel);
  }

  /* ---- Mobile drawer toggle ---- */
  var burger = document.getElementById("jkjBurger");
  var drawer = document.getElementById("jkjMobile");
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    if (burger) { burger.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  }
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      var isOpen = drawer.classList.toggle("open");
      burger.classList.toggle("open", isOpen);
      burger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    /* close drawer when a real link (not the accordion button) is tapped */
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeDrawer);
    });
  }

  /* ---- Mobile collections accordion ---- */
  var acc = document.getElementById("jkjMacc");
  var sub = document.getElementById("jkjMsub");
  if (acc && sub) {
    acc.addEventListener("click", function () {
      var open = sub.classList.toggle("open");
      acc.classList.toggle("open", open);
      acc.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---- Collections slider (arrows + drag-to-scroll) ---- */
  var slider = document.getElementById("collSlider");
  var track = document.getElementById("collTrack");
  var prevBtn = document.getElementById("collPrev");
  var nextBtn = document.getElementById("collNext");
  if (slider && track) {
    function step() {
      var card = track.querySelector(".ccard");
      var gap = parseFloat(getComputedStyle(track).columnGap) || 24;
      return card ? card.getBoundingClientRect().width + gap : 340;
    }
    function syncArrows() {
      if (!prevBtn || !nextBtn) return;
      var maxScroll = slider.scrollWidth - slider.clientWidth - 2;
      prevBtn.disabled = slider.scrollLeft <= 2;
      nextBtn.disabled = slider.scrollLeft >= maxScroll;
    }
    if (nextBtn) nextBtn.addEventListener("click", function () { slider.scrollBy({ left: step(), behavior: "smooth" }); });
    if (prevBtn) prevBtn.addEventListener("click", function () { slider.scrollBy({ left: -step(), behavior: "smooth" }); });
    slider.addEventListener("scroll", function () { window.requestAnimationFrame(syncArrows); });
    window.addEventListener("resize", syncArrows);
    syncArrows();

    /* drag / swipe with pointer events; suppress click after a real drag */
    var down = false, startX = 0, startScroll = 0, moved = false;
    slider.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startScroll = slider.scrollLeft;
      slider.classList.add("dragging");
    });
    slider.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      slider.scrollLeft = startScroll - dx;
    });
    function endDrag() {
      if (!down) return;
      down = false; slider.classList.remove("dragging");
    }
    slider.addEventListener("pointerup", endDrag);
    slider.addEventListener("pointercancel", endDrag);
    slider.addEventListener("pointerleave", endDrag);
    /* block the card link click if the user was dragging */
    track.querySelectorAll(".ccard").forEach(function (c) {
      c.addEventListener("click", function (e) { if (moved) { e.preventDefault(); } });
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduce) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
});
