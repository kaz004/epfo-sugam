const i18n = {
  en: {
    help: "What do you need help with today?",
    speak: "Tap to speak",
    type: "Type instead",
    dashboard: "Dashboard",
    fix: "Fix profile",
    balance: "Check balance",
    track: "Track claim",
    grievance: "Draft grievance",
    accounts: "Member IDs",
    review: "Review & Prepare Submission",
    demo: "Demo Mode",
    offline: "Offline",
    sync: "Sync queue"
  },
  hi: {
    help: "आज आपको किस काम में मदद चाहिए?",
    speak: "बोलने के लिए टैप करें",
    type: "टाइप करके बताएं",
    dashboard: "डैशबोर्ड",
    fix: "प्रोफ़ाइल सुधारें",
    balance: "बैलेंस देखें",
    track: "क्लेम स्थिति",
    grievance: "शिकायत ड्राफ्ट",
    accounts: "मेंबर आईडी",
    review: "समीक्षा और तैयारी",
    demo: "डेमो मोड",
    offline: "ऑफ़लाइन",
    sync: "सिंक कतार"
  },
  ta: {
    help: "இன்று எந்த உதவி தேவை?", speak: "பேச தட்டவும்", type: "தட்டச்சு செய்யவும்",
    dashboard: "Dashboard", fix: "Profile திருத்தம்", balance: "Balance", track: "Claim status",
    grievance: "Grievance", accounts: "Member IDs", review: "Review", demo: "Demo Mode",
    offline: "Offline", sync: "Sync"
  },
  te: {
    help: "ఈ రోజు మీకు ఏ సహాయం కావాలి?", speak: "మాట్లాడేందుకు నొక్కండి", type: "టైప్ చేయండి",
    dashboard: "Dashboard", fix: "Profile సరిచేయండి", balance: "Balance", track: "Claim status",
    grievance: "Grievance", accounts: "Member IDs", review: "Review", demo: "Demo Mode",
    offline: "Offline", sync: "Sync"
  },
  hinglish: {
    help: "Aaj PF ke kis kaam mein help chahiye?", speak: "Tap to boliye", type: "Type karke batao",
    dashboard: "Dashboard", fix: "Profile fix", balance: "Balance check", track: "Claim track",
    grievance: "Complaint draft", accounts: "Member IDs", review: "Review & prepare", demo: "Demo Mode",
    offline: "Offline", sync: "Sync queue"
  }
};

const state = {
  user: null,
  profiles: [],
  activeProfileId: localStorage.getItem("activeProfileId") || "",
  activeProfile: null,
  language: localStorage.getItem("language") || "hi",
  textScale: Number(localStorage.getItem("textScale") || 1),
  intent: null,
  documentResult: null,
  correction: null,
  network: navigator.onLine ? "Online" : "Offline",
  demoScenario: localStorage.getItem("demoScenario") || "clear",
  message: "",
  error: "",
  queue: JSON.parse(localStorage.getItem("sugamOutbox") || "[]")
};

const app = document.querySelector("#app");
const t = (key) => (i18n[state.language] || i18n.en)[key] || i18n.en[key] || key;

window.addEventListener("online", () => setNetwork("Online"));
window.addEventListener("offline", () => setNetwork("Offline"));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

boot();

async function boot() {
  try {
    const session = await api("/api/v1/auth/session", { silent: true });
    if (!session.user) {
      renderLogin();
      return;
    }
    state.user = session.user;
    await loadProfiles();
  } catch {
    renderLogin();
  }
}

function renderLogin() {
  document.documentElement.style.setProperty("--text-scale", state.textScale);
  app.innerHTML = `
    <div class="login-wrap">
      <div class="login-panel">
        <section class="intro" aria-labelledby="product-title">
          ${utilityStrip()}
          <div class="brand official-brand">
            <div class="brand-mark">ES</div>
            <div>
              <div class="brand-title">EPFO Sugam</div>
              <div class="brand-subtitle">PF ka kaam, ab Sugam.</div>
            </div>
          </div>
          <p class="eyebrow">Citizen service prototype</p>
          <h1 id="product-title">Your gateway to guided PF assistance</h1>
          <p>Inspired by the official EPFO service-gateway pattern, this prototype helps citizens understand,
            verify, fix, and prepare requests with clear human confirmation.</p>
          <div class="disclosure"><strong>Mock disclosure:</strong> no real EPFO, Aadhaar, bank, employer, or government system is connected. Consequential actions require review and remain simulated.</div>
        </section>
        <form class="panel" id="login-form" aria-describedby="login-help">
          <h2>Demo login</h2>
          <p class="hint" id="login-help">Use fictional UAN <strong>100987654321</strong> and OTP <strong>123456</strong>.</p>
          <label class="form-row">Mock UAN<input class="input" name="uan" inputmode="numeric" value="100987654321" autocomplete="username" required /></label>
          <label class="form-row">Demo OTP<input class="input" name="otp" inputmode="numeric" value="123456" autocomplete="one-time-code" required /></label>
          <p class="error" id="login-error" role="alert"></p>
          <button class="button" type="submit">Log in</button>
        </form>
      </div>
    </div>`;
  document.querySelector("#login-form").addEventListener("submit", login);
  bindUtilityEvents();
}

async function login(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  try {
    const result = await api("/api/v1/auth/login", { method: "POST", body: { uan: form.get("uan"), otp: form.get("otp") } });
    state.user = result.user;
    await loadProfiles();
  } catch (err) {
    document.querySelector("#login-error").textContent = err.message;
  }
}

async function loadProfiles() {
  const result = await api("/api/v1/profiles");
  state.profiles = result.profiles;
  if (!state.activeProfileId || !state.profiles.some((profile) => profile.id === state.activeProfileId)) state.activeProfileId = state.profiles[0].id;
  localStorage.setItem("activeProfileId", state.activeProfileId);
  await loadActiveProfile();
}

async function loadActiveProfile() {
  const result = await api(`/api/v1/profiles/${state.activeProfileId}`);
  state.activeProfile = result.profile;
  renderApp();
}

function renderApp() {
  const profile = state.activeProfile;
  document.documentElement.style.setProperty("--text-scale", state.textScale);
  app.innerHTML = `
    ${utilityStrip()}
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <div class="brand-mark">ES</div>
          <div>
            <div class="brand-title">EPFO Sugam</div>
            <div class="brand-subtitle">Prototype citizen assistance layer</div>
          </div>
        </div>
        <div class="top-actions">
          <span class="badge demo">${t("demo")}</span>
          <span class="badge ${state.network === "Offline" ? "offline" : ""}" aria-live="polite">${state.network}</span>
          <select class="lang-select" aria-label="Language" id="language">
            ${["en", "hi", "hinglish", "ta", "te"].map((lang) => `<option value="${lang}" ${state.language === lang ? "selected" : ""}>${lang.toUpperCase()}</option>`).join("")}
          </select>
          <button class="button secondary" id="logout">Logout</button>
        </div>
      </div>
    </header>
    <div class="main">
      <div class="grid">
        <section>
          <div class="hero-band">
            <div class="hero-grid">
              <div>
                <p class="eyebrow">Welcome to EPFO Sugam</p>
                <h1>Namaste, ${escapeHtml(profile.name)}</h1>
                <p>${t("help")} Active mock UAN ending ${profile.uan.slice(-4)}.
                  Demo Mode keeps every government integration simulated.</p>
              </div>
              <div class="status-panel" aria-label="Demo status">
                <strong>Prototype status</strong>
                <span>Mock EPFO repository connected</span>
                <span>AI provider: deterministic mock</span>
                <span>Offline queue ready</span>
              </div>
            </div>
            <div class="actions-grid">
              ${quick("balance", "Show fictional balances for all Member IDs")}
              ${quick("fix", "Start name/DOB/profile correction")}
              ${quick("track", "Explain claim status in plain language")}
              ${quick("grievance", "Generate editable AI draft")}
            </div>
          </div>
          ${serviceGatewayPanel()}
          ${assistantPanel()}
          ${workflowPanel()}
          ${statusPanel()}
          ${accountsPanel()}
          ${offlinePanel()}
          ${hackathonFitPanel()}
          ${whatChangedPanel()}
        </section>
        <aside class="panel" aria-labelledby="profiles-title">
          <h2 id="profiles-title">Profiles</h2>
          <p class="hint">Assisted-service mode keeps each person's drafts and mock data separate.</p>
          <div class="profile-switcher">${state.profiles.map(profileButton).join("")}</div>
          <div class="section">
            <h2>Profile check</h2>
            <ul class="data-list">
              <li><span>PF record</span><span class="value">${escapeHtml(profile.name)}</span></li>
              <li><span>Mock identity</span><span class="value">${escapeHtml(profile.identity.fullName)}</span></li>
              <li><span>Name match</span><span class="value">${profile.mismatch.name.status}</span></li>
            </ul>
            <p class="hint">${escapeHtml(profile.mismatch.name.explanation)}</p>
          </div>
          <div class="section">
            <h2>Demo controls</h2>
            <label class="form-row">Document scenario
              <select class="input" id="scenario">
                <option value="clear">Clear document</option>
                <option value="low-confidence">Low confidence</option>
                <option value="poor">Poor quality</option>
              </select>
            </label>
            <button class="button warning" id="simulate-offline">Simulate offline draft</button>
          </div>
        </aside>
      </div>
    </div>
    <footer class="footer">
      Working prototype: conversational workflow, validation, document extraction, mismatch detection,
      offline queue. Simulated: EPFO database, Aadhaar/identity comparison, employer approval,
      claim submission, banking.
    </footer>`;

  bindAppEvents();
}

function quick(kind, subtitle) {
  return `<button class="quick-action" data-quick="${kind}">${t(kind)}<span>${subtitle}</span></button>`;
}

function utilityStrip() {
  return `<div class="utility-strip">
    <div class="utility-inner">
      <span>Government-service inspired demo</span>
      <span>No official EPFO connection</span>
      <div class="access-tools" aria-label="Accessibility text size">
        <button class="utility-button" data-font="smaller" aria-label="Decrease text size">A-</button>
        <button class="utility-button" data-font="normal" aria-label="Reset text size">A</button>
        <button class="utility-button" data-font="larger" aria-label="Increase text size">A+</button>
      </div>
    </div>
  </div>`;
}

function serviceGatewayPanel() {
  const services = [
    ["Activate UAN", "Guided mock login and profile readiness check"],
    ["View Passbook", "Fictional balances across Member IDs"],
    ["Update KYC", "Document extraction and mismatch review"],
    ["Withdraw PF", "Claim preparation with profile warnings"],
    ["Track Claim", "Plain-language status explanation"],
    ["File Grievance", "Editable AI-generated draft"]
  ];
  return `<section class="section service-gateway" aria-labelledby="gateway-title">
    <div class="section-heading">
      <p class="eyebrow">EPFO and you</p>
      <h2 id="gateway-title">Common services, simplified</h2>
    </div>
    <div class="service-grid">
      ${services.map(([title, copy]) => `
        <button class="service-tile" data-service="${title}">
          <strong>${title}</strong><span>${copy}</span>
        </button>`).join("")}
    </div>
  </section>`;
}

function whatChangedPanel() {
  const changes = [
    "Added EPFO-style utility strip with text-size controls and demo disclosure.",
    "Reworked the dashboard into a service gateway like the official site, but task-oriented.",
    "Made language switching more visible and fixed Tamil/Telugu rendering.",
    "Added clear prototype status so judges know what is mock, AI-assisted, and offline-ready.",
    "Kept all government integrations behind mock adapters, with no real EPFO/Aadhaar/bank calls."
  ];
  return `<section class="section change-log" aria-labelledby="changes-title">
    <p class="eyebrow">What changed</p>
    <h2 id="changes-title">Improvements made for this version</h2>
    <ul>${changes.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  </section>`;
}

function hackathonFitPanel() {
  const items = [
    ["Who has the problem?", "Workers, older citizens, and assisted-service operators handling PF tasks on mobile."],
    ["Current difficulty", "People must understand rigid forms, claim terms, document rules, and profile mismatches before acting."],
    ["What changed?", "The citizen starts with natural language or voice, then the app routes them into a guided verified workflow."],
    ["Why better?", "Mismatch prevention, plain-language status, document review, offline drafts, and human confirmation reduce mistakes."],
    ["Works today", "Login, profile switch, intent routing, document extraction, review, mock submission, grievance, and sync."],
    ["Still mocked", "EPFO records, Aadhaar/identity comparison, employer approval, banking, and government submission."],
    ["Safe scale path", "Replace mock repositories with authorized APIs while keeping validation, AI boundaries, and audit trails."]
  ];
  return `<section class="section hackathon-fit" aria-labelledby="fit-title">
    <p class="eyebrow">Judge-ready explanation</p>
    <h2 id="fit-title">Why this is different</h2>
    <div class="fit-grid">
      ${items.map(([title, copy]) => `
        <div class="fit-item"><strong>${title}</strong><span>${copy}</span></div>`).join("")}
    </div>
  </section>`;
}

function profileButton(profile) {
  const active = profile.id === state.activeProfileId ? "active" : "";
  return `<button class="profile-button ${active}" data-profile="${profile.id}">
    <strong>${escapeHtml(profile.name)}</strong><br><span class="hint">UAN ${profile.uan}</span>
  </button>`;
}

function assistantPanel() {
  const secondIntent = state.intent?.entities?.possibleSecondIntent
    ? "Choose profile correction first to prevent downstream issues."
    : "";
  const transcript = state.intent
    ? `<div class="result" role="status">
        <strong>${state.intent.intent}: ${state.intent.confidence}</strong>
        ${escapeHtml(state.intent.nextRecommendedAction)} ${secondIntent}
      </div>`
    : "";
  return `<section class="section assistant-box" aria-labelledby="assistant-title">
    <h2 id="assistant-title">${t("type")}</h2>
    <div class="mic-row">
      <button class="button" id="speak" aria-label="${t("speak")}">● ${t("speak")}</button>
      <button class="button secondary" data-fill="Mera naam galat hai aur PF ka paisa bhi nikalna hai">Hero phrase</button>
      <button class="button secondary" data-fill="passbook mein kitna paisa hai?">Balance phrase</button>
    </div>
    <label class="form-row">Citizen request<textarea class="textarea" id="intent-text">Mera naam galat hai aur PF ka paisa bhi nikalna hai</textarea></label>
    <button class="button" id="intent-submit">Understand request</button>
    ${transcript}
  </section>`;
}

function workflowPanel() {
  const extraction = state.documentResult?.extraction;
  const docFields = extraction
    ? Object.entries(extraction.fields).map(([key, field]) => `
        <div class="field-card">
          <div class="label">${key.replace("_", " ")}</div>
          <strong>${escapeHtml(field.value || "Needs review")}</strong>
          <p class="hint">${field.confidence >= 0.9 ? "High confidence" : "Needs review"}</p>
        </div>`).join("")
    : "";
  return `<section class="section workflow" aria-labelledby="workflow-title">
    <h2 id="workflow-title">Profile correction journey</h2>
    <div class="steps"><span class="step active">Intent</span>
      <span class="step ${state.documentResult ? "active" : ""}">Document</span>
      <span class="step ${state.correction ? "active" : ""}">Review</span></div>
    <p class="notice">Current PF record says "${escapeHtml(state.activeProfile.name)}",
      while the mock identity document says "${escapeHtml(state.activeProfile.identity.fullName)}".
      Review this before preparing a withdrawal request.</p>
    <button class="button secondary" id="extract-doc">Upload mock identity document</button>
    ${state.documentResult?.quality ? `<p class="hint" role="status">${escapeHtml(state.documentResult.quality.message)}</p>` : ""}
    ${docFields ? `<div class="field-grid">${docFields}</div>` : ""}
    <label class="form-row">Proposed name
      <input class="input" id="proposed-name"
        value="${escapeHtml(extraction?.fields?.full_name?.value || state.activeProfile.identity.fullName)}" />
    </label>
    <button class="button" id="prepare-correction">${t("review")}</button>
    ${state.correction ? `<div class="result"><strong>${escapeHtml(state.correction.rules.summary)}</strong>${escapeHtml(state.correction.message)}</div>` : ""}
  </section>`;
}

function statusPanel() {
  const claims = state.activeProfile.claims || [];
  return `<section class="section" aria-labelledby="status-title"><h2 id="status-title">Claims and grievance</h2>
    <ul class="data-list">${claims.map((claim) => `<li><span>${claim.type}</span><span class="value">${claim.status}</span></li>`).join("") || "<li><span>No claims</span><span class='value'>Empty state</span></li>"}</ul>
    <div class="mic-row"><button class="button secondary" id="explain-claim">Explain latest claim</button><button class="button secondary" id="draft-grievance">Draft grievance</button></div>
    <div id="claim-output" class="hint" aria-live="polite"></div>
  </section>`;
}

function accountsPanel() {
  return `<section class="section" aria-labelledby="accounts-title"><h2 id="accounts-title">${t("accounts")}</h2>
    <ul class="data-list">${state.activeProfile.members.map((member) => `
      <li><span>${escapeHtml(member.employer)}<br><span class="hint">${member.memberId}</span></span>
      <span class="value">₹${member.balance.toLocaleString("en-IN")}<br>
      <span class="hint">${member.status}</span></span></li>`).join("")}</ul>
    <p class="hint">Transfer and consolidation guidance is simulated. This prototype does not perform EPFO consolidation.</p>
  </section>`;
}

function offlinePanel() {
  return `<section class="section" aria-labelledby="offline-title"><h2 id="offline-title">Offline queue</h2>
    <p class="hint">Drafts use browser storage and idempotency keys, so duplicate sync attempts are rejected safely.</p>
    <div id="queue-list">${state.queue.length ? state.queue.map((item) => `
      <div class="queue-item"><strong>${item.operationType}</strong>
        <span>${item.status}, retries ${item.retryCount}</span><span class="hint">${item.id}</span>
      </div>`).join("") : "<p class='hint'>No queued drafts.</p>"}</div>
    <button class="button secondary" id="sync">${t("sync")}</button>
  </section>`;
}

function bindAppEvents() {
  bindUtilityEvents();
  document.querySelector("#language").addEventListener("change", (event) => {
    state.language = event.target.value;
    localStorage.setItem("language", state.language);
    renderApp();
  });
  document.querySelector("#logout").addEventListener("click", logout);
  document.querySelectorAll("[data-profile]").forEach((button) => button.addEventListener("click", switchProfile));
  document.querySelectorAll("[data-quick]").forEach((button) => button.addEventListener("click", quickAction));
  document.querySelectorAll("[data-service]").forEach((button) => button.addEventListener("click", serviceAction));
  document.querySelectorAll("[data-fill]").forEach((button) => button.addEventListener("click", () => { document.querySelector("#intent-text").value = button.dataset.fill; }));
  document.querySelector("#intent-submit").addEventListener("click", submitIntent);
  document.querySelector("#speak").addEventListener("click", mockVoice);
  document.querySelector("#extract-doc").addEventListener("click", extractDocument);
  document.querySelector("#prepare-correction").addEventListener("click", prepareCorrection);
  document.querySelector("#explain-claim").addEventListener("click", explainClaim);
  document.querySelector("#draft-grievance").addEventListener("click", draftGrievance);
  document.querySelector("#sync").addEventListener("click", syncQueue);
  document.querySelector("#simulate-offline").addEventListener("click", simulateOfflineDraft);
  document.querySelector("#scenario").value = state.demoScenario;
  document.querySelector("#scenario").addEventListener("change", (event) => {
    state.demoScenario = event.target.value;
    localStorage.setItem("demoScenario", state.demoScenario);
  });
}

function bindUtilityEvents() {
  document.querySelectorAll("[data-font]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = button.dataset.font === "larger" ? 1.12 : button.dataset.font === "smaller" ? 0.94 : 1;
      state.textScale = next;
      localStorage.setItem("textScale", String(next));
      document.documentElement.style.setProperty("--text-scale", state.textScale);
    });
  });
}

async function serviceAction(event) {
  const service = event.currentTarget.dataset.service;
  const phrases = {
    "Activate UAN": "profile ready hai kya?",
    "View Passbook": "passbook mein kitna paisa hai?",
    "Update KYC": "mera naam galat hai",
    "Withdraw PF": "PF ka paisa nikalna hai",
    "Track Claim": "claim status batao",
    "File Grievance": "pending claim ke liye grievance banao"
  };
  document.querySelector("#intent-text").value = phrases[service] || "PF account help";
  await submitIntent();
}

async function quickAction(event) {
  const phrases = { balance: "passbook mein kitna paisa hai?", fix: "mera naam galat hai", track: "claim status batao", grievance: "pending claim ke liye grievance banao" };
  document.querySelector("#intent-text").value = phrases[event.currentTarget.dataset.quick];
  await submitIntent();
}

async function submitIntent() {
  try {
    state.intent = await api("/api/v1/assistant/intent", { method: "POST", body: { profileId: state.activeProfileId, text: document.querySelector("#intent-text").value } });
    renderApp();
  } catch (err) {
    showMessage(err.message, true);
  }
}

async function mockVoice() {
  try {
    const result = await api("/api/v1/assistant/transcribe", { method: "POST", body: { profileId: state.activeProfileId } });
    document.querySelector("#intent-text").value = result.text;
    await submitIntent();
  } catch {
    showMessage("Voice is not available right now. You can type your request instead.", true);
  }
}

async function extractDocument() {
  try {
    state.documentResult = await api("/api/v1/documents/extract", {
      method: "POST",
      body: {
        profileId: state.activeProfileId,
        documentType: "identity",
        fileName: "mock-identity.png",
        mimeType: "image/png",
        size: 120000,
        scenario: state.demoScenario
      }
    });
    renderApp();
  } catch (err) {
    showMessage(err.message, true);
  }
}

async function prepareCorrection() {
  const proposedValue = document.querySelector("#proposed-name").value;
  if (state.network === "Offline") {
    enqueue("PROFILE_CORRECTION", { field: "name", proposedValue });
    renderApp();
    return;
  }
  try {
    state.correction = await api("/api/v1/profile/corrections/prepare", { method: "POST", body: { profileId: state.activeProfileId, field: "name", proposedValue, documentId: state.documentResult?.document?.id } });
    await loadActiveProfile();
  } catch (err) {
    enqueue("PROFILE_CORRECTION", { field: "name", proposedValue });
    showMessage(`${err.message} Saved locally.`, true);
  }
}

async function explainClaim() {
  const claim = state.activeProfile.claims[0];
  const output = document.querySelector("#claim-output");
  if (!claim) return output.textContent = "No mock claim exists for this profile.";
  const result = await api(`/api/v1/claims/${claim.id}`);
  output.textContent = result.explanation;
}

async function draftGrievance() {
  const claim = state.activeProfile.claims[0];
  const output = document.querySelector("#claim-output");
  if (!claim) return output.textContent = "No mock claim exists for this profile.";
  try {
    const result = await api("/api/v1/grievances/draft", { method: "POST", body: { profileId: state.activeProfileId, claimId: claim.id } });
    output.textContent = result.draft;
  } catch (err) {
    output.textContent = err.message;
  }
}

function simulateOfflineDraft() {
  setNetwork("Offline");
  enqueue("PROFILE_CORRECTION", { field: "name", proposedValue: state.activeProfile.identity.fullName });
  renderApp();
}

function enqueue(operationType, payload) {
  const item = { id: `local-${crypto.randomUUID()}`, createdAt: new Date().toISOString(), operationType, profileId: state.activeProfileId, retryCount: 0, status: "PENDING_SYNC", payloadVersion: 1, payload };
  state.queue = state.queue.filter((queued) => queued.id !== item.id).concat(item);
  localStorage.setItem("sugamOutbox", JSON.stringify(state.queue));
}

async function syncQueue() {
  if (!state.queue.length) return;
  if (state.network === "Offline") {
    showMessage("You are offline. Draft remains saved locally.", true);
    return;
  }
  const operations = state.queue.map((item) => ({ ...item, status: "SYNCING", retryCount: item.retryCount + 1 }));
  try {
    await api("/api/v1/sync", { method: "POST", headers: { "Idempotency-Key": `sync-${operations.map((item) => item.id).join("-")}` }, body: { operations } });
    state.queue = [];
    localStorage.setItem("sugamOutbox", "[]");
    renderApp();
  } catch (err) {
    state.queue = operations.map((item) => ({ ...item, status: "FAILED" }));
    localStorage.setItem("sugamOutbox", JSON.stringify(state.queue));
    showMessage(err.message, true);
  }
}

async function switchProfile(event) {
  const next = event.currentTarget.dataset.profile;
  if (next === state.activeProfileId) return;
  state.activeProfileId = next;
  state.intent = null;
  state.documentResult = null;
  state.correction = null;
  localStorage.setItem("activeProfileId", next);
  await loadActiveProfile();
}

async function logout() {
  await api("/api/v1/auth/logout", { method: "POST", body: {} });
  localStorage.removeItem("activeProfileId");
  state.user = null;
  renderLogin();
}

async function api(url, options = {}) {
  const init = { method: options.method || "GET", credentials: "include", headers: { "content-type": "application/json", ...(options.headers || {}) } };
  if (options.body) init.body = JSON.stringify(options.body);
  const response = await fetch(url, init);
  let data = {};
  try { data = await response.json(); } catch {}
  if (!response.ok) {
    const message = data.error?.message || "We couldn't complete that request right now. Your draft is safe.";
    if (options.silent) throw new Error(message);
    throw new Error(message);
  }
  return data;
}

function setNetwork(value) {
  state.network = value;
  if (state.user) renderApp();
}

function showMessage(message, isError = false) {
  state.message = message;
  state.error = isError ? message : "";
  alert(message);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
