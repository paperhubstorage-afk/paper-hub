/* =========================================================
   PAPER HUB - COMPLETE FRONT PAGE SCRIPT
   Grade 1-13 | Free Drive Kalvi.lk Preview | Paid WhatsApp
   ========================================================= */

// 1. SUPABASE CONFIGURATION
const SUPABASE_URL = "https://yemiblpqmoqaljvwwrub.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_pfkyXhX-t4zlswAYeJxcMg_SzTwztuv";

let supabaseClient = null;

if (window.supabase && SUPABASE_URL.startsWith("https://")) {
    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );
}

// 2. WHATSAPP OWNER CONFIGURATION
const OWNER_WHATSAPP = "94760116061";

// 3. GRADES LIST
const GRADES_LIST = [
    { grade: 1, label: "தரம் 1", stage: "ஆரம்பப் பிரிவு", sub: "Grade 1 ", page: "grades/grade-1.html" },
    { grade: 2, label: "தரம் 2", stage: "ஆரம்பப் பிரிவு", sub: "Grade 2 ", page: "grades/grade-2.html" },
    { grade: 3, label: "தரம் 3", stage: "ஆரம்பப் பிரிவு", sub: "Grade 3 ", page: "grades/grade-3.html" },
    { grade: 4, label: "தரம் 4", stage: "ஆரம்பப் பிரிவு", sub: "Grade 4 ", page: "grades/grade-4.html" },
    { grade: 5, label: "தரம் 5", stage: "புலமைப்பரிசில்", sub: "Grade 5 ", page: "grades/grade-5.html" },
    { grade: 6, label: "தரம் 6", stage: "கனிஷ்ட இடைநிலை", sub: "Grade 6 ", page: "grades/grade-6.html" },
    { grade: 7, label: "தரம் 7", stage: "கனிஷ்ட இடைநிலை", sub: "Grade 7 ", page: "grades/grade-7.html" },
    { grade: 8, label: "தரம் 8", stage: "கனிஷ்ட இடைநிலை", sub: "Grade 8 ", page: "grades/grade-8.html" },
    { grade: 9, label: "தரம் 9", stage: "கனிஷ்ட இடைநிலை", sub: "Grade 9 ", page: "grades/grade-9.html" },
    { grade: 10, label: "தரம் 10", stage: "சாதாரண தரம் (O/L)", sub: "Grade 10", page: "grades/grade-10.html" },
    { grade: 11, label: "தரம் 11", stage: "சாதாரண தரம் (O/L)", sub: "Grade 11 ", page: "grades/grade-11.html" },
    { grade: 12, label: "தரம் 12", stage: "உயர் தரம் (A/L)", sub: "Grade 12 ", page: "grades/grade-12.html" },
    { grade: 13, label: "தரம் 13", stage: "உயர் தரம் (A/L)", sub: "Grade 13 ", page: "grades/grade-13.html" }
];

let currentUser = null;
let isSignUpMode = false;

// 4. PAGE INITIALIZATION
document.addEventListener("DOMContentLoaded", async () => {
    renderGradeCards();
    hidePaperNumbers();
    await checkSession();
});

// 5. GRADE NAVIGATION
function renderGradeCards() {
    const grid = document.getElementById("gradesGrid");
    if (!grid) return;

    const fragment = document.createDocumentFragment();

    GRADES_LIST.forEach(item => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `grade-tile grade-${item.grade}`;

        btn.innerHTML = `
            <div class="tile-top">
                <span class="tile-badge">${item.grade}</span>
                <span class="tile-section-tag">${item.stage}</span>
            </div>
            <div>
                <div class="tile-title">${item.label}</div>
                <div class="tile-sub">${item.sub}</div>
            </div>
            <div class="tile-footer">
                <span>பக்கத்தைத் திற</span>
                <i class="fa-solid fa-arrow-right"></i>
            </div>
        `;

        btn.addEventListener("click", () => {
            window.location.href = item.page;
        });

        fragment.appendChild(btn);
    });

    grid.replaceChildren(fragment);
}

// 6. SUPABASE AUTH SESSION (OPTIONAL FOR STUDENTS)
async function checkSession() {
    if (!supabaseClient) return;

    try {
        const { data, error } = await supabaseClient.auth.getSession();
        if (error) throw error;
        currentUser = data?.session?.user || null;
        updateAuthUI();
    } catch (error) {
        console.error("Session error:", error.message);
    }
}

function updateAuthUI() {
    const authBtnText = document.getElementById("authBtnText");
    const authForm = document.getElementById("authForm");
    const authSwitch = document.querySelector(".auth-switch");
    const userProfileBox = document.getElementById("userProfileBox");
    const loggedUserEmail = document.getElementById("loggedUserEmail");

    if (currentUser) {
        if (authBtnText) authBtnText.textContent = "My Account";
        if (authForm) authForm.style.display = "none";
        if (authSwitch) authSwitch.style.display = "none";
        if (userProfileBox) userProfileBox.style.display = "block";
        if (loggedUserEmail) loggedUserEmail.textContent = `Logged: ${currentUser.email}`;
    } else {
        if (authBtnText) authBtnText.textContent = "Login";
        if (authForm) authForm.style.display = "block";
        if (authSwitch) authSwitch.style.display = "block";
        if (userProfileBox) userProfileBox.style.display = "none";
    }
}

function toggleAuthMode() {
    isSignUpMode = !isSignUpMode;

    const title = document.getElementById("authTitle");
    const submit = document.getElementById("authSubmitBtn");
    const switchText = document.getElementById("authSwitchText");
    const switchBtn = document.getElementById("authSwitchBtn");

    if (title) {
        title.textContent = isSignUpMode ? "Create a new Account" : "Login to paper hub account";
    }
    if (submit) {
        submit.textContent = isSignUpMode ? "Sign Up" : "Login";
    }
    if (switchText) {
        switchText.textContent = isSignUpMode ? "Do you already have an account?" : "Are you a new user?";
    }
    if (switchBtn) {
        switchBtn.textContent = isSignUpMode ? "Login" : "Create a new account";
    }
}

async function handleAuth(e) {
    e.preventDefault();

    const email = document.getElementById("authEmail")?.value.trim();
    const password = document.getElementById("authPassword")?.value;

    if (!supabaseClient) {
        alert("Supabase connection failed. Please check configuration.");
        return;
    }

    try {
        if (isSignUpMode) {
            const { error } = await supabaseClient.auth.signUp({ email, password });
            if (error) throw error;
            alert("Account created! Please check your email.");
        } else {
            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
            if (error) throw error;
            currentUser = data.user;
            updateAuthUI();
            closeModal("authModal");
        }
    } catch (error) {
        alert("Authentication error: " + error.message);
    }
}

async function handleLogout() {
    if (supabaseClient) {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
            alert("Logout error: " + error.message);
            return;
        }
    }
    currentUser = null;
    updateAuthUI();
    closeModal("authModal");
}

function openAuthModal() {
    document.getElementById("authModal")?.classList.add("show");
}

function closeModal(id) {
    document.getElementById(id)?.classList.remove("show");
}

function handleBackdropClick(event, id) {
    if (event.target.id === id) {
        closeModal(id);
    }
}

// 7. GOOGLE DRIVE URL HELPERS (KALVI.LK STYLE PREVIEW)
function toGoogleDrivePreviewUrl(url) {
    if (!url) return "";
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    return url;
}

function toGoogleDriveDownloadUrl(url) {
    if (!url) return "#";
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
        return `https://drive.google.com/uc?export=download&id=${match[1]}`;
    }
    return url;
}

// 8. FREE PAPER PREVIEW (NO LOGIN, NO AUTO-ZOOM)
function openFreeDrivePaper(paper) {
    const rawUrl = typeof paper === "string" ? paper : paper?.pdf_url;
    const title = typeof paper === "string" ? "Paper Hub Preview" : (paper?.title || "Paper Hub Preview");
    if (!rawUrl) return;

    const previewUrl = toGoogleDrivePreviewUrl(rawUrl);
    const downloadUrl = toGoogleDriveDownloadUrl(rawUrl);

    // Support existing pdfModal if present in HTML
    const pdfModal = document.getElementById("pdfModal");
    const pdfFrame = document.getElementById("pdfFrame");
    const pdfTitle = document.getElementById("pdfTitle") || document.getElementById("viewerTitle");
    const dlBtn = document.getElementById("downloadPdfBtn");

    if (pdfModal && pdfFrame) {
        if (pdfTitle) pdfTitle.textContent = title;
        pdfFrame.style.transform = "none";
        pdfFrame.src = previewUrl;
        if (dlBtn) dlBtn.href = downloadUrl;
        pdfModal.classList.add("active");
        return;
    }

    // Fallback: Kalvi.lk style inline preview box
    let box = document.getElementById("kalviPreviewContainer");
    if (!box) {
        box = document.createElement("div");
        box.id = "kalviPreviewContainer";
        (document.querySelector("main") || document.body).prepend(box);
    }

    box.innerHTML = `
        <div class="paper-preview-box" style="margin: 16px auto; max-width: 960px; display: flex; flex-direction: column;">
            <div class="pdf-header">
                <h3>${title}</h3>
                <div class="pdf-controls">
                    <a href="${downloadUrl}" target="_blank" rel="noopener" class="btn-glass btn-primary">Download</a>
                    <button type="button" onclick="closePDF()">மூடு</button>
                </div>
            </div>
            <iframe class="paper-preview-frame" src="${previewUrl}" allow="autoplay"></iframe>
        </div>
    `;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closePDF() {
    const pdfModal = document.getElementById("pdfModal");
    const pdfFrame = document.getElementById("pdfFrame");
    if (pdfModal) pdfModal.classList.remove("active");
    if (pdfFrame) pdfFrame.src = "";

    const inlineBox = document.getElementById("kalviPreviewContainer");
    if (inlineBox) inlineBox.remove();
}

function fullscreenPDF() {
    const viewer = document.querySelector(".pdf-container") || document.querySelector(".paper-preview-box");
    if (!viewer) return;

    if (!document.fullscreenElement) {
        viewer.requestFullscreen?.();
    } else {
        document.exitFullscreen?.();
    }
}

// 9. PAID PAPER -> DIRECT WHATSAPP ORDER (NO LOGIN REQUIRED)
function buyPaperViaWhatsApp(paper) {
    if (!paper) return;

    const msg =
        `வணக்கம் Paper Hub!\n\n` +
        `நான் கீழே உள்ள கட்டண வினாத்தாளை வாங்க விரும்புகிறேன்:\n` +
        `• வினாத்தாள் (Paper): ${paper.title || "-"}\n` +
        `• தரம் (Grade): ${paper.grade || "-"}\n` +
        `• பாடம் (Subject): ${paper.subject || "-"}\n` +
        `• தவணை (Term): ${paper.term || "-"}\n` +
        `• கட்டணம் (Price): Rs. ${paper.price || 0}\n\n` +
        `பணம் அனுப்பிய ரசீதை (Receipt) இதனுடன் அனுப்புகிறேன்.`;

    const waUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
}

// Backward-compatible helper if any grade page calls old function name
function buyPremiumPaper(paperTitle, paperPrice, grade = "-", subject = "-", term = "-") {
    buyPaperViaWhatsApp({
        title: paperTitle,
        price: paperPrice,
        grade,
        subject,
        term
    });
}

// 10. HIDE PAPER NUMBERS
function hidePaperNumbers() {
    document.querySelectorAll(
        ".paper-number, .paper-count, .count-badge, .item-index, .paper-count-badge"
    ).forEach(el => {
        el.style.display = "none";
    });
}
function toGoogleDrivePreviewUrl(url) {
    if (!url) return "";

    const match =
        url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
        url.match(/[?&]id=([a-zA-Z0-9_-]+)/);

    if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
    }

    return url;
}// 1. எந்த Google Drive இணைப்பிலிருந்தும் FILE_ID எடுக்கும் Function
function extractGoogleDriveId(url) {
    if (!url || typeof url !== "string") return "";

    const trimmed = url.trim();

    // வடிவம் 1: https://drive.google.com/file/d/FILE_ID/view?usp=sharing
    const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch && fileMatch[1]) return fileMatch[1];

    // வடிவம் 2: https://drive.google.com/open?id=FILE_ID அல்லது uc?id=FILE_ID
    const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (queryMatch && queryMatch[1]) return queryMatch[1];

    // வடிவம் 3: https://drive.google.com/d/FILE_ID
    const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (dMatch && dMatch[1]) return dMatch[1];

    return "";
}

// 2. எப்போதும் /preview இணைப்பாக மாற்றும் Function
function toGoogleDrivePreviewUrl(url) {
    const fileId = extractGoogleDriveId(url);
    if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return (url || "").trim();
}

// 3. நேரடி Fallback இணைப்பு (Direct Drive View / Fallback URL)
function toGoogleDriveDirectUrl(url) {
    const fileId = extractGoogleDriveId(url);
    if (fileId) {
        return `https://drive.google.com/file/d/${fileId}/view`;
    }
    return (url || "").trim() || "#";
}

// 4. Preview திறக்கும்போது /preview + Direct Open Fallback இணைக்கும் Function
function openFreeDrivePaper(paper) {
    const rawUrl = typeof paper === "string" ? paper : paper?.pdf_url;
    const title = typeof paper === "string"
        ? "Paper Hub Preview"
        : (paper?.title || "Paper Hub Preview");

    if (!rawUrl) return;

    const previewUrl = toGoogleDrivePreviewUrl(rawUrl);
    const fallbackUrl = toGoogleDriveDirectUrl(rawUrl);

    const pdfModal = document.getElementById("pdfModal");
    const pdfFrame = document.getElementById("pdfFrame");
    const pdfTitle = document.getElementById("pdfTitle") || document.getElementById("viewerTitle");
    const fallbackLink = document.getElementById("openDriveFallbackBtn") || document.getElementById("downloadPdfBtn");

    if (fallbackLink) {
        fallbackLink.href = fallbackUrl;
        fallbackLink.target = "_blank";
        fallbackLink.rel = "noopener noreferrer";
    }

    if (pdfModal && pdfFrame) {
        if (pdfTitle) pdfTitle.textContent = title;
        pdfFrame.style.transform = "none";
        pdfFrame.src = previewUrl;
        pdfModal.classList.add("active");
        return;
    }

    let box = document.getElementById("kalviPreviewContainer");
    if (!box) {
        box = document.createElement("div");
        box.id = "kalviPreviewContainer";
        (document.querySelector("main") || document.body).prepend(box);
    }

    box.innerHTML = `
        <div class="paper-preview-box" style="margin: 16px auto; max-width: 960px; display: flex; flex-direction: column;">
            <div class="pdf-header">
                <h3>${title}</h3>
                <div class="pdf-controls">
                    <a href="${fallbackUrl}" target="_blank" rel="noopener noreferrer" class="btn-glass btn-primary">
                        Drive-இல் திற
                    </a>
                    <button type="button" onclick="closePDF()">மூடு</button>
                </div>
            </div>
            <iframe class="paper-preview-frame" src="${previewUrl}" allow="autoplay"></iframe>
        </div>
    `;

    box.scrollIntoView({ behavior: "smooth", block: "start" });
}