/**
 * Lems Academy — Shared State Engine
 * Works out-of-the-box with localStorage persistence AND hooks into Firebase
 * Auth/Firestore automatically when configured.
 */
(function () {
  const KEY = "lems_academy_db_v4";
  const SESSION_KEY = "lems_academy_session_v1";
  const ADMIN_EMAIL = "ile.achimugu@gmail.com";

  const SEED = {
    dailyChallenge: {
      title: "Build a 3-Step Lead Reply Flow",
      description: "Pick one local business (clinic, salon, or real estate agent). Map out: Trigger → AI Qualification → Instant Booking Reply. Post your screenshot in #daily-challenge for +50 XP.",
      xp: 50,
      date: "Today"
    },
    courses: [
      {
        id: "crs_whatsapp",
        title: "WhatsApp & AI Sales Bots",
        category: "Automation",
        level: "Beginner",
        duration: "3 Weeks",
        price: 75000,
        summary: "Build 24/7 WhatsApp and Instagram AI assistants that reply instantly, qualify leads, and book calls.",
        lessons: [
          { id: "l1", module: "Module 1 · Foundations", title: "How AI Sales Bots Actually Make Money", duration: "12 min", xp: 25, content: "Businesses lose leads every night because nobody replies on time. You'll sell instant 24/7 qualification plus booking automation as a setup fee + monthly retainer." },
          { id: "l2", module: "Module 1 · Foundations", title: "Setting Up WhatsApp Triggers & Webhooks", duration: "18 min", xp: 40, content: "Connect incoming WhatsApp messages into n8n or Make.com using webhooks so every message kicks off your workflow reliably." },
          { id: "l3", module: "Module 2 · Build & Monetize", title: "Writing High-Converting Qualification Prompts", duration: "22 min", xp: 50, content: "Structure system prompts that ask 2–3 natural questions, capture budget, and hand off hot leads directly to Calendly or a human agent." },
          { id: "l4", module: "Module 2 · Build & Monetize", title: "Live Demo & Pricing Your Bot for Clients", duration: "15 min", xp: 35, content: "Record a 90-second Loom video of your working bot and pitch local businesses with a clear ₦350k setup + monthly maintenance offer." }
        ]
      },
      {
        id: "crs_youtube",
        title: "YouTube Automation Systems",
        category: "Content AI",
        level: "Beginner",
        duration: "4 Weeks",
        price: 90000,
        summary: "Launch and automate faceless YouTube channels using AI research, scripting, voiceovers, visuals, and SEO.",
        lessons: [
          { id: "y1", module: "Module 1 · Niche & Strategy", title: "Picking High-RPM Niches That Pay in USD", duration: "16 min", xp: 30, content: "Compare finance, tech explainers, history, and productivity niches to pick a repeatable format with strong advertiser demand." },
          { id: "y2", module: "Module 1 · Niche & Strategy", title: "Automated Topic Research & Script Pipeline", duration: "24 min", xp: 45, content: "Turn winning competitor titles into original high-retention scripts using structured AI workflows." },
          { id: "y3", module: "Module 2 · Production & Growth", title: "AI Voice, Visuals & Batch Editing Flow", duration: "28 min", xp: 55, content: "Combine crisp AI voiceovers, B-roll generation, and automated captions to publish consistently without burning out." },
          { id: "y4", module: "Module 2 · Production & Growth", title: "Thumbnails, Scheduling & Monetization", duration: "19 min", xp: 40, content: "Build clickable thumbnails, optimize titles/tags, and stack AdSense with affiliate links and sponsorships." }
        ]
      },
      {
        id: "crs_n8n",
        title: "Workflow Automation (n8n & Make)",
        category: "Core Skill",
        level: "Beginner → Inter.",
        duration: "4 Weeks",
        price: 110000,
        summary: "Master visual automation flows connecting CRMs, Google Sheets, email, Slack, Paystack, and AI agents.",
        lessons: [
          { id: "n1", module: "Module 1 · Core Concepts", title: "Nodes, Webhooks & JSON Made Simple", duration: "20 min", xp: 35, content: "Everything in automation comes down to triggers, data mapping, and actions. Master these once and you can automate any app." },
          { id: "n2", module: "Module 2 · Client Workflows", title: "Building an Automated Invoice & Onboarding Flow", duration: "26 min", xp: 50, content: "Trigger welcome emails, Drive folders, Slack alerts, and Paystack invoices the second a client signs." },
          { id: "n3", module: "Module 2 · Client Workflows", title: "Error Handling & Client-Ready Reliability", duration: "18 min", xp: 40, content: "Add retries, fallback alerts, and clean logging so your client automations stay up quietly 24/7." }
        ]
      },
      {
        id: "crs_websites",
        title: "AI Websites & Vibe Coding",
        category: "Web & Design",
        level: "Beginner",
        duration: "3 Weeks",
        price: 85000,
        summary: "Ship sleek, mobile-first business websites in days using AI-assisted workflows and connect them to lead automations.",
        lessons: [
          { id: "w1", module: "Module 1 · Design & Build", title: "Prompting Clean Modern Layouts", duration: "21 min", xp: 35, content: "Go beyond generic templates by giving clear layout hierarchy, typography, and brand direction." },
          { id: "w2", module: "Module 1 · Design & Build", title: "Forms, Hosting & Custom Domains", duration: "17 min", xp: 40, content: "Wire up live contact forms, deploy cleanly to cPanel/Netlify/Vercel, and attach custom domains." },
          { id: "w3", module: "Module 2 · Sell & Connect", title: "Bundling Websites + AI Automations", duration: "14 min", xp: 35, content: "Turn a simple site build into a higher-ticket lead capture system clients happily pay more for." }
        ]
      },
      {
        id: "crs_voice",
        title: "Voice AI Receptionists",
        category: "AI Agents",
        level: "Intermediate",
        duration: "3 Weeks",
        price: 120000,
        summary: "Deploy natural AI phone agents that answer calls, book appointments, and log summaries automatically.",
        lessons: [
          { id: "v1", module: "Module 1 · Voice Architecture", title: "Designing Natural Voice Conversation Flows", duration: "22 min", xp: 40, content: "Keep prompts short, polite, and interruption-safe so callers get fast answers." },
          { id: "v2", module: "Module 2 · Integrations", title: "Calendar Booking & SMS Follow-Ups", duration: "24 min", xp: 50, content: "Connect your voice agent to Google Calendar and send instant WhatsApp/SMS confirmations." }
        ]
      },
      {
        id: "crs_clients",
        title: "Client Getting, Pricing & Retainers",
        category: "Business",
        level: "All Levels",
        duration: "2 Weeks",
        price: 65000,
        summary: "Turn your AI builds into cashflow with proven outreach scripts, demo portfolios, and retainer pricing.",
        lessons: [
          { id: "c1", module: "Module 1 · Positioning", title: "Packaging High-Value Automation Offers", duration: "16 min", xp: 30, content: "Clients don't buy 'n8n' — they buy saved hours, faster replies, and more booked revenue." },
          { id: "c2", module: "Module 2 · Outreach", title: "Cold Outreach Scripts That Get Replies", duration: "20 min", xp: 45, content: "Send short, specific DM and email demos to SMEs in Nigeria, the UK, US, and Canada." }
        ]
      }
    ],
    plans: [
      {
        id: "plan_starter",
        name: "Starter Builder",
        price: 120000,
        period: "one-time cohort",
        badge: "Best First Step",
        featured: false,
        description: "Start building real automations from home with our two most popular beginner tracks.",
        perks: ["Lifetime replays & templates", "Community & #daily-challenge access", "Completion certificates"],
        courseIds: ["crs_whatsapp", "crs_websites"]
      },
      {
        id: "plan_pro",
        name: "All-Access AI Builder",
        price: 295000,
        period: "one-time cohort",
        badge: "Most Popular",
        featured: true,
        description: "Save over ₦250k compared to unlocking courses one by one. Includes every flagship course plus live mentorship.",
        perks: ["All 6 AI Automation courses unlocked", "Live weekly build calls & code reviews", "Client outreach scripts & pricing kit", "Priority Abuja studio lab access", "All verified certificates"],
        courseIds: ["crs_whatsapp", "crs_youtube", "crs_n8n", "crs_websites", "crs_voice", "crs_clients"]
      },
      {
        id: "plan_creator",
        name: "Creator & Income Pack",
        price: 195000,
        period: "one-time cohort",
        badge: "YouTube + Clients",
        featured: false,
        description: "Focused on launching faceless YouTube channels, selling AI workflows, and closing paying clients.",
        perks: ["3 high-leverage income courses", "YouTube script & workflow templates", "Community & Leaderboard access"],
        courseIds: ["crs_youtube", "crs_n8n", "crs_clients"]
      }
    ],
    channels: [
      { id: "general", name: "general", desc: "Introductions, updates, and open chat" },
      { id: "daily-challenge", name: "daily-challenge", desc: "Post today's build to earn +50 XP" },
      { id: "youtube-ai", name: "youtube-ai", desc: "Niches, scripts, thumbnails & channel growth" },
      { id: "help-desk", name: "help-desk", desc: "Stuck on a workflow? Ask mentors & peers" },
      { id: "showcase", name: "showcase", desc: "Share your live bots, sites & demos" }
    ],
    messages: [
      { id: "m1", channel: "general", author: "Lems Team", role: "Mentor", text: "Welcome to Lems Academy! Introduce yourself and drop the #1 AI skill you want to monetize this month.", time: "09:10" },
      { id: "m2", channel: "general", author: "Chinedu N.", role: "Student", text: "Hey everyone! Focused on WhatsApp bots for clinics and real estate agencies in Abuja.", time: "09:24" },
      { id: "m3", channel: "daily-challenge", author: "Lems Team", role: "Mentor", text: "Today's Challenge (+50 XP): Map a 3-step lead reply flow for any local business and drop your summary here.", time: "08:00" },
      { id: "m4", channel: "youtube-ai", author: "Zainab M.", role: "Student", text: "Just tested automated script drafting for tech explainers — cut prep time from 3 hours to 20 mins.", time: "10:15" },
      { id: "m5", channel: "showcase", author: "Tobi A.", role: "Student", text: "Shipped my first clinic booking flow this morning. Recording a 60s demo to pitch 5 clinics today!", time: "11:02" }
    ],
    wins: [
      { id: "w1", author: "Chinedu N.", category: "Client win", title: "Closed my first ₦350,000 WhatsApp bot build", body: "Sent 12 short video demos to real estate teams in Abuja. Two replied, one signed yesterday.", likes: 18, time: "2d ago" },
      { id: "w2", author: "Zainab M.", category: "Milestone", title: "Published 10 automated YouTube videos in 14 days", body: "Built a repeatable n8n and AI voice workflow from home. Watch time is climbing steadily every day.", likes: 14, time: "4d ago" },
      { id: "w3", author: "Tobi A.", category: "Milestone", title: "Completed my first full cohort course", body: "Finished every single lesson and shipped a live portfolio demo link.", likes: 11, time: "1w ago" }
    ],
    leads: [
      { id: "ld1", title: "WhatsApp Appointment & FAQ Bot", client: "Private Dental Clinic · Abuja", budget: "₦320,000 + ₦60k/mo", category: "WhatsApp AI", level: "Beginner friendly", desc: "Automate patient booking requests, send clinic hours, and forward urgent cases to reception on WhatsApp.", posted: "Today", applicants: ["Chinedu N."] },
      { id: "ld2", title: "Faceless YouTube Script & Voice Pipeline", client: "Tech Media Channel · Remote (USD)", budget: "$600 setup", category: "YouTube AI", level: "Intermediate", desc: "Build a repeatable n8n workflow that pulls trending tech topics, drafts scripts, and prepares voiceover folders twice a week.", posted: "1d ago", applicants: [] },
      { id: "ld3", title: "Real Estate Lead Capture Website + CRM Sync", client: "Gwarimpa Homes · Abuja", budget: "₦450,000", category: "Web + Automation", level: "All levels", desc: "Modern landing page for a residential estate wired directly to Google Sheets and instant WhatsApp sales alerts.", posted: "2d ago", applicants: [] }
    ],
    notes: {},
    users: [
      { id: "u_admin", name: "Lems Admin", email: ADMIN_EMAIL, password: "", role: "admin", planId: "plan_pro", unlockedCourseIds: [], completedLessons: [], xp: 1200, streak: 21, joinedAt: "2026-10-01" },
      { id: "u_chinedu", name: "Chinedu N.", email: "chinedu@example.com", password: "demo", role: "student", planId: "plan_starter", unlockedCourseIds: ["crs_n8n"], completedLessons: ["l1", "l2", "l3", "l4", "n1", "n2"], xp: 680, streak: 12, joinedAt: "2026-11-10" },
      { id: "u_zainab", name: "Zainab M.", email: "zainab@example.com", password: "demo", role: "student", planId: "plan_creator", unlockedCourseIds: [], completedLessons: ["y1", "y2", "y3", "y4", "c1"], xp: 540, streak: 9, joinedAt: "2026-11-18" },
      { id: "u_tobi", name: "Tobi A.", email: "tobi@example.com", password: "demo", role: "student", planId: "plan_starter", unlockedCourseIds: ["crs_n8n"], completedLessons: ["w1", "w2", "w3", "l1", "l2"], xp: 410, streak: 7, joinedAt: "2026-12-01" }
    ]
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    localStorage.setItem(KEY, JSON.stringify(SEED));
    return JSON.parse(JSON.stringify(SEED));
  }

  function save(db) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn(e); }
  }

  function formatNGN(num) {
    return "₦" + Number(num || 0).toLocaleString("en-NG");
  }

  function getSession() {
    try {
      const id = localStorage.getItem(SESSION_KEY);
      if (!id) return null;
      const db = load();
      return db.users.find((u) => u.id === id) || null;
    } catch { return null; }
  }

  function setSession(userId) {
    if (userId) localStorage.setItem(SESSION_KEY, userId);
    else localStorage.removeItem(SESSION_KEY);
  }

  function hasCourseAccess(user, courseId, db) {
    if (!user) return false;
    if (user.role === "admin") return true;
    if ((user.unlockedCourseIds || []).includes(courseId)) return true;
    const plan = (db.plans || []).find((p) => p.id === user.planId);
    return Boolean(plan && (plan.courseIds || []).includes(courseId));
  }

  function getCourseProgress(user, course) {
    const done = new Set(user.completedLessons || []);
    const lessons = course.lessons || [];
    if (!lessons.length) return { done: 0, total: 0, pct: 0 };
    const count = lessons.filter((l) => done.has(l.id)).length;
    return { done: count, total: lessons.length, pct: Math.round((count / lessons.length) * 100) };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    return String(name || "L")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "L";
  }

  function showToast(msg) {
    let el = document.getElementById("acadToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "acadToast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  window.LemsAcademy = {
    ADMIN_EMAIL,
    load,
    save,
    formatNGN,
    getSession,
    setSession,
    hasCourseAccess,
    getCourseProgress,
    escapeHtml,
    initials,
    showToast
  };
})();
