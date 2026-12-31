const SUPABASE_URL = "https://yemiblpqmoqaljvwwrub.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_pfkyXhX-t4zlswAYeJxcMg_SzTwztuv";
const DEFAULT_WHATSAPP_NUMBER = "94700000000";
const DRAFT_STORAGE_KEY = "paper_hub_admin_draft_v1";
const LOCAL_ADMIN_KEY = "paper_hub_admin_account_v1";
const ADMIN_SESSION_KEY = "paper_hub_admin_logged_in_v1";

const supabaseClient =
  window.supabase && SUPABASE_URL.startsWith("https://")
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const TERM_ORDER = {
  "1ஆம் தவணை": 1,
  "2ஆம் தவணை": 2,
  "3ஆம் தவணை": 3,
  "விசேட தொகுப்பு": 4,
};

// Auth DOM
const authGate = document.getElementById("authGate");
const adminDashboard = document.getElementById("adminDashboard");
const authHeading = document.getElementById("authHeading");
const authSubtext = document.getElementById("authSubtext");
const showLoginTab = document.getElementById("showLoginTab");
const showRegisterTab = document.getElementById("showRegisterTab");
const authForm = document.getElementById("authForm");
const adminEmailInput = document.getElementById("adminEmailInput");
const adminPasswordInput = document.getElementById("adminPasswordInput");
const confirmPasswordBox = document.getElementById("confirmPasswordBox");
const adminConfirmPasswordInput = document.getElementById("adminConfirmPasswordInput");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const authStatus = document.getElementById("authStatus");
const adminUserLabel = document.getElementById("adminUserLabel");
const logoutBtn = document.getElementById("logoutBtn");

// Dashboard DOM
const form = document.getElementById("paperForm");
const gradeInput = document.getElementById("gradeInput");
const termInput = document.getElementById("termInput");
const subjectInput = document.getElementById("subjectInput");
const titleInput = document.getElementById("titleInput");
const typeInput = document.getElementById("typeInput");
const freeDriveBox = document.getElementById("freeDriveBox");
const pdfUrlInput = document.getElementById("pdfUrlInput");
const paidFieldsBox = document.getElementById("paidFieldsBox");
const priceInput = document.getElementById("priceInput");
const whatsappUrlInput = document.getElementById("whatsappUrlInput");
const saveDraftBtn = document.getElementById("saveDraftBtn");
const clearDraftBtn = document.getElementById("clearDraftBtn");
const statusMsg = document.getElementById("statusMsg");
const tableBody = document.getElementById("papersTableBody");
const refreshBtn = document.getElementById("refreshBtn");
const paperCountBadge = document.getElementById("paperCountBadge");

let authMode = "login"; // "login" | "register"
let cachedPapers = [];

function preventDoubleTapZoom() {
  let lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );
}

function showBanner(el, text, type = "success") {
  if (!el) return;
  if (!text) {
    el.textContent = "";
    el.classList.add("hidden");
    el.classList.remove("error", "warning");
    return;
  }
  el.textContent = text;
  el.classList.remove("hidden", "error", "warning");
  if (type === "error") el.classList.add("error");
  if (type === "warning") el.classList.add("warning");
}

function switchAuthTab(mode) {
  authMode = mode;
  const isRegister = mode === "register";

  showLoginTab.classList.toggle("active", !isRegister);
  showRegisterTab.classList.toggle("active", isRegister);
  confirmPasswordBox.classList.toggle("hidden", !isRegister);
  adminConfirmPasswordInput.required = isRegister;

  authHeading.textContent = isRegister ? "Register Admin" : "Admin Login";
  authSubtext.textContent = isRegister
    ? "முதல் முறையாக Admin கணக்கை உருவாக்கவும்."
    : "நிர்வாகப் பலகத்தைத் திறக்க Admin கணக்கில் உள்நுழையவும்.";
  authSubmitBtn.textContent = isRegister ? "கணக்கை உருவாக்கு (Register)" : "உள்நுழைக (Login)";
  showBanner(authStatus, "");
}

function setDashboardUnlocked(isUnlocked, emailText = "") {
  authGate.classList.toggle("hidden", isUnlocked);
  adminDashboard.classList.toggle("hidden", !isUnlocked);
  if (isUnlocked && adminUserLabel && emailText) {
    adminUserLabel.textContent = `Admin: ${emailText}`;
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const email = adminEmailInput.value.trim().toLowerCase();
  const password = adminPasswordInput.value;

  if (!email || password.length < 6) {
    showBanner(authStatus, "சரியான Email மற்றும் குறைந்தது 6 எழுத்து Password உள்ளிடவும்.", "error");
    return;
  }

  authSubmitBtn.disabled = true;
  showBanner(authStatus, "சரிபார்க்கப்படுகிறது...", "warning");

  try {
    if (authMode === "register") {
      const confirmPass = adminConfirmPasswordInput.value;
      if (password !== confirmPass) {
        showBanner(authStatus, "இரண்டு Password-உம் ஒன்றாக இல்லை.", "error");
        authSubmitBtn.disabled = false;
        return;
      }

      if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.signUp === "function") {
        const { data, error } = await supabaseClient.auth.signUp({ email, password });
        if (!error) {
          localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify({ email, password }));
          sessionStorage.setItem(ADMIN_SESSION_KEY, email);
          authSubmitBtn.disabled = false;
          setDashboardUnlocked(true, data?.user?.email || email);
          await loadPapers();
          return;
        }
      }

      // Local fallback register
      localStorage.setItem(LOCAL_ADMIN_KEY, JSON.stringify({ email, password }));
      sessionStorage.setItem(ADMIN_SESSION_KEY, email);
      authSubmitBtn.disabled = false;
      setDashboardUnlocked(true, email);
      await loadPapers();
      return;
    }

    // Login mode
    if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.signInWithPassword === "function") {
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (!error && data?.user) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, data.user.email || email);
        authSubmitBtn.disabled = false;
        setDashboardUnlocked(true, data.user.email || email);
        await loadPapers();
        return;
      }
    }

    const savedRaw = localStorage.getItem(LOCAL_ADMIN_KEY);
    if (savedRaw) {
      const saved = JSON.parse(savedRaw);
      if (saved.email === email && saved.password === password) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, email);
        authSubmitBtn.disabled = false;
        setDashboardUnlocked(true, email);
        await loadPapers();
        return;
      }
    }

    showBanner(authStatus, "Email அல்லது Password தவறு. Register Admin tab மூலம் கணக்கு உருவாக்கவும்.", "error");
  } catch (err) {
    showBanner(authStatus, "Login பிழை: " + (err.message || "மீண்டும் முயற்சிக்கவும்"), "error");
  }

  authSubmitBtn.disabled = false;
}

async function handleLogout() {
  try {
    if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.signOut === "function") {
      await supabaseClient.auth.signOut();
    }
  } catch (err) {
    // ignore
  }
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  adminPasswordInput.value = "";
  adminConfirmPasswordInput.value = "";
  setDashboardUnlocked(false);
  switchAuthTab("login");
}

async function checkExistingSession() {
  try {
    if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.getSession === "function") {
      const { data } = await supabaseClient.auth.getSession();
      if (data?.session?.user?.email) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, data.session.user.email);
        setDashboardUnlocked(true, data.session.user.email);
        await loadPapers();
        return;
      }
    }
  } catch (err) {
    // ignore
  }

  const sessionEmail = sessionStorage.getItem(ADMIN_SESSION_KEY);
  if (sessionEmail) {
    setDashboardUnlocked(true, sessionEmail);
    await loadPapers();
    return;
  }

  setDashboardUnlocked(false);
}

function toDrivePreviewUrl(url) {
  if (!url) return "";
  const clean = String(url).trim();
  const match =
    clean.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    clean.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return clean.split("#")[0];
}

function buildWhatsAppOrderUrl(customUrl, { grade, subject, term, title, price }) {
  const trimmed = String(customUrl || "").trim();
  if (trimmed) return trimmed;

  const text = encodeURIComponent(
    `வணக்கம் Paper Hub! எனக்கு இந்த வினாத்தாள் வேண்டும்:\n` +
      `• தரம்: தரம் ${grade}\n` +
      `• தவணை: ${term}\n` +
      `• பாடம்: ${subject}\n` +
      `• தலைப்பு: ${title}\n` +
      `• கட்டணம்: Rs. ${price}`
  );
  return `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${text}`;
}

function toggleTypeFields() {
  const isPaid = typeInput.value === "paid";

  freeDriveBox.classList.toggle("hidden", isPaid);
  paidFieldsBox.classList.toggle("hidden", !isPaid);

  pdfUrlInput.required = !isPaid;

  if (!isPaid) {
    priceInput.value = "0";
    whatsappUrlInput.value = "";
  } else if (!Number(priceInput.value)) {
    priceInput.value = "200";
  }
}

function saveFormDraft(showMessage = false) {
  try {
    const draft = {
      grade: gradeInput.value,
      term: termInput.value,
      subject: subjectInput.value,
      title: titleInput.value,
      type: typeInput.value,
      pdfUrl: pdfUrlInput.value,
      price: priceInput.value,
      whatsappUrl: whatsappUrlInput.value,
    };
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    if (showMessage) {
      showBanner(statusMsg, "Draft சேமிக்கப்பட்டது!", "success");
    }
  } catch (err) {
    if (showMessage) {
      showBanner(statusMsg, "Draft சேமிக்க முடியவில்லை.", "error");
    }
  }
}

function restoreFormDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return;
    const draft = JSON.parse(raw);
    if (!draft || typeof draft !== "object") return;

    if (draft.grade) gradeInput.value = draft.grade;
    if (draft.term) termInput.value = draft.term;
    if (typeof draft.subject === "string") subjectInput.value = draft.subject;
    if (typeof draft.title === "string") titleInput.value = draft.title;
    if (draft.type === "free" || draft.type === "paid") {
      typeInput.value = draft.type;
    }

    toggleTypeFields();

    if (typeof draft.pdfUrl === "string") pdfUrlInput.value = draft.pdfUrl;
    if (draft.type === "paid") {
      if (draft.price !== undefined) priceInput.value = draft.price;
      if (typeof draft.whatsappUrl === "string") whatsappUrlInput.value = draft.whatsappUrl;
    }
  } catch (err) {
    // ignore
  }
}

function clearFormDraft(showMessage = true) {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (err) {
    // ignore
  }
  const currentGrade = gradeInput.value;
  form.reset();
  gradeInput.value = currentGrade;
  toggleTypeFields();
  if (showMessage) {
    showBanner(statusMsg, "Draft அழிக்கப்பட்டது.", "success");
  }
}

function sortPapersInOrder(rows) {
  return [...rows].sort((a, b) => {
    const gradeDiff = Number(a.grade || 0) - Number(b.grade || 0);
    if (gradeDiff !== 0) return gradeDiff;

    const termA = TERM_ORDER[a.term] || 99;
    const termB = TERM_ORDER[b.term] || 99;
    if (termA !== termB) return termA - termB;

    return String(b.id || "").localeCompare(String(a.id || ""), undefined, { numeric: true });
  });
}

function isDuplicatePaper(newPayload, existingRows) {
  const normGrade = String(newPayload.grade || "").trim();
  const normTerm = String(newPayload.term || "").trim().toLowerCase();
  const normSubject = String(newPayload.subject || "").trim().toLowerCase();
  const normTitle = String(newPayload.title || "").trim().toLowerCase();

  return existingRows.some((row) => {
    const sameGrade = String(row.grade || "").trim() === normGrade;
    const sameTerm = String(row.term || "").trim().toLowerCase() === normTerm;
    const sameSubject = String(row.subject || "").trim().toLowerCase() === normSubject;
    const sameTitle = String(row.title || "").trim().toLowerCase() === normTitle;
    return sameGrade && sameTerm && sameSubject && sameTitle;
  });
}

async function loadPapers() {
  if (!supabaseClient) {
    showBanner(statusMsg, "Supabase இணைப்பு இல்லை.", "error");
    return;
  }

  const { data, error } = await supabaseClient
    .from("papers")
    .select("*")
    .limit(5000);

  if (error) {
    showBanner(statusMsg, "பட்டியலை ஏற்ற முடியவில்லை: " + error.message, "error");
    return;
  }

  cachedPapers = data || [];
  renderTable(sortPapersInOrder(cachedPapers));
}

function renderTable(rows) {
  if (paperCountBadge) {
    paperCountBadge.textContent = `${rows.length} வினாத்தாள்கள்`;
  }

  if (!rows.length) {
    tableBody.innerHTML = `<tr><td colspan="6">வினாத்தாள்கள் எதுவும் இல்லை.</td></tr>`;
    return;
  }

  tableBody.innerHTML = rows
    .map((paper) => {
      const badgeHtml = paper.is_paid
        ? `<span class="badge-paid">கட்டணம் • Rs. ${escapeHtml(paper.price || 0)}</span>`
        : `<span class="badge-free">இலவசம் (Free)</span>`;

      const linkUrl = paper.pdf_url || "#";
      const linkLabel = paper.is_paid ? "WhatsApp" : "Drive PDF";

      return `
        <tr>
          <td><strong>தரம் ${escapeHtml(paper.grade)}</strong></td>
          <td>${escapeHtml(paper.term)}</td>
          <td>
            <span class="paper-sub">${escapeHtml(paper.subject)}</span>
            ${escapeHtml(paper.title)}
          </td>
          <td>${badgeHtml}</td>
          <td>
            <a class="link-chip" href="${escapeAttr(linkUrl)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(linkLabel)}
            </a>
          </td>
          <td>
            <button type="button" class="btn-delete" data-delete-id="${escapeAttr(paper.id)}">
              நீக்கு
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

async function handleSubmit(e) {
  e.preventDefault();
  if (!supabaseClient) return;

  const grade = gradeInput.value;
  const term = termInput.value;
  const subject = subjectInput.value.trim();
  const title = titleInput.value.trim();
  const isPaid = typeInput.value === "paid";
  const price = isPaid ? Math.max(0, Number(priceInput.value || 0)) : 0;

  const finalUrl = isPaid
    ? buildWhatsAppOrderUrl(whatsappUrlInput.value, { grade, subject, term, title, price })
    : toDrivePreviewUrl(pdfUrlInput.value);

  if (!finalUrl) {
    showBanner(statusMsg, "இணைப்பு அவசியம்.", "error");
    return;
  }

  const payload = {
    grade,
    term,
    subject,
    title,
    is_paid: isPaid,
    price,
    pdf_url: finalUrl,
  };

  if (isDuplicatePaper(payload, cachedPapers)) {
    showBanner(statusMsg, "This paper already exists! (இந்த வினாத்தாள் ஏற்கனவே உள்ளது)", "warning");
    return;
  }

  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;
  showBanner(statusMsg, "சேமிக்கப்படுகிறது...", "warning");

  const { error } = await supabaseClient.from("papers").insert([payload]);

  submitBtn.disabled = false;

  if (error) {
    showBanner(statusMsg, "சேமிக்க முடியவில்லை: " + error.message, "error");
    return;
  }

  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (err) {
    // ignore
  }

  const currentGrade = gradeInput.value;
  form.reset();
  gradeInput.value = currentGrade;
  toggleTypeFields();
  showBanner(statusMsg, "வினாத்தாள் வெற்றிகரமாகச் சேர்க்கப்பட்டது!", "success");
  await loadPapers();
}

async function handleTableClick(e) {
  const btn = e.target.closest("[data-delete-id]");
  if (!btn || !supabaseClient) return;

  const rawId = btn.getAttribute("data-delete-id");
  if (!rawId) return;

  const filterId = /^\d+$/.test(rawId) ? Number(rawId) : rawId;

  btn.disabled = true;
  btn.textContent = "நீக்குகிறது...";
  showBanner(statusMsg, "வினாத்தாள் நீக்கப்படுகிறது...", "warning");

  const { error } = await supabaseClient
    .from("papers")
    .delete()
    .eq("id", filterId);

  if (error) {
    btn.disabled = false;
    btn.textContent = "நீக்கு";
    showBanner(statusMsg, "நீக்க முடியவில்லை: " + error.message, "error");
    return;
  }

  showBanner(statusMsg, "வினாத்தாள் நீக்கப்பட்டது.", "success");
  await loadPapers();
}

function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

showLoginTab.addEventListener("click", () => switchAuthTab("login"));
showRegisterTab.addEventListener("click", () => switchAuthTab("register"));
authForm.addEventListener("submit", handleAuthSubmit);
logoutBtn.addEventListener("click", handleLogout);

typeInput.addEventListener("change", () => {
  toggleTypeFields();
  saveFormDraft(false);
});
form.addEventListener("input", () => saveFormDraft(false));
form.addEventListener("change", () => saveFormDraft(false));
saveDraftBtn.addEventListener("click", () => saveFormDraft(true));
clearDraftBtn.addEventListener("click", () => clearFormDraft(true));
form.addEventListener("submit", handleSubmit);
refreshBtn.addEventListener("click", loadPapers);
tableBody.addEventListener("click", handleTableClick);

document.addEventListener("DOMContentLoaded", () => {
  preventDoubleTapZoom();
  toggleTypeFields();
  restoreFormDraft();
  checkExistingSession();
});