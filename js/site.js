/* ==========================================================================
   Lems Technologies — Editorial Motion & Interactive Controller
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const preloader = document.getElementById("preloader");
  const header = document.getElementById("siteHeader");
  const scrollBar = document.getElementById("scrollProgress");
  const toTopBtn = document.getElementById("toTopBtn");
  const menuToggle = document.getElementById("menuToggle");
  const menuClose = document.getElementById("menuClose");
  const mobileDrawer = document.getElementById("mobileDrawer");

  // 1. Preloader Curtain (once per session, fails open quickly)
  const finishLoad = () => {
    document.body.classList.add("loaded");
    if (preloader) preloader.classList.add("done");
    try { sessionStorage.setItem("lems-loaded", "1"); } catch (e) {}
  };

  let alreadySeen = false;
  try { alreadySeen = sessionStorage.getItem("lems-loaded") === "1"; } catch (e) {}

  if (alreadySeen || !preloader || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (preloader) preloader.style.display = "none";
    requestAnimationFrame(() => document.body.classList.add("loaded"));
  } else {
    setTimeout(finishLoad, 850);
  }

  // 2. Scroll Progress, Sticky Header, Back-to-Top & Scroll-Pinned Fullscreen Cinema Expansion
  const hxTrack = document.getElementById("heroTrack");
  const hxTop = document.querySelector(".hx__top");
  const hxStageWrap = document.querySelector(".hx__stage-wrap");
  const hxMedia = document.getElementById("hxMedia");
  const hxReveal = document.getElementById("hxReveal");
  const hxClients = document.querySelector(".hx__clients");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const lerp = (a, b, t) => a + (b - a) * t;

  const updateHeroExpansion = () => {
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar && docH > 0) {
      scrollBar.style.width = `${Math.min(100, (y / docH) * 100)}%`;
    }
    if (header) header.classList.toggle("scrolled", y > 24);
    if (toTopBtn) toTopBtn.classList.toggle("visible", y > 480);

    if (!hxTrack || !hxStageWrap || !hxMedia) return;

    const trackRect = hxTrack.getBoundingClientRect();
    const scrollable = Math.max(1, hxTrack.offsetHeight - window.innerHeight);
    const p = reduceMotion ? 0 : Math.max(0, Math.min(1, -trackRect.top / scrollable));

    const pastHero = trackRect.bottom <= window.innerHeight + 2;
    const gutter = window.innerWidth <= 640 ? 20 : Math.min(40, window.innerWidth * 0.032);
    const maxW = Math.min(1440, window.innerWidth);
    const startW = Math.min(window.innerWidth - gutter * 2, maxW - gutter * 2);
    const startL = (window.innerWidth - startW) / 2;
    const startT = hxStageWrap.getBoundingClientRect().top;
    const startH = Math.max(220, window.innerHeight - startT - 28);

    if (pastHero) {
      hxMedia.style.position = "absolute";
      hxMedia.style.left = "0px";
      hxMedia.style.top = "0px";
      hxMedia.style.width = "100%";
      hxMedia.style.height = "100%";
      hxMedia.style.borderRadius = "0px";
    } else {
      hxMedia.style.position = "fixed";
      hxMedia.style.left = `${lerp(startL, 0, p).toFixed(1)}px`;
      hxMedia.style.top = `${lerp(Math.max(0, startT), 0, p).toFixed(1)}px`;
      hxMedia.style.width = `${lerp(startW, window.innerWidth, p).toFixed(1)}px`;
      hxMedia.style.height = `${lerp(startH, window.innerHeight, p).toFixed(1)}px`;
      hxMedia.style.borderRadius = `${lerp(24, 0, p).toFixed(1)}px`;
      hxMedia.style.zIndex = p > 0.05 ? "92" : "5";
    }

    if (hxTop) {
      const topFade = Math.max(0, 1 - p * 2.2);
      hxTop.style.opacity = String(topFade);
      hxTop.style.transform = `translate3d(0, ${(-55 * Math.min(1, p * 2)).toFixed(1)}px, 0)`;
    }

    if (hxReveal) {
      const rev = Math.max(0, Math.min(1, (p - 0.38) / 0.45));
      hxReveal.style.opacity = String(rev);
      hxReveal.style.transform = `translate3d(0, ${((1 - rev) * 30).toFixed(1)}px, 0) scale(${lerp(0.94, 1, rev).toFixed(3)})`;
    }

    if (hxClients) {
      hxClients.style.opacity = String(Math.max(0, 1 - p * 1.8));
    }
  };

  const onScroll = () => requestAnimationFrame(updateHeroExpansion);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateHeroExpansion);
  updateHeroExpansion();

  if (toTopBtn) {
    toTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // 3. Mobile Drawer
  const setDrawer = (open) => {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  if (menuToggle) menuToggle.addEventListener("click", () => setDrawer(true));
  if (menuClose) menuClose.addEventListener("click", () => setDrawer(false));
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a").forEach((l) => l.addEventListener("click", () => setDrawer(false)));
  }

  // 4. Accessible Mega Dropdowns
  document.querySelectorAll(".nav-item.has-menu").forEach((item) => {
    const trigger = item.querySelector("button.nav-link");
    if (!trigger) return;
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const open = item.classList.contains("open");
      document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
      if (!open) item.classList.add("open");
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-item.has-menu")) {
      document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
    }
  });

  // 5. Scroll-Pinned Clip-Path Showcase Switcher
  const swSection = document.getElementById("work");
  const swRows = document.querySelectorAll(".sw__row");
  const swImgs = document.querySelectorAll(".sw__preview img");
  const swLabel = document.getElementById("swActiveLabel");
  const swCount = document.getElementById("swActiveCount");
  const swProgressFill = document.getElementById("swProgressFill");
  let activeSwIndex = 0;

  const activateShowcase = (index, progressPct) => {
    const safeIdx = Math.max(0, Math.min(swRows.length - 1, index));
    if (safeIdx !== activeSwIndex || progressPct !== undefined) {
      activeSwIndex = safeIdx;
      swRows.forEach((r, i) => r.classList.toggle("is-active", i === safeIdx));
      swImgs.forEach((img, i) => img.classList.toggle("is-on", i === safeIdx));
      const activeRow = swRows[safeIdx];
      if (activeRow && swLabel) swLabel.textContent = activeRow.dataset.label || "";
      if (swCount) swCount.textContent = `0${safeIdx + 1} / 0${swRows.length}`;
    }
    if (swProgressFill) {
      const pct = progressPct !== undefined ? progressPct : ((safeIdx + 1) / swRows.length) * 100;
      swProgressFill.style.width = `${Math.max(100 / swRows.length, Math.min(100, pct))}%`;
    }
  };

  const updateShowcaseOnScroll = () => {
    if (!swSection || window.innerWidth <= 960 || swRows.length === 0) return;
    const rect = swSection.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;
    const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    const idx = Math.min(swRows.length - 1, Math.floor(progress * swRows.length));
    activateShowcase(idx, progress * 100);
  };

  if (swSection) {
    window.addEventListener("scroll", updateShowcaseOnScroll, { passive: true });
    updateShowcaseOnScroll();
  }

  swRows.forEach((row, idx) => {
    row.addEventListener("mouseenter", () => activateShowcase(idx));
    row.addEventListener("focus", () => activateShowcase(idx));
    row.addEventListener("click", (e) => {
      if (window.innerWidth <= 960 && !row.classList.contains("is-active")) {
        e.preventDefault();
        activateShowcase(idx);
      }
    });
  });

  // 6. Expanding Services Accordion
  const accCols = document.querySelectorAll(".acc__col");
  accCols.forEach((col) => {
    col.addEventListener("click", () => {
      accCols.forEach((c) => c.classList.remove("is-open"));
      col.classList.add("is-open");
    });
    col.addEventListener("mouseenter", () => {
      if (window.innerWidth > 960) {
        accCols.forEach((c) => c.classList.remove("is-open"));
        col.classList.add("is-open");
      }
    });
  });

  // 7. Expanding Industries Gallery
  const xrCards = document.querySelectorAll(".xr__card");
  const openXrCard = (target) => {
    xrCards.forEach((card) => {
      const isOpen = card === target;
      card.classList.toggle("is-open", isOpen);
      const btn = card.querySelector(".xr__tab");
      if (btn) btn.setAttribute("aria-expanded", String(isOpen));
    });
  };
  xrCards.forEach((card) => {
    const tab = card.querySelector(".xr__tab");
    if (tab) tab.addEventListener("click", () => openXrCard(card));
    card.addEventListener("mouseenter", () => {
      if (window.innerWidth > 960) openXrCard(card);
    });
  });

  // 8. Interactive Testimonial Slider
  const tmSlides = document.querySelectorAll(".tm-slide");
  const tmDots = document.querySelectorAll(".tm-dot");
  const tmPrev = document.getElementById("tmPrev");
  const tmNext = document.getElementById("tmNext");
  let tmIdx = 0;

  const setSlide = (i) => {
    if (tmSlides.length === 0) return;
    tmIdx = (i + tmSlides.length) % tmSlides.length;
    tmSlides.forEach((s, idx) => s.classList.toggle("is-active", idx === tmIdx));
    tmDots.forEach((d, idx) => d.classList.toggle("is-active", idx === tmIdx));
  };

  tmDots.forEach((dot, idx) => dot.addEventListener("click", () => setSlide(idx)));
  if (tmPrev) tmPrev.addEventListener("click", () => setSlide(tmIdx - 1));
  if (tmNext) tmNext.addEventListener("click", () => setSlide(tmIdx + 1));

  if (tmSlides.length > 0) {
    let tmTimer = setInterval(() => setSlide(tmIdx + 1), 7000);
    const tmStage = document.querySelector(".tm-stage");
    if (tmStage) {
      tmStage.addEventListener("mouseenter", () => clearInterval(tmTimer));
      tmStage.addEventListener("mouseleave", () => {
        tmTimer = setInterval(() => setSlide(tmIdx + 1), 7000);
      });
    }
  }

  // 9. Scroll Reveals & Animated Number Count-Ups
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target || "0");
    const suffix = el.dataset.suffix || "";
    const decimals = (el.dataset.target || "").includes(".") ? 1 : 0;
    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = (target * eased).toFixed(decimals);
      el.textContent = `${val}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const reveals = document.querySelectorAll(".reveal");
  const counters = document.querySelectorAll(".stat-num[data-target]");

  if ("IntersectionObserver" in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => revObs.observe(el));

    const cntObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            cntObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cntObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // 10. Hero Reel Modal
  const reelOpen = document.getElementById("reelOpen");
  const reelClose = document.getElementById("reelClose");
  const reelModal = document.getElementById("reelModal");
  const reelVideo = document.getElementById("reelVideo");

  const setReel = (open) => {
    if (!reelModal) return;
    reelModal.classList.toggle("open", open);
    reelModal.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (reelVideo) {
      if (open) { reelVideo.currentTime = 0; reelVideo.play().catch(() => {}); }
      else { reelVideo.pause(); }
    }
  };
  if (reelOpen) reelOpen.addEventListener("click", () => setReel(true));
  if (reelClose) reelClose.addEventListener("click", () => setReel(false));
  if (reelModal) reelModal.addEventListener("click", (e) => { if (e.target === reelModal) setReel(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setReel(false); });

  // 11. Split-Shutter Threshold Pre-Footer (Scroll + Range + Direct Drag)
  const thSection = document.querySelector(".th");
  const thStage = document.querySelector("[data-th-stage]");
  const thPortal = document.querySelector(".th__portal");
  const thRange = document.querySelector("[data-th-range]");
  let manualOverride = false;
  let dragging = false;

  const setThreshold = (val) => {
    if (!thStage) return;
    const clamped = Math.max(0, Math.min(1, val));
    thStage.style.setProperty("--o", clamped.toFixed(3));
    if (thRange && document.activeElement !== thRange) {
      thRange.value = clamped.toFixed(2);
    }
  };

  if (thRange) {
    thRange.addEventListener("input", () => {
      manualOverride = true;
      setThreshold(parseFloat(thRange.value));
    });
    thRange.addEventListener("change", () => {
      setTimeout(() => { manualOverride = false; }, 1200);
    });
  }

  if (thPortal) {
    const startDrag = (clientX) => {
      dragging = true;
      manualOverride = true;
      const startX = clientX;
      const startO = parseFloat(getComputedStyle(thStage).getPropertyValue("--o")) || 0;
      const onMove = (x) => {
        if (!dragging) return;
        const delta = Math.abs(x - startX) / (window.innerWidth * 0.42);
        const dir = x >= startX ? 1 : -1;
        setThreshold(startO + dir * delta);
      };
      const mouseMove = (ev) => onMove(ev.clientX);
      const touchMove = (ev) => { if (ev.touches[0]) onMove(ev.touches[0].clientX); };
      const endDrag = () => {
        dragging = false;
        window.removeEventListener("mousemove", mouseMove);
        window.removeEventListener("touchmove", touchMove);
        window.removeEventListener("mouseup", endDrag);
        window.removeEventListener("touchend", endDrag);
        setTimeout(() => { manualOverride = false; }, 1500);
      };
      window.addEventListener("mousemove", mouseMove);
      window.addEventListener("touchmove", touchMove, { passive: true });
      window.addEventListener("mouseup", endDrag);
      window.addEventListener("touchend", endDrag);
    };
    thPortal.addEventListener("mousedown", (e) => startDrag(e.clientX));
    thPortal.addEventListener("touchstart", (e) => { if (e.touches[0]) startDrag(e.touches[0].clientX); }, { passive: true });
  }

  const updateThresholdScroll = () => {
    if (!thSection || manualOverride) return;
    const rect = thSection.getBoundingClientRect();
    const scrollable = rect.height - window.innerHeight;
    if (scrollable <= 0) return;
    setThreshold(-rect.top / scrollable);
  };
  if (thSection) {
    window.addEventListener("scroll", updateThresholdScroll, { passive: true });
    updateThresholdScroll();
  }

  // 12. Sub-Page Filter Pills & Contact Form Handler
  document.querySelectorAll("[data-filter-group]").forEach((bar) => {
    const group = bar.dataset.filterGroup;
    const pills = bar.querySelectorAll(".filter-pill");
    const items = document.querySelectorAll(`[data-filter-item="${group}"]`);
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const val = pill.dataset.filter;
        pills.forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");
        items.forEach((el) => {
          const cat = el.dataset.cat || "";
          el.style.display = val === "all" || cat === val ? "" : "none";
        });
      });
    });
  });

  const contactForm = document.getElementById("contactForm");
  const contactMsg = document.getElementById("contactMsg");
  if (contactForm && contactMsg) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = contactForm.querySelector("#c-name")?.value.trim() || "there";
      contactMsg.textContent = `Thanks, ${name}. We have received your message and will reply within one business day.`;
      contactMsg.classList.add("show");
      contactForm.reset();
    });
  }

  // 13. Company Page Scroll-Pinned Story Sequence (01 / 05)
  const storyPin = document.getElementById("storyPin");
  const storySlides = document.querySelectorAll(".story__slide");
  const storyNum = document.getElementById("storyNum");
  const storyBarFill = document.getElementById("storyBarFill");
  let activeStoryIdx = 0;

  const updateStoryScroll = () => {
    if (!storyPin || storySlides.length === 0) return;
    const rect = storyPin.getBoundingClientRect();
    const scrollable = Math.max(1, storyPin.offsetHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, -rect.top / scrollable));
    const idx = Math.min(storySlides.length - 1, Math.floor(p * storySlides.length));
    if (idx !== activeStoryIdx) {
      activeStoryIdx = idx;
      storySlides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      if (storyNum) storyNum.textContent = `0${idx + 1}`;
    }
    if (storyBarFill) {
      storyBarFill.style.width = `${Math.max(20, Math.min(100, p * 100))}%`;
    }
  };
  if (storyPin) {
    window.addEventListener("scroll", updateStoryScroll, { passive: true });
    updateStoryScroll();
  }

  // 14. Reference Contact / Start a Project Form + Live Office Clocks
  const clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length > 0) {
    const updateClocks = () => {
      const now = new Date();
      clocks.forEach((el) => {
        const tz = el.getAttribute("data-clock");
        try {
          el.textContent = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: tz,
          }).format(now);
        } catch {
          el.textContent = "--:--";
        }
      });
    };
    updateClocks();
    setInterval(updateClocks, 15000);
  }

  const cform = document.querySelector("[data-cform]");
  if (cform) {
    const statusEl = cform.querySelector("[data-status]");
    const doneEl = cform.querySelector("[data-done]");
    const doneNote = cform.querySelector("[data-done-note]");
    const sendBtn = cform.querySelector(".cf__send");

    // Pre-fill hidden source tracking fields if present
    const setHidden = (name, val) => {
      const input = cform.querySelector(`[name="${name}"]`);
      if (input && val) input.value = val;
    };
    const params = new URLSearchParams(window.location.search);
    setHidden("source_page", document.referrer || window.location.pathname);
    setHidden("landing_page", window.location.href);
    setHidden("referrer", document.referrer);
    setHidden("utm_source", params.get("utm_source"));
    setHidden("utm_medium", params.get("utm_medium"));
    setHidden("utm_campaign", params.get("utm_campaign"));

    const presetMap = {
      proposal: "Tender/RFP opportunities",
      partnership: "Partnership opportunities",
      product: "Existing product enquiries",
      government: "Government/public-sector projects",
    };
    const presetVal = presetMap[params.get("enquiry") || ""];
    const enquirySel = cform.querySelector('[name="enquiry"]');
    if (presetVal && enquirySel) enquirySel.value = presetVal;

    const validateField = (field) => {
      const invalid =
        field.type === "checkbox"
          ? !field.checked
          : !field.checkValidity() || !String(field.value || "").trim();
      field.setAttribute("aria-invalid", String(invalid));
      const err = cform.querySelector(`[data-err="${field.name}"]`);
      if (err) err.classList.toggle("is-on", invalid);
      return !invalid;
    };

    cform.querySelectorAll("[required]").forEach((field) => {
      const ev = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "blur";
      field.addEventListener(ev, () => {
        if (field.getAttribute("aria-invalid") !== null) validateField(field);
      });
    });

    cform.addEventListener("submit", async (e) => {
      e.preventDefault();
      const firstInvalid = Array.from(cform.querySelectorAll("[required]")).find((f) => !validateField(f));
      if (firstInvalid) {
        if (statusEl) statusEl.textContent = "A few details are missing.";
        firstInvalid.focus();
        return;
      }
      if (statusEl) statusEl.textContent = "";
      const originalBtnText = sendBtn ? sendBtn.textContent : "";
      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.textContent = "Sending…";
      }

      const fd = new FormData(cform);
      const data = Object.fromEntries(
        Array.from(fd.entries())
          .filter(([k]) => k !== "consent")
          .map(([k, v]) => [k, String(v)])
      );
      const endpoint = (cform.getAttribute("data-endpoint") || "").trim();
      const to = cform.getAttribute("data-to") || "ile.achimugu@gmail.com";
      const subject = `New enquiry — ${data.enquiry || "Project"} — ${data.organisation || data.name || ""}`;

      let sent = false;
      if (endpoint && !endpoint.includes("YOUR_FORM_ID")) {
        if (window.location.protocol === "file:") {
          if (statusEl) {
            statusEl.textContent = "FormSubmit only works over http:// or https:// (not file://). Upload the site to test, or email hi@lemstechnologies.com.ng.";
          }
          if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.textContent = originalBtnText;
          }
          return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        try {
          // Use FormData (no JSON Content-Type) to avoid CORS preflight hangs
          const postData = new FormData();
          Object.entries(data).forEach(([k, v]) => postData.append(k, v));
          postData.append("_replyto", data.email || "");
          postData.append("_subject", subject);
          postData.append("_template", "table");
          postData.append("_captcha", "false");

          const res = await fetch(endpoint, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: postData,
            signal: controller.signal,
          });
          clearTimeout(timer);
          const result = await res.json().catch(() => ({}));
          const okFlag = result.success === undefined ? res.ok : String(result.success) !== "false";
          sent = res.ok && okFlag;
          if (!sent) {
            if (statusEl) {
              statusEl.textContent =
                result.message ||
                result.error ||
                "Could not send right now. Please try again or email hi@lemstechnologies.com.ng.";
            }
          }
        } catch (err) {
          clearTimeout(timer);
          if (statusEl) {
            statusEl.textContent =
              err && err.name === "AbortError"
                ? "Request timed out. Check your connection or email hi@lemstechnologies.com.ng."
                : "Network error. Please try again or email hi@lemstechnologies.com.ng.";
          }
        }
        if (!sent) {
          if (sendBtn) {
            sendBtn.disabled = false;
            sendBtn.textContent = originalBtnText;
          }
          return;
        }
      } else {
        // Fallback while Formspree Form ID is not yet set
        const labels = {
          name: "Name",
          organisation: "Organisation",
          email: "Email",
          phone: "Phone",
          country: "Country",
          sector: "Sector",
          enquiry: "Enquiry",
          budget: "Budget",
          timeline: "Timeline",
          method: "Preferred contact",
          source_page: "Sent from",
          landing_page: "First page",
          referrer: "Referrer",
          utm_source: "UTM source",
          utm_medium: "UTM medium",
          utm_campaign: "UTM campaign",
        };
        const lines = Object.entries(labels)
          .filter(([k]) => data[k])
          .map(([k, label]) => `${label}: ${data[k]}`);
        const body = [...lines, "", data.message || ""].join("\n");
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }

      if (doneNote) {
        doneNote.textContent = sent
          ? "Thank you. Your project brief has been delivered to our team and we’ll reply within one business day."
          : `Your email app should have opened with your message filled in — just press send. If it didn't, write to hi@lemstechnologies.com.ng or book a discovery call.`;
      }
      Array.from(cform.children).forEach((child) => {
        if (child !== doneEl) child.hidden = true;
      });
      if (doneEl) {
        doneEl.hidden = false;
        doneEl.focus();
      }
    });
  }

  // 15. Live Blog / Latest Updates Sync (Homepage 3 cards + /insights)
  const liveNewsGrid = document.getElementById("liveNewsGrid");
  const liveInsightsGrid = document.getElementById("liveInsightsGrid");
  if (liveNewsGrid || liveInsightsGrid) {
    const renderPublicPosts = (posts) => {
      if (!Array.isArray(posts) || posts.length === 0) return;
      const published = posts.filter((p) => p && p.published !== false);
      if (published.length === 0) return;

      const cardHtml = (p, withFilter) => {
        const cat = String(p.category || "Engineering");
        const articleUrl = `/article?id=${encodeURIComponent(p.id || "")}`;
        const href = p.linkUrl || articleUrl;
        const isExt = /^https?:\/\//i.test(href);
        const img = p.image || "images/site/news-1.jpg";
        const filterAttrs = withFilter ? ` data-filter-item="insights" data-cat="${cat.toLowerCase()}"` : "";
        return `
          <article class="news-card"${filterAttrs}>
            <a href="${articleUrl}" class="news-card__media" style="display:block;"><img src="${img}" alt="${p.title || "Lems update"}" /></a>
            <div class="news-card__body">
              <div class="news-card__meta mono"><span class="cat">${cat}</span><span>${p.dateLabel || ""}</span></div>
              <h3><a href="${articleUrl}">${p.title || ""}</a></h3>
              <p>${p.excerpt || ""}</p>
              <a href="${href}"${isExt ? ' target="_blank" rel="noopener"' : ""} class="news-card__link hover-line">${p.linkLabel || "Read article →"}</a>
            </div>
          </article>`;
      };

      if (liveNewsGrid) {
        const featured = published.filter((p) => p.featured);
        const top3 = (featured.length > 0 ? featured : published).slice(0, 3);
        liveNewsGrid.innerHTML = top3.map((p) => cardHtml(p, false)).join("");
      }
      if (liveInsightsGrid) {
        liveInsightsGrid.innerHTML = published.map((p) => cardHtml(p, true)).join("");
      }
    };

    try {
      const cached = localStorage.getItem("lems_public_blog_posts");
      if (cached) renderPublicPosts(JSON.parse(cached));
    } catch {
      // ignore storage errors
    }

    // If Firebase public config is attached on main site, fetch live posts
    if (window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.db) {
      window.LemsConfig.db
        .collection("publicContent")
        .doc("blogPosts")
        .get()
        .then((snap) => {
          if (snap.exists && snap.data() && Array.isArray(snap.data().posts)) {
            renderPublicPosts(snap.data().posts);
          }
        })
        .catch(() => {});
    }
  }
});
