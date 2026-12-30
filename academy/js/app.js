(function () {
  const A = window.LemsAcademy;
  let db = A.load();
  let user = A.getSession();
  if (!user && new URLSearchParams(location.search).get("demo") === "student") {
    A.setSession("u_chinedu");
    user = A.getSession() || db.users.find((u) => u.id === "u_chinedu") || db.users.find((u) => u.role === "student");
  }
  if (!user) {
    location.href = "auth.html?mode=login";
    return;
  }

  let activePane = "today";
  let activeChannel = "daily-challenge";
  let winsFilter = "all";
  let currentLessonId = null;
  let searchQuery = "";
  let pendingUnlockCourseId = null;
  let checkedInToday = true;

  const channelMeta = {
    "general": "Open discussion, tool tips, and introductions.",
    "announcement": "Official cohort updates and Saturday live session links.",
    "showcase": "Share screenshots or Loom links of workflows you built.",
    "help-desk": "Stuck on n8n, Make, or WhatsApp API? Ask here.",
    "youtube-ai": "Faceless channels, scripts, thumbnails, and RPM talk.",
    "daily-check-in": "Post what you are building today to stay accountable.",
    "daily-challenge": "Ship today's automation challenge and share your proof for +50 XP.",
    "wins-chat": "Celebrate clients, replies, and shipped automations.",
    "outreach": "Get feedback on cold DMs, proposals, and client demos."
  };

  const lockSvg = `<svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>`;
  const upSvg = `<svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z"/></svg>`;
  const chevSvg = `<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>`;
  const checkCircleSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" stroke-linejoin="round" d="M8.5 12.2l2.3 2.3 4.7-5"/></svg>`;
  const playOutlineSvg = `<svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linejoin="round" d="M7 5l11 7-11 7V5z"/></svg>`;
  const playFillSvg = `<svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7V5z"/></svg>`;

  const refresh = () => {
    db = A.load();
    user = db.users.find((u) => u.id === user.id) || user;
  };

  if (user.role === "admin") document.getElementById("adminLink").style.display = "flex";
  document.getElementById("logoutBtn").addEventListener("click", () => { A.setSession(null); location.href = "auth.html?mode=login"; });

  const shell = document.getElementById("shell");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("backdrop");
  document.getElementById("mobileBtn").addEventListener("click", () => { sidebar.classList.add("open"); backdrop.classList.add("open"); });
  backdrop.addEventListener("click", () => { sidebar.classList.remove("open"); backdrop.classList.remove("open"); });
  window.closeModal = (id) => document.getElementById(id)?.classList.remove("open");

  const getTotals = () => {
    const unlocked = db.courses.filter((c) => A.hasCourseAccess(user, c.id, db));
    const totalEps = unlocked.reduce((s, c) => s + (c.lessons || []).length, 0);
    const doneSet = new Set(user.completedLessons || []);
    const doneEps = unlocked.reduce((s, c) => s + (c.lessons || []).filter((l) => doneSet.has(l.id)).length, 0);
    const pct = totalEps ? Math.round((doneEps / totalEps) * 100) : 0;
    return { unlocked, totalEps, doneEps, pct };
  };

  const formatTodayDate = () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  document.getElementById("globalSearch").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderCoursesOverview();
  });

  window.switchPane = (id) => {
    activePane = id;
    document.querySelectorAll(".pane").forEach((p) => p.classList.remove("active"));
    document.getElementById("pane-" + id)?.classList.add("active");
    document.querySelectorAll(".sb-item[data-pane]").forEach((b) => b.classList.toggle("active", b.dataset.pane === id));
    shell.classList.toggle("in-community", id === "community");
    document.getElementById("searchWrap").style.display = id === "courses" ? "flex" : "none";
    sidebar.classList.remove("open");
    backdrop.classList.remove("open");

    const topTitle = document.getElementById("topTitle");
    if (id === "today") topTitle.textContent = "Today";
    else if (id === "courses") { topTitle.textContent = "Courses"; showCoursesOverview(); }
    else if (id === "leads") topTitle.textContent = "Client leads";
    else if (id === "community") topTitle.textContent = `# ${activeChannel}`;
    else if (id === "wins") topTitle.textContent = "Wins";
    else if (id === "leaderboard") topTitle.textContent = "Leaderboard";

    renderAll();
  };

  document.querySelectorAll(".sb-item[data-pane]").forEach((b) => b.addEventListener("click", () => switchPane(b.dataset.pane)));

  window.openCommunityChannel = (ch) => {
    activeChannel = ch;
    document.querySelectorAll(".ch-btn").forEach((b) => b.classList.toggle("active", b.dataset.ch === ch));
    switchPane("community");
  };

  document.querySelectorAll(".ch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeChannel = btn.dataset.ch;
      document.querySelectorAll(".ch-btn").forEach((b) => b.classList.toggle("active", b.dataset.ch === activeChannel));
      document.getElementById("topTitle").textContent = `# ${activeChannel}`;
      renderCommunity();
    });
  });

  document.getElementById("checkInBtn").addEventListener("click", () => {
    if (checkedInToday) {
      A.showToast("Already checked in today.");
      return;
    }
    checkedInToday = true;
    const fresh = A.load();
    const u = fresh.users.find((x) => x.id === user.id);
    if (u) { u.streak = (u.streak || 0) + 1; u.xp = (u.xp || 0) + 15; }
    A.save(fresh);
    refresh();
    A.showToast("Checked in (+15 XP)");
    renderToday();
  });

  const playToggle = document.getElementById("playToggle");
  if (playToggle) {
    playToggle.addEventListener("click", () => {
      const paused = document.getElementById("waveAnim").classList.toggle("paused");
      playToggle.textContent = paused ? "▶" : "❚❚";
    });
  }

  function courseCardHtml(c) {
    const isOpen = A.hasCourseAccess(user, c.id, db);
    const prog = A.getCourseProgress(user, c);
    let topClass = "locked";
    let badgeHtml = `<span class="badge muted">Locked</span>`;
    let lockIconHtml = `<span class="crs-lock-ic" aria-hidden="true">${lockSvg}</span>`;
    let actionTxt = "Start";
    if (isOpen && prog.pct === 100) {
      topClass = "done";
      badgeHtml = `<span class="badge mint">Completed</span>`;
      lockIconHtml = "";
      actionTxt = "Review";
    } else if (isOpen && prog.done > 0) {
      topClass = "active";
      badgeHtml = `<span class="badge blue">In progress</span>`;
      lockIconHtml = "";
      actionTxt = "Resume";
    } else if (isOpen) {
      badgeHtml = `<span class="badge">Unlocked</span>`;
      lockIconHtml = "";
      actionTxt = "Start";
    }

    return `
      <div class="crs-card ${isOpen ? "" : "is-locked"}" onclick="${isOpen ? `openCourseView('${A.escapeHtml(c.id)}')` : `openUnlock('${A.escapeHtml(c.id)}')`}">
        <div class="crs-top ${topClass}">
          <div class="crs-top-row">${badgeHtml}${lockIconHtml}</div>
          <span class="crs-cat">${A.escapeHtml(c.category || "Automation")}</span>
        </div>
        <div class="crs-body">
          <h4>${A.escapeHtml(c.title)}</h4>
          <p>${A.escapeHtml(c.summary)}</p>
          ${isOpen
            ? `<div class="prog-bar"><span style="width:${prog.pct}%"></span></div>
               <div class="crs-foot">
                 <span>${prog.done} of ${prog.total} done</span>
                 <strong style="color:var(--blue);">${actionTxt} →</strong>
               </div>`
            : `<div class="crs-foot" style="padding-top:0.65rem; border-top:1px solid var(--line-soft); margin-top:auto;">
                 <span>${(c.lessons || []).length} episodes</span>
                 <span class="crs-lock-link">Upgrade · ${A.formatNGN(c.price)}</span>
               </div>`
          }
        </div>
      </div>
    `;
  }

  function renderToday() {
    const first = (user.name || "Builder").split(" ")[0];
    const plan = db.plans.find((p) => p.id === user.planId);
    const planName = user.role === "admin" ? "Admin Access" : (plan ? plan.name : "Member");
    const { unlocked, totalEps, doneEps, pct } = getTotals();

    document.getElementById("todayDateLabel").textContent = formatTodayDate();
    document.getElementById("greetTitle").textContent = `Good morning, ${first}`;
    document.getElementById("sbName").textContent = user.name;
    document.getElementById("sbAvatar").textContent = A.initials(user.name);
    document.getElementById("sbPlan").textContent = planName;
    document.getElementById("topXpPill").textContent = `${user.xp || 0} XP`;
    document.getElementById("streakText").textContent = `${user.streak || 1} day streak`;
    document.getElementById("heroProgBar").style.width = `${pct}%`;
    document.getElementById("heroProgText").textContent = `${doneEps} of ${totalEps} episodes completed (${pct}%)`;

    const days = ["T", "F", "S", "S", "M", "T", "W"];
    document.getElementById("daysRow").innerHTML = days.map((d, i) => `
      <div class="day-item ${i === 6 ? "today" : ""}">
        <div class="day-dot ${i >= 2 ? "done" : ""}">${i >= 2 ? "✓" : ""}</div>
        <span>${d}</span>
      </div>
    `).join("");

    const nextCourse = unlocked.find((c) => A.getCourseProgress(user, c).pct < 100) || unlocked[0];
    const resumeBtn = document.getElementById("heroResumeBtn");
    const contBox = document.getElementById("todayContinueBox");
    if (nextCourse) {
      const prog = A.getCourseProgress(user, nextCourse);
      const nextEp = (nextCourse.lessons || []).find((l) => !(user.completedLessons || []).includes(l.id)) || nextCourse.lessons[0];
      document.getElementById("nextLessonMeta").textContent = `Up next: ${nextEp ? nextEp.title : nextCourse.title} · ${nextCourse.title}`;
      resumeBtn.onclick = () => openPlayer(nextCourse.id, nextEp ? nextEp.id : nextCourse.lessons[0].id);
      contBox.innerHTML = `
        <div class="continue-card" style="margin-bottom:1.25rem;" onclick="openPlayer('${A.escapeHtml(nextCourse.id)}','${A.escapeHtml(nextEp ? nextEp.id : "")}')">
          <div class="vid-thumb">
            <div class="play-circle">▶</div>
            <span class="dur-tag">${A.escapeHtml((nextEp && nextEp.duration) || "15 min")}</span>
          </div>
          <div style="flex:1; min-width:0;">
            <div style="font-size:0.74rem; color:var(--blue); font-weight:600; margin-bottom:2px;">${A.escapeHtml(nextCourse.title)} · ${A.escapeHtml((nextEp && nextEp.module) || "Module 1")}</div>
            <strong style="font-family:var(--font-display); font-size:1.05rem; color:var(--navy-deep); display:block;">${A.escapeHtml(nextEp ? nextEp.title : nextCourse.title)}</strong>
            <div class="prog-bar"><span style="width:${prog.pct}%"></span></div>
            <div style="font-size:0.74rem; color:var(--ink-3); margin-top:0.35rem;">${prog.done} of ${prog.total} episodes completed (${prog.pct}%)</div>
          </div>
        </div>
      `;
    } else {
      document.getElementById("nextLessonMeta").textContent = "Choose a plan to unlock your first course.";
      resumeBtn.textContent = "View plans →";
      resumeBtn.onclick = () => { location.href = "plans.html"; };
      contBox.innerHTML = `<div class="card" style="margin-bottom:1.25rem;">No courses unlocked yet. <a href="plans.html" style="color:var(--blue); font-weight:600;">Choose a plan →</a></div>`;
    }

    // Completion ring
    const circ = 182;
    document.getElementById("ringArc").setAttribute("stroke-dashoffset", String(circ - (circ * pct) / 100));
    document.getElementById("ringPct").textContent = `${pct}%`;
    document.getElementById("ringSub").textContent = `${doneEps} of ${totalEps} episodes`;
    document.getElementById("ringCourses").textContent = `${unlocked.length} of ${db.courses.length} courses unlocked`;
    document.getElementById("ringTitle").textContent = pct >= 100 ? "All caught up" : pct >= 50 ? "Strong pace" : "Keep building";

    // Single latest win spotlight in right rail
    const latestWin = db.wins[0];
    document.getElementById("todayWinCard").innerHTML = latestWin ? `
      <div class="focus-head" style="margin-bottom:0.45rem;">
        <span class="focus-label">Latest win</span>
        <button type="button" onclick="switchPane('wins')" style="background:none;border:0;color:var(--blue);font-size:0.76rem;font-weight:600;cursor:pointer;">All wins</button>
      </div>
      <div style="display:flex;align-items:center;gap:0.45rem;margin-bottom:0.25rem;">
        <strong style="font-size:0.86rem;color:var(--navy-deep);">${A.escapeHtml(latestWin.author)}</strong>
        <span class="badge mint" style="font-size:0.58rem;padding:0.1rem 0.45rem;">Verified</span>
      </div>
      <p style="font-size:0.81rem;color:var(--ink-2);line-height:1.48;">${A.escapeHtml((latestWin.title ? latestWin.title + " — " : "") + (latestWin.body || ""))}</p>
    ` : "";

    document.getElementById("chTitle").textContent = db.dailyChallenge.title;
    document.getElementById("chSub").textContent = db.dailyChallenge.description;

    // Quick access counts
    const openLeads = (db.leads || []).length;
    const completedCourses = unlocked.filter((c) => A.getCourseProgress(user, c).pct === 100);
    document.getElementById("quickLeadsSub").textContent = `${openLeads} open opportunit${openLeads === 1 ? "y" : "ies"}`;
    document.getElementById("quickCertSub").textContent = completedCourses.length
      ? `${completedCourses.length} ready to view`
      : "Complete a course to unlock";
  }

  function renderCoursesOverview() {
    const matches = (c) => {
      if (!searchQuery) return true;
      const inCourse = (c.title + " " + c.summary + " " + c.category).toLowerCase().includes(searchQuery);
      const inEp = (c.lessons || []).some((l) => l.title.toLowerCase().includes(searchQuery));
      return inCourse || inEp;
    };

    const unlockedList = db.courses.filter((c) => A.hasCourseAccess(user, c.id, db) && matches(c));
    const lockedList = db.courses.filter((c) => !A.hasCourseAccess(user, c.id, db) && matches(c));
    const { totalEps, doneEps } = getTotals();

    document.getElementById("coursesMeta").textContent = `${unlockedList.length} unlocked · ${doneEps} of ${totalEps} episodes completed.`;
    document.getElementById("unlockedGrid").innerHTML = unlockedList.length
      ? unlockedList.map(courseCardHtml).join("")
      : `<div class="card" style="grid-column:1/-1; color:var(--ink-3);">No matching courses.</div>`;

    const lockedSec = document.getElementById("lockedSection");
    lockedSec.style.display = lockedList.length ? "block" : "none";
    document.getElementById("lockedGrid").innerHTML = lockedList.map(courseCardHtml).join("");
  }

  window.showCoursesOverview = () => {
    document.getElementById("coursesOverview").style.display = "block";
    document.getElementById("courseDetail").style.display = "none";
    document.getElementById("episodePlayer").style.display = "none";
  };

  window.toggleModule = (btn) => {
    btn.closest(".module-box")?.classList.toggle("collapsed");
  };

  window.openCourseView = (courseId) => {
    const c = db.courses.find((x) => x.id === courseId);
    if (!c) return;
    if (activePane !== "courses") switchPane("courses");
    document.getElementById("coursesOverview").style.display = "none";
    document.getElementById("episodePlayer").style.display = "none";
    document.getElementById("courseDetail").style.display = "block";

    const done = new Set(user.completedLessons || []);
    const firstUndoneId = ((c.lessons || []).find((x) => !done.has(x.id)) || {}).id;
    const totalMins = (c.lessons || []).reduce((sum, l) => sum + (parseInt(l.duration, 10) || 0), 0);

    const prog = A.getCourseProgress(user, c);
    document.getElementById("cdTitle").textContent = c.title;
    document.getElementById("cdSub").textContent = c.summary;
    document.getElementById("cdCount").textContent = `${c.lessons.length} episodes · ${totalMins ? totalMins + " min" : c.duration}`;
    const certBtn = document.getElementById("cdCertBtn");
    if (certBtn) {
      certBtn.style.display = prog.pct === 100 ? "inline-flex" : "none";
      certBtn.onclick = () => openCertificate(c.id);
    }

    const groups = [];
    const map = new Map();
    (c.lessons || []).forEach((l) => {
      const mName = l.module || `${c.category || "Course"} Module`;
      if (!map.has(mName)) {
        const g = { name: mName, lessons: [] };
        map.set(mName, g);
        groups.push(g);
      }
      map.get(mName).lessons.push(l);
    });

    document.getElementById("cdModules").innerHTML = groups.map((g) => {
      const modDone = g.lessons.filter((l) => done.has(l.id)).length;
      return `
        <div class="module-box">
          <button type="button" class="module-head" onclick="toggleModule(this)">
            <span>${A.escapeHtml(g.name)}</span>
            <span class="module-head-meta">
              <span>${modDone} of ${g.lessons.length} done</span>
              <span class="module-chev">${chevSvg}</span>
            </span>
          </button>
          <div class="module-body">
            ${g.lessons.map((l) => {
              const isDone = done.has(l.id);
              const isCurr = !isDone && l.id === firstUndoneId;
              const statusHtml = isDone
                ? `<span class="ep-status done">${checkCircleSvg}</span>`
                : isCurr
                  ? `<span class="ep-status curr">${playFillSvg}</span>`
                  : `<span class="ep-status">${playOutlineSvg}</span>`;
              return `
                <div class="ep-row ${isCurr ? "current" : ""}" onclick="openPlayer('${A.escapeHtml(c.id)}','${A.escapeHtml(l.id)}')">
                  <div class="ep-left">
                    ${statusHtml}
                    <span>${A.escapeHtml(l.title)}</span>
                  </div>
                  <span class="ep-dur">${A.escapeHtml(l.duration || "15 min")}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }).join("");
  };

  window.openPlayer = (courseId, lessonId) => {
    const c = db.courses.find((x) => x.id === courseId);
    if (!c) return;
    if (activePane !== "courses") switchPane("courses");
    const l = (c.lessons || []).find((x) => x.id === lessonId) || c.lessons[0];
    if (!l) return;

    document.getElementById("coursesOverview").style.display = "none";
    document.getElementById("courseDetail").style.display = "none";
    document.getElementById("episodePlayer").style.display = "block";
    document.getElementById("epBackBtn").onclick = () => openCourseView(courseId);

    const idx = c.lessons.findIndex((x) => x.id === l.id);
    const nextEp = c.lessons[idx + 1];
    const done = new Set(user.completedLessons || []);
    const isDone = done.has(l.id);

    currentLessonId = l.id;
    document.getElementById("plTitleOverlay").textContent = l.title;
    document.getElementById("plCrumb").textContent = `${l.module || c.title} · Episode ${idx + 1} of ${c.lessons.length}`;
    document.getElementById("plTitle").textContent = l.title;
    document.getElementById("plDesc").textContent = l.content || "";

    // Reset tabs to Overview & populate Resources + Notes
    document.querySelectorAll(".pl-tab").forEach((t) => t.classList.toggle("active", t.dataset.pltab === "overview"));
    document.getElementById("plTabOverview").style.display = "block";
    document.getElementById("plTabResources").style.display = "none";
    document.getElementById("plTabNotes").style.display = "none";

    document.getElementById("plTabResources").innerHTML = [
      { name: `${c.category || "Automation"} Workflow Blueprint`, meta: "n8n / Make JSON template" },
      { name: "Client Outreach & Proposal Kit", meta: "Editable PDF / Docs script" },
      { name: "Prompt Reference Sheet", meta: "Copy-paste system prompts" }
    ].map((r) => `
      <div class="res-row">
        <div><strong>${A.escapeHtml(r.name)}</strong><span>${A.escapeHtml(r.meta)}</span></div>
        <button type="button" class="btn btn-outline btn-sm" onclick="A_dlToast('${A.escapeHtml(r.name)}')">Download</button>
      </div>
    `).join("");

    const savedNote = (db.notes && db.notes[`${user.id}_${l.id}`]) || "";
    document.getElementById("lessonNoteInput").value = savedNote;
    const mb = document.getElementById("markCompleteBtn");
    mb.textContent = isDone ? "Completed" : `Mark complete (+${l.xp || 30} XP)`;
    mb.className = isDone ? "btn btn-mint btn-sm" : "btn btn-primary btn-sm";
    mb.onclick = () => {
      const fresh = A.load();
      const u = fresh.users.find((x) => x.id === user.id);
      if (!u) return;
      if (!Array.isArray(u.completedLessons)) u.completedLessons = [];
      if (u.completedLessons.includes(l.id)) {
        u.completedLessons = u.completedLessons.filter((id) => id !== l.id);
        u.xp = Math.max(0, (u.xp || 0) - (l.xp || 30));
      } else {
        u.completedLessons.push(l.id);
        u.xp = (u.xp || 0) + (l.xp || 30);
        A.showToast(`Completed (+${l.xp || 30} XP)`);
      }
      A.save(fresh);
      refresh();
      openPlayer(courseId, l.id);
    };

    const nextBtn = document.getElementById("nextEpBtn");
    if (nextEp) {
      nextBtn.style.display = "inline-flex";
      nextBtn.onclick = () => openPlayer(courseId, nextEp.id);
    } else {
      nextBtn.style.display = "none";
    }

    document.getElementById("plList").innerHTML = c.lessons.map((ep) => `
      <button type="button" class="ch-btn ${ep.id === l.id ? "active" : ""}" onclick="openPlayer('${A.escapeHtml(c.id)}','${A.escapeHtml(ep.id)}')">
        <span style="display:flex;align-items:center;gap:0.45rem;">
          <span style="color:${done.has(ep.id) ? "var(--mint-dark)" : (ep.id === l.id ? "var(--blue)" : "var(--ink-3)")};">${done.has(ep.id) ? "✓" : "›"}</span>
          <span>${A.escapeHtml(ep.title)}</span>
        </span>
      </button>
    `).join("");
  };

  window.openUnlock = (courseId) => {
    const c = db.courses.find((x) => x.id === courseId);
    if (!c) return;
    pendingUnlockCourseId = courseId;
    const bundle = (db.plans || []).find((p) => (p.courseIds || []).includes(courseId) && p.featured) || (db.plans || []).find((p) => (p.courseIds || []).includes(courseId));
    document.getElementById("umDesc").innerHTML = `
      <strong style="color:var(--navy-deep); font-size:1rem; display:block; margin-bottom:0.25rem;">${A.escapeHtml(c.title)}</strong>
      Unlock individually for <strong>${A.formatNGN(c.price)}</strong>${bundle ? `, or upgrade to <strong>${A.escapeHtml(bundle.name)}</strong> (${A.formatNGN(bundle.price)}) to unlock multiple courses together.` : "."}
    `;
    document.getElementById("unlockModal").classList.add("open");
  };

  document.getElementById("confirmUnlockBtn").addEventListener("click", () => {
    if (!pendingUnlockCourseId) return;
    const fresh = A.load();
    const u = fresh.users.find((x) => x.id === user.id);
    if (u) {
      if (!Array.isArray(u.unlockedCourseIds)) u.unlockedCourseIds = [];
      if (!u.unlockedCourseIds.includes(pendingUnlockCourseId)) u.unlockedCourseIds.push(pendingUnlockCourseId);
      A.save(fresh);
    }
    closeModal("unlockModal");
    A.showToast("Course unlocked.");
    refresh();
    renderAll();
  });

  function renderCommunity() {
    document.getElementById("commDesc").textContent = channelMeta[activeChannel] || "Builder chat & workflow feedback.";
    const feed = document.getElementById("commFeed");
    const msgs = db.messages.filter((m) => m.channel === activeChannel);
    feed.innerHTML = msgs.length ? msgs.map((m) => {
      const isMentor = m.role === "Mentor";
      return `
        <div class="msg">
          <div class="msg-av ${isMentor ? "mentor" : ""}">${A.initials(m.author)}</div>
          <div style="flex:1;">
            <div class="msg-head">
              <strong>${A.escapeHtml(m.author)}</strong>
              ${isMentor ? `<span class="badge dark" style="font-size:0.6rem;">Mentor</span>` : ""}
              <span class="time">${A.escapeHtml(m.time || "")}</span>
            </div>
            <div class="msg-body">${A.escapeHtml(m.text)}</div>
            <div class="react-row">
              <button type="button" class="react-pill" style="display:inline-flex;align-items:center;gap:0.35rem;" onclick="reactMsg('${A.escapeHtml(m.id)}')">${upSvg} ${m.likes || 1}</button>
            </div>
          </div>
        </div>
      `;
    }).join("") : `<div style="color:var(--ink-3); font-size:0.9rem; padding:1rem;">No messages in #${A.escapeHtml(activeChannel)} yet.</div>`;
    feed.scrollTop = feed.scrollHeight;
  }

  window.reactMsg = (id) => {
    const fresh = A.load();
    const m = fresh.messages.find((x) => x.id === id);
    if (m) m.likes = (m.likes || 1) + 1;
    A.save(fresh);
    refresh();
    renderCommunity();
  };

  document.getElementById("commForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("commInput");
    const text = inp.value.trim();
    if (!text) return;
    const fresh = A.load();
    fresh.messages.push({
      id: "m_" + Date.now(),
      channel: activeChannel,
      author: user.name,
      role: user.role === "admin" ? "Mentor" : "Student",
      text,
      likes: 1,
      time: "just now"
    });
    if (activeChannel === "daily-challenge") {
      const u = fresh.users.find((x) => x.id === user.id);
      if (u) u.xp = (u.xp || 0) + 50;
      A.showToast("Posted (+50 XP)");
    }
    A.save(fresh);
    inp.value = "";
    refresh();
    renderCommunity();
  });

  function renderWins() {
    const list = (db.wins || []).filter((w) => {
      if (winsFilter === "all") return true;
      const cat = w.category || w.badge || "Milestone";
      return cat === winsFilter;
    });

    document.getElementById("winsList").innerHTML = list.length ? list.map((w) => {
      const cat = w.category || w.badge || "Milestone";
      const isClient = cat === "Client win" || cat === "First Client";
      return `
        <article class="win-card">
          <div class="win-card-head">
            <div class="win-card-author">
              <div class="msg-av" style="width:32px;height:32px;font-size:0.74rem;">${A.initials(w.author)}</div>
              <div>
                <strong>${A.escapeHtml(w.author)}</strong>
                <div class="win-card-time">${A.escapeHtml(w.time || "")}</div>
              </div>
            </div>
            <span class="badge ${isClient ? "mint" : ""}">${A.escapeHtml(cat)}</span>
          </div>
          ${w.title ? `<h4>${A.escapeHtml(w.title)}</h4>` : ""}
          ${w.body ? `<p>${A.escapeHtml(w.body)}</p>` : ""}
          <div class="win-card-foot">
            <button type="button" class="react-pill" style="display:inline-flex;align-items:center;gap:0.35rem;" onclick="likeWin('${A.escapeHtml(w.id)}')">${upSvg} ${w.likes || 0}</button>
          </div>
        </article>
      `;
    }).join("") : `<div class="card" style="color:var(--ink-3);">No wins in this category yet.</div>`;
  }

  window.A_dlToast = (name) => A.showToast(`Downloaded: ${name}`);

  // Player tabs
  document.querySelectorAll(".pl-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.pltab;
      document.querySelectorAll(".pl-tab").forEach((t) => t.classList.toggle("active", t === tab));
      document.getElementById("plTabOverview").style.display = target === "overview" ? "block" : "none";
      document.getElementById("plTabResources").style.display = target === "resources" ? "block" : "none";
      document.getElementById("plTabNotes").style.display = target === "notes" ? "block" : "none";
    });
  });

  document.getElementById("saveNoteBtn").addEventListener("click", () => {
    if (!currentLessonId) return;
    const fresh = A.load();
    if (!fresh.notes) fresh.notes = {};
    fresh.notes[`${user.id}_${currentLessonId}`] = document.getElementById("lessonNoteInput").value;
    A.save(fresh);
    refresh();
    A.showToast("Notes saved.");
  });

  // Certificates
  window.openCertificate = (courseId) => {
    const c = db.courses.find((x) => x.id === courseId);
    if (!c) return;
    document.getElementById("certStudentName").textContent = user.name;
    document.getElementById("certCourseTitle").textContent = c.title;
    document.getElementById("certDate").textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    document.getElementById("certId").textContent = `LEMS-${(c.id || "CRS").slice(4, 8).toUpperCase()}-${(user.id || "01").slice(-3).toUpperCase()}`;
    document.getElementById("certModal").classList.add("open");
  };

  window.openLatestCertificate = () => {
    const unlocked = db.courses.filter((c) => A.hasCourseAccess(user, c.id, db));
    const doneCourse = unlocked.find((c) => A.getCourseProgress(user, c).pct === 100);
    if (doneCourse) openCertificate(doneCourse.id);
    else A.showToast("Complete any course to unlock your certificate.");
  };

  // Client Leads Board
  function renderLeads() {
    const list = db.leads || [];
    document.getElementById("leadsList").innerHTML = list.length ? list.map((ld) => {
      const applied = (ld.applicants || []).includes(user.name);
      return `
        <article class="lead-card">
          <div class="lead-top">
            <div>
              <div style="display:flex; align-items:center; gap:0.45rem; margin-bottom:0.3rem;">
                <span class="badge">${A.escapeHtml(ld.category)}</span>
                <span class="badge muted">${A.escapeHtml(ld.level)}</span>
              </div>
              <div class="lead-title">${A.escapeHtml(ld.title)}</div>
              <div class="lead-client">${A.escapeHtml(ld.client)} · Posted ${A.escapeHtml(ld.posted)}</div>
            </div>
            <div class="lead-budget">${A.escapeHtml(ld.budget)}</div>
          </div>
          <p style="font-size:0.88rem; color:var(--ink-2); line-height:1.55;">${A.escapeHtml(ld.desc)}</p>
          <div class="lead-foot">
            <span style="font-size:0.78rem; color:var(--ink-3);">${(ld.applicants || []).length} builder${(ld.applicants || []).length === 1 ? "" : "s"} applied</span>
            <button type="button" class="btn ${applied ? "btn-mint" : "btn-primary"} btn-sm" onclick="toggleLeadApply('${A.escapeHtml(ld.id)}')">${applied ? "Applied" : "Apply for lead →"}</button>
          </div>
        </article>
      `;
    }).join("") : `<div class="card" style="color:var(--ink-3);">No open client leads right now.</div>`;
  }

  window.toggleLeadApply = (leadId) => {
    const fresh = A.load();
    const ld = (fresh.leads || []).find((x) => x.id === leadId);
    if (!ld) return;
    if (!Array.isArray(ld.applicants)) ld.applicants = [];
    if (ld.applicants.includes(user.name)) {
      A.showToast("You already applied for this lead.");
      return;
    }
    ld.applicants.push(user.name);
    A.save(fresh);
    refresh();
    renderLeads();
    A.showToast("Application sent to Lems team.");
  };

  // Wins Filter Pills
  document.querySelectorAll("#winsFilterBar .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      winsFilter = btn.dataset.wfilter;
      document.querySelectorAll("#winsFilterBar .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
      renderWins();
    });
  });

  // Pricing Calculator
  const calcUpdate = () => {
    const [baseSetup, baseRet] = document.getElementById("calcType").value.split(",").map(Number);
    const mult = Number(document.getElementById("calcScale").value) || 1;
    document.getElementById("calcSetup").textContent = A.formatNGN(Math.round((baseSetup * mult) / 5000) * 5000);
    document.getElementById("calcRetainer").textContent = A.formatNGN(Math.round((baseRet * mult) / 5000) * 5000) + "/mo";
  };
  document.getElementById("calcType").addEventListener("change", calcUpdate);
  document.getElementById("calcScale").addEventListener("change", calcUpdate);
  calcUpdate();

  window.likeWin = (id) => {
    const fresh = A.load();
    const w = fresh.wins.find((x) => x.id === id);
    if (w) w.likes = (w.likes || 0) + 1;
    A.save(fresh);
    refresh();
    renderWins();
  };

  document.getElementById("winForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fresh = A.load();
    fresh.wins.unshift({
      id: "w_" + Date.now(),
      author: user.name,
      category: document.getElementById("winCat").value || "Milestone",
      title: document.getElementById("winTitle").value.trim(),
      body: document.getElementById("winBody").value.trim(),
      likes: 1,
      time: "just now"
    });
    const u = fresh.users.find((x) => x.id === user.id);
    if (u) u.xp = (u.xp || 0) + 30;
    A.save(fresh);
    closeModal("winModal");
    e.target.reset();
    A.showToast("Win posted (+30 XP)");
    refresh();
    renderWins();
  });

  function renderLeaderboard() {
    const ranked = [...db.users].filter((u) => u.role === "student" || (u.xp || 0) > 0).sort((a, b) => (b.xp || 0) - (a.xp || 0));
    document.getElementById("podiumGrid").innerHTML = ranked.slice(0, 3).map((u, i) => `
      <div class="podium-card ${i === 0 ? "first" : ""}">
        <span class="badge ${i === 0 ? "blue" : "muted"}" style="margin-bottom:0.75rem;">#${i + 1}</span>
        <div class="avatar-dark" style="margin:0 auto 0.65rem; width:44px; height:44px;">${A.initials(u.name)}</div>
        <strong style="font-family:var(--font-display); font-size:1rem; display:block; color:var(--navy-deep);">${A.escapeHtml(u.name)}</strong>
        <div style="font-size:0.78rem; color:var(--ink-3); margin:0.2rem 0 0.5rem;">${u.streak || 1}d streak · ${(u.completedLessons || []).length} episodes</div>
        <strong style="font-family:var(--font-display); font-size:1.2rem; color:var(--blue);">${u.xp || 0} XP</strong>
      </div>
    `).join("");

    document.getElementById("leaderBody").innerHTML = ranked.map((u, i) => `
      <tr style="${u.id === user.id ? "background:var(--blue-soft);" : ""}">
        <td><span class="badge ${i === 0 ? "dark" : i < 3 ? "" : "muted"}">#${i + 1}</span></td>
        <td><strong>${A.escapeHtml(u.name)}</strong>${u.id === user.id ? " (You)" : ""}</td>
        <td>${u.streak || 1} days</td>
        <td>${(u.completedLessons || []).length}</td>
        <td><strong>${u.xp || 0} XP</strong></td>
      </tr>
    `).join("");
  }

  function renderAll() {
    renderToday();
    renderCoursesOverview();
    renderLeads();
    renderCommunity();
    renderWins();
    renderLeaderboard();
  }

  renderAll();
})();
