/* ============================================================
   BeMeal — waitlist + motion
   ============================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const STORAGE = {
    count: "bemeal_list_count",
    member: "bemeal_member",
    refCode: "bemeal_ref_code",
  };
  const BASE_COUNT = 0;
  let activeWaitlist = null;

  /* ---------- waitlist state ---------- */
  function getListCount() {
    const stored = localStorage.getItem(STORAGE.count);
    return stored ? parseInt(stored, 10) : BASE_COUNT;
  }

  function setListCount(n) {
    localStorage.setItem(STORAGE.count, String(n));
    updateAllCounters(n);
  }

  function getRefCode() {
    let code = localStorage.getItem(STORAGE.refCode);
    if (!code) {
      code = Math.random().toString(36).slice(2, 8);
      localStorage.setItem(STORAGE.refCode, code);
    }
    return code;
  }

  function referralUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("ref", getRefCode());
    url.hash = "";
    return url.toString();
  }

  function shareMessage(queue) {
    return `I'm #${queue} on the BeMeal waitlist. Join the waitlist.`;
  }

  function getSupabaseConfig() {
    const cfg = window.BEMEAL_SUPABASE;
    if (!cfg || !cfg.url) return null;
    const key = cfg.publishableKey || cfg.anonKey;
    if (!key) return null;
    if (
      cfg.url.includes("YOUR_PROJECT") ||
      cfg.url.includes("PASTE_PROJECT_URL") ||
      key.includes("YOUR_SUPABASE")
    )
      return null;
    return { url: cfg.url, key };
  }

  function supabaseHeaders(key) {
    const headers = {
      apikey: key,
      "Content-Type": "application/json",
    };
    // New sb_publishable_* keys must only go in apikey, not Authorization Bearer
    if (!key.startsWith("sb_publishable_") && !key.startsWith("sb_secret_")) {
      headers.Authorization = `Bearer ${key}`;
    }
    return headers;
  }

  async function submitToSupabase(email) {
    const cfg = getSupabaseConfig();
    if (!cfg) return null;

    const params = new URLSearchParams(window.location.search);
    const referredBy = params.get("ref");

    const res = await fetch(
      `${cfg.url.replace(/\/$/, "")}/rest/v1/rpc/join_waitlist`,
      {
        method: "POST",
        headers: supabaseHeaders(cfg.key),
        body: JSON.stringify({
          p_email: email,
          p_ref_code: getRefCode(),
          p_referred_by:
            referredBy && referredBy !== getRefCode() ? referredBy : null,
        }),
      },
    );

    if (!res.ok) {
      throw new Error(`waitlist_${res.status}`);
    }

    const data = await res.json();
    if (!data || !data.ok) {
      throw new Error(data && data.error ? data.error : "waitlist_failed");
    }

    return data;
  }

  function setSubmitPending(form, pending) {
    const btn = form.querySelector(".signup__btn");
    if (!btn) return;
    if (!btn.dataset.idleText) btn.dataset.idleText = btn.textContent;
    btn.disabled = pending;
    btn.textContent = pending ? "Joining…" : btn.dataset.idleText;
  }

  function showSubmitError(input, message) {
    input.classList.add("is-error");
    input.setAttribute("aria-invalid", "true");
    let note =
      input.closest(".signup") &&
      input.closest(".signup").querySelector(".signup__error");
    if (!note) {
      note = document.createElement("p");
      note.className = "signup__error mono";
      note.setAttribute("role", "alert");
      note.id = input.id + "-error";
      input.closest(".signup").appendChild(note);
    }
    input.setAttribute("aria-describedby", note.id);
    note.textContent = message;
  }

  function clearSubmitError(input) {
    input.classList.remove("is-error");
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    const note =
      input.closest(".signup") &&
      input.closest(".signup").querySelector(".signup__error");
    if (note) note.remove();
  }

  function updateAllCounters(n) {
    document.querySelectorAll("[data-count]").forEach((el) => {
      el.textContent = String(n);
    });
  }

  function renderJoinedState(member) {
    getRefCode();
    const link = referralUrl();

    document.querySelectorAll("[data-waitlist]").forEach((zone) => {
      zone.classList.add("is-joined");
      zone.querySelectorAll(".signup-success").forEach((el) => {
        el.hidden = false;
      });

      const numEl = zone.querySelector("[data-queue-num]");
      const linkEl = zone.querySelector("[data-referral-link]");
      const shareBtn = zone.querySelector("[data-share-referral]");

      if (numEl) numEl.textContent = `#${member.queue}`;
      if (linkEl) linkEl.value = link;
      if (shareBtn) shareBtn.hidden = !navigator.share;
    });

    const modal = document.querySelector("[data-waitlist-modal]");
    if (modal) {
      const modalNum = modal.querySelector("[data-modal-queue-num]");
      const modalLink = modal.querySelector("[data-referral-link]");
      const modalShare = modal.querySelector("[data-share-referral]");
      if (modalNum) modalNum.textContent = `#${member.queue}`;
      if (modalLink) modalLink.value = link;
      if (modalShare) modalShare.hidden = !navigator.share;
    }
  }

  function openWaitlistModal() {
    const modal = document.querySelector("[data-waitlist-modal]");
    if (!modal) return;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
    document.querySelectorAll("header, main, footer").forEach((el) => {
      el.inert = true;
    });

    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      const closeBtn = modal.querySelector(".waitlist-modal__close");
      if (closeBtn) closeBtn.focus();
    });
  }

  function closeWaitlistModal() {
    const modal = document.querySelector("[data-waitlist-modal]");
    if (!modal || modal.hidden) return;

    modal.classList.remove("is-open");
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
    document.querySelectorAll("header, main, footer").forEach((el) => {
      el.inert = false;
    });
    const returnTo =
      activeWaitlist && activeWaitlist.querySelector("[data-copy-referral]");
    if (returnTo) returnTo.focus({ preventScroll: true });
  }

  function joinWaitlist(email, queue, options) {
    const showModal = options && options.showModal;
    const member = { email, queue, joinedAt: Date.now() };
    localStorage.setItem(STORAGE.member, JSON.stringify(member));
    if (queue > getListCount()) setListCount(queue);
    renderJoinedState(member);

    if (showModal) {
      openWaitlistModal();
      return;
    }

    const hero = document.querySelector(".hero .waitlist");
    if (hero) {
      hero.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "nearest",
      });
    }
  }

  async function handleWaitlistSignup(email, form, input) {
    activeWaitlist = form.closest("[data-waitlist]");
    setSubmitPending(form, true);
    clearSubmitError(input);

    try {
      const remote = await submitToSupabase(email);

      if (remote) {
        joinWaitlist(email, remote.queue, { showModal: true });
        return;
      }

      const count = getListCount();
      const queue = count + 1;
      setListCount(queue);
      joinWaitlist(email, queue, { showModal: true });
    } catch (_) {
      showSubmitError(input, "Something went wrong. Try again in a moment.");
    } finally {
      setSubmitPending(form, false);
    }
  }

  /* restore session */
  const saved = localStorage.getItem(STORAGE.member);
  if (saved) {
    try {
      renderJoinedState(JSON.parse(saved));
    } catch (_) {
      /* ignore corrupt storage */
    }
  }

  updateAllCounters(getListCount());

  /* ---------- forms ---------- */
  document.querySelectorAll(".signup").forEach((form, index) => {
    const input = form.querySelector(".signup__input");
    input.id = "waitlist-email-" + index;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (localStorage.getItem(STORAGE.member)) return;

      const email = (input.value || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showSubmitError(input, "Enter a valid email address.");
        input.focus();
        return;
      }

      clearSubmitError(input);
      handleWaitlistSignup(email, form, input);
    });

    input.addEventListener("input", () => clearSubmitError(input));
  });

  /* copy + share referral */
  function getReferralInput(btn) {
    const modal = btn.closest("[data-waitlist-modal]");
    if (modal) return modal.querySelector("[data-referral-link]");
    const zone = btn.closest(".waitlist");
    return zone && zone.querySelector("[data-referral-link]");
  }

  document.querySelectorAll("[data-waitlist-modal-close]").forEach((el) => {
    el.addEventListener("click", closeWaitlistModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeWaitlistModal();
    const modal = document.querySelector("[data-waitlist-modal]");
    if (e.key !== "Tab" || !modal || modal.hidden) return;
    const focusable = [...modal.querySelectorAll("button, input")].filter(
      (el) => !el.hidden && !el.disabled,
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.querySelectorAll("[data-copy-referral]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const input = getReferralInput(btn);
      if (!input || !input.value) return;

      try {
        await navigator.clipboard.writeText(input.value);
      } catch (_) {
        input.select();
        document.execCommand("copy");
      }

      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.textContent = "Copy link";
        btn.classList.remove("is-copied");
      }, 2000);
    });
  });

  document.querySelectorAll("[data-share-referral]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const input = getReferralInput(btn);
      const savedMember = localStorage.getItem(STORAGE.member);
      if (!input || !savedMember || !navigator.share) return;

      let queue = getListCount();
      try {
        queue = JSON.parse(savedMember).queue;
      } catch (_) {
        /* use fallback */
      }

      try {
        await navigator.share({
          title: "BeMeal waitlist",
          text: shareMessage(queue),
          url: input.value,
        });
      } catch (_) {
        /* user cancelled */
      }
    });
  });

  /* ---------- meal selection ---------- */
  const filters = [...document.querySelectorAll("[data-filter]")];
  const meals = [...document.querySelectorAll("[data-meal]")];
  const initialMeals = meals.filter((meal) => !meal.hidden);
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filters.forEach((filter) =>
        filter.setAttribute("aria-pressed", String(filter === button)),
      );
      meals.forEach((meal) => {
        meal.hidden =
          category === "all"
            ? !initialMeals.includes(meal)
            : meal.dataset.meal !== category;
      });
      const count = meals.filter((meal) => !meal.hidden).length;
      document.querySelector("[data-feed-status]").textContent =
        "Showing " +
        count +
        " " +
        (category === "all" ? "meals" : category + " meals") +
        ".";
    });
  });

  /* One focused hero interaction; the rest of the page stays still. */
  const stage = document.querySelector("[data-hero-stage]");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (
    stage &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  ) {
    stage.addEventListener("pointermove", (event) => {
      if (motionQuery.matches) return;
      const bounds = stage.getBoundingClientRect();
      stage.style.setProperty(
        "--plate-x",
        ((event.clientX - bounds.left) / bounds.width - 0.5) * 14 + "px",
      );
      stage.style.setProperty(
        "--plate-y",
        ((event.clientY - bounds.top) / bounds.height - 0.5) * 10 + "px",
      );
    });
    const reset = () => {
      stage.style.setProperty("--plate-x", "0px");
      stage.style.setProperty("--plate-y", "0px");
    };
    stage.addEventListener("pointerleave", reset);
    motionQuery.addEventListener("change", reset);
  }

  /* Keep local previews honest; production still uses the existing Supabase RPC. */
  if (!getSupabaseConfig()) {
    document.querySelectorAll("[data-waitlist] .dock__note").forEach((note) => {
      note.textContent =
        "Preview mode — signups are saved in this browser only.";
    });
    const fine = document.querySelector(".waitlist-modal__fine");
    if (fine)
      fine.textContent =
        "Preview only. Your email was saved in this browser, not to the live waitlist.";
  }
})();
