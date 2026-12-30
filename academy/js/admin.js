(function () {
  const A = window.LemsAcademy;
  let db = A.load();
  const user = A.getSession();
  if (!user || user.role !== "admin") {
    A.setSession("u_admin");
  }

  let editPlanId = null;
  let editCourseId = null;

  const refresh = () => { db = A.load(); };
  window.closeModal = (id) => document.getElementById(id)?.classList.remove("open");

  document.getElementById("logoutBtn").addEventListener("click", () => {
    A.setSession(null);
    location.href = "auth.html?mode=login";
  });

  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("backdrop");
  document.getElementById("mobileBtn").addEventListener("click", () => {
    sidebar.classList.add("open");
    backdrop.classList.add("open");
  });
  backdrop.addEventListener("click", () => {
    sidebar.classList.remove("open");
    backdrop.classList.remove("open");
  });

  const cfg = {
    plans: { title: "Plans & Bundles", sub: "Create plans and pick exactly which courses each plan unlocks.", btn: "+ New Plan", fn: () => openPlanModal() },
    courses: { title: "Courses & Lessons", sub: "Add courses, edit standalone unlock prices, and update lessons.", btn: "+ New Course", fn: () => openCourseModal() },
    students: { title: "Students", sub: "Monitor learner progress and manually assign or upgrade plans.", btn: null },
    challenge: { title: "Daily Challenge", sub: "Updates every student's Today screen instantly.", btn: null }
  };

  function switchPane(id) {
    document.querySelectorAll(".pane").forEach((p) => p.classList.remove("active"));
    document.getElementById("pane-" + id)?.classList.add("active");
    document.querySelectorAll(".sb-item[data-pane]").forEach((b) => b.classList.toggle("active", b.dataset.pane === id));
    const m = cfg[id] || cfg.plans;
    document.getElementById("pageTitle").textContent = m.title;
    document.getElementById("pageSub").textContent = m.sub;
    const tb = document.getElementById("topBtn");
    if (m.btn) {
      tb.style.display = "inline-flex";
      tb.textContent = m.btn;
      tb.onclick = m.fn;
    } else tb.style.display = "none";
    sidebar.classList.remove("open");
    backdrop.classList.remove("open");
    renderAll();
  }

  document.querySelectorAll(".sb-item[data-pane]").forEach((b) => b.addEventListener("click", () => switchPane(b.dataset.pane)));

  function renderPlans() {
    document.getElementById("plansAdminGrid").innerHTML = db.plans.map((p) => {
      const names = (p.courseIds || []).map((id) => (db.courses.find((c) => c.id === id) || {}).title).filter(Boolean);
      return `
        <div class="card" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="badge ${p.featured ? "mint" : ""}">${A.escapeHtml(p.badge || "Plan")}</span>
            <strong style="font-family:var(--font-display); font-size:1.15rem;">${A.formatNGN(p.price)}</strong>
          </div>
          <h3 style="font-family:var(--font-display); font-size:1.12rem;">${A.escapeHtml(p.name)}</h3>
          <p style="font-size:0.84rem; color:var(--ink-2);">${A.escapeHtml(p.description || "")}</p>
          <div style="font-size:0.78rem; color:var(--ink-2); border-top:1px solid var(--line-soft); padding-top:0.65rem;">
            <strong>${names.length} courses:</strong> ${names.length ? names.map(A.escapeHtml).join(", ") : "None selected"}
          </div>
          <div style="display:flex; gap:0.45rem; margin-top:auto;">
            <button class="btn btn-outline btn-sm" onclick="openPlanModal('${A.escapeHtml(p.id)}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deletePlan('${A.escapeHtml(p.id)}')">Delete</button>
          </div>
        </div>
      `;
    }).join("");
  }

  window.openPlanModal = (id) => {
    editPlanId = id || null;
    const p = id ? db.plans.find((x) => x.id === id) : null;
    document.getElementById("planModalTitle").textContent = p ? `Edit Plan: ${p.name}` : "Create Plan";
    document.getElementById("plName").value = p ? p.name : "";
    document.getElementById("plPrice").value = p ? p.price : 150000;
    document.getElementById("plPeriod").value = p ? p.period : "one-time cohort";
    document.getElementById("plBadge").value = p ? p.badge || "" : "";
    document.getElementById("plDesc").value = p ? p.description || "" : "";
    document.getElementById("plFeatured").checked = Boolean(p && p.featured);
    const chosen = new Set(p ? (p.courseIds || []) : []);
    document.getElementById("plCoursesChecks").innerHTML = db.courses.map((c) => `
      <label style="display:flex; align-items:center; justify-content:space-between; font-size:0.85rem; cursor:pointer;">
        <span><input type="checkbox" class="pl-crs-chk" value="${A.escapeHtml(c.id)}" ${chosen.has(c.id) ? "checked" : ""} style="accent-color:var(--blue); margin-right:0.45rem;" />${A.escapeHtml(c.title)}</span>
        <span style="color:var(--ink-3); font-size:0.76rem;">${A.formatNGN(c.price)}</span>
      </label>
    `).join("");
    document.getElementById("planModal").classList.add("open");
  };

  window.deletePlan = (id) => {
    if (!confirm("Delete this plan?")) return;
    const fresh = A.load();
    fresh.plans = fresh.plans.filter((p) => p.id !== id);
    A.save(fresh);
    refresh();
    renderAll();
    A.showToast("Plan deleted.");
  };

  document.getElementById("planForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const courseIds = Array.from(document.querySelectorAll(".pl-crs-chk:checked")).map((c) => c.value);
    const payload = {
      id: editPlanId || "plan_" + Date.now(),
      name: document.getElementById("plName").value.trim(),
      price: Number(document.getElementById("plPrice").value) || 0,
      period: document.getElementById("plPeriod").value.trim() || "one-time cohort",
      badge: document.getElementById("plBadge").value.trim() || "Plan",
      description: document.getElementById("plDesc").value.trim(),
      featured: document.getElementById("plFeatured").checked,
      perks: ["Community & #daily-challenge access", "Completion certificates"],
      courseIds
    };
    const fresh = A.load();
    if (editPlanId) fresh.plans = fresh.plans.map((p) => (p.id === editPlanId ? { ...p, ...payload } : p));
    else fresh.plans.push(payload);
    A.save(fresh);
    closeModal("planModal");
    refresh();
    renderAll();
    A.showToast("Plan saved!");
  });

  function renderCourses() {
    document.getElementById("coursesAdminBody").innerHTML = db.courses.map((c) => `
      <tr>
        <td><strong>${A.escapeHtml(c.title)}</strong><div style="font-size:0.75rem; color:var(--ink-3);">${A.escapeHtml(c.duration || "")}</div></td>
        <td>${A.escapeHtml(c.category)}</td>
        <td>${(c.lessons || []).length} lessons</td>
        <td><strong>${A.formatNGN(c.price)}</strong></td>
        <td>
          <div style="display:flex; gap:0.4rem;">
            <button class="btn btn-outline btn-sm" onclick="openCourseModal('${A.escapeHtml(c.id)}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteCourse('${A.escapeHtml(c.id)}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  window.openCourseModal = (id) => {
    editCourseId = id || null;
    const c = id ? db.courses.find((x) => x.id === id) : null;
    document.getElementById("crsModalTitle").textContent = c ? `Edit Course: ${c.title}` : "New Course";
    document.getElementById("cTitle").value = c ? c.title : "";
    document.getElementById("cCat").value = c ? c.category : "Automation";
    document.getElementById("cDur").value = c ? c.duration : "3 Weeks";
    document.getElementById("cPrice").value = c ? c.price : 75000;
    document.getElementById("cSum").value = c ? c.summary : "";
    document.getElementById("cLessons").value = c
      ? (c.lessons || []).map((l) => `${l.title} | ${l.duration || "15 min"} | ${l.content || ""}`).join("\n")
      : "";
    document.getElementById("courseModal").classList.add("open");
  };

  window.deleteCourse = (id) => {
    if (!confirm("Delete this course?")) return;
    const fresh = A.load();
    fresh.courses = fresh.courses.filter((c) => c.id !== id);
    fresh.plans.forEach((p) => { p.courseIds = (p.courseIds || []).filter((cid) => cid !== id); });
    A.save(fresh);
    refresh();
    renderAll();
    A.showToast("Course deleted.");
  };

  document.getElementById("courseForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const lines = document.getElementById("cLessons").value.split("\n").map((s) => s.trim()).filter(Boolean);
    const lessons = lines.map((line, i) => {
      const parts = line.split("|").map((p) => p.trim());
      return {
        id: `${editCourseId || "c" + Date.now()}_l${i + 1}`,
        title: parts[0] || `Lesson ${i + 1}`,
        duration: parts[1] || "15 min",
        xp: 35,
        content: parts[2] || ""
      };
    });
    const payload = {
      id: editCourseId || "crs_" + Date.now(),
      title: document.getElementById("cTitle").value.trim(),
      category: document.getElementById("cCat").value.trim(),
      level: "All Levels",
      duration: document.getElementById("cDur").value.trim(),
      price: Number(document.getElementById("cPrice").value) || 0,
      summary: document.getElementById("cSum").value.trim(),
      lessons
    };
    const fresh = A.load();
    if (editCourseId) fresh.courses = fresh.courses.map((c) => (c.id === editCourseId ? payload : c));
    else fresh.courses.push(payload);
    A.save(fresh);
    closeModal("courseModal");
    refresh();
    renderAll();
    A.showToast("Course saved!");
  });

  function renderStudents() {
    const students = db.users.filter((u) => u.role !== "admin");
    document.getElementById("studentsAdminBody").innerHTML = students.map((s) => `
      <tr>
        <td><strong>${A.escapeHtml(s.name)}</strong></td>
        <td>${A.escapeHtml(s.email)}</td>
        <td>
          <select class="input" style="padding:0.35rem 0.6rem; font-size:0.8rem; width:auto;" onchange="assignPlan('${A.escapeHtml(s.id)}', this.value)">
            <option value="">No plan</option>
            ${db.plans.map((p) => `<option value="${A.escapeHtml(p.id)}" ${s.planId === p.id ? "selected" : ""}>${A.escapeHtml(p.name)}</option>`).join("")}
          </select>
        </td>
        <td><strong style="color:var(--blue);">${s.xp || 0} XP</strong></td>
        <td>${s.streak || 1} days</td>
      </tr>
    `).join("");
  }

  window.assignPlan = (userId, planId) => {
    const fresh = A.load();
    const u = fresh.users.find((x) => x.id === userId);
    if (u) u.planId = planId || null;
    A.save(fresh);
    refresh();
    A.showToast("Student plan updated!");
  };

  function renderChallenge() {
    document.getElementById("chTitleIn").value = db.dailyChallenge.title || "";
    document.getElementById("chDescIn").value = db.dailyChallenge.description || "";
    document.getElementById("chXpIn").value = db.dailyChallenge.xp || 50;
  }

  document.getElementById("challengeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fresh = A.load();
    fresh.dailyChallenge = {
      title: document.getElementById("chTitleIn").value.trim(),
      description: document.getElementById("chDescIn").value.trim(),
      xp: Number(document.getElementById("chXpIn").value) || 50,
      date: "Today"
    };
    A.save(fresh);
    refresh();
    A.showToast("Daily challenge updated!");
  });

  function renderAll() {
    renderPlans();
    renderCourses();
    renderStudents();
    renderChallenge();
  }

  renderAll();
})();
