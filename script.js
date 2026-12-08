// ==========================================
// PRAKTIKA — SUPABASE INTEGRATION
// ==========================================

const SUPABASE_URL =
  "https://uobjntrovqrxojmvljtx.supabase.co";

const SUPABASE_KEY =
  "sb_publishable__NgnyZyQ3a_tCAlOPlGfIQ_GOsN9Gt9";

const { createClient } = supabase;

const db = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let selectedImage = null;
let currentResult = null;
let currentUser = null;
let isRegisterMode = false;


// ==========================================
// ELEMENTS
// ==========================================

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");

const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authButton = document.getElementById("authButton");
const authMessage = document.getElementById("authMessage");

const usernameGroup = document.getElementById("usernameGroup");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const switchAuth = document.getElementById("switchAuth");
const resetPassword = document.getElementById("resetPassword");
const logoutButton = document.getElementById("logoutButton");

const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const imagePreview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("previewContainer");
const removeImage = document.getElementById("removeImage");

const generateButton = document.getElementById("generateButton");
const uploadMessage = document.getElementById("uploadMessage");
const loadingPanel = document.getElementById("loadingPanel");

const emptyState = document.getElementById("emptyState");
const resultContainer = document.getElementById("resultContainer");
const historyList = document.getElementById("historyList");


// ==========================================
// AUTHENTICATION
// ==========================================

function showAuth() {
  authSection.classList.remove("hidden");
  appSection.classList.add("hidden");
}

async function showApp(user) {
  currentUser = user;

  authSection.classList.add("hidden");
  appSection.classList.remove("hidden");

  const name =
    user.user_metadata?.username ||
    user.email?.split("@")[0] ||
    "Pengguna";

  document.getElementById("displayUsername").textContent = name;
  document.getElementById("userAvatar").textContent =
    name.charAt(0).toUpperCase();

  await renderHistory();
}

function updateAuthMode() {
  isRegisterMode = !isRegisterMode;

  authTitle.textContent = isRegisterMode
    ? "Buat Akun"
    : "Selamat Datang!";

  authDescription.textContent = isRegisterMode
    ? "Daftar untuk mulai menggunakan PRAKTIKA."
    : "Masuk dan mulai pengalaman belajar interaktif.";

  authButton.textContent = isRegisterMode
    ? "Daftar Sekarang"
    : "Masuk";

  switchAuth.textContent = isRegisterMode
    ? "Sudah punya akun? Masuk"
    : "Belum punya akun? Daftar";

  usernameGroup.classList.toggle("hidden", !isRegisterMode);
  usernameInput.required = isRegisterMode;

  authMessage.textContent = "";
}

switchAuth.addEventListener("click", updateAuthMode);


// ==========================================
// REGISTER AND LOGIN
// ==========================================

authForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const username = usernameInput.value.trim();

  if (password.length < 6) {
    authMessage.textContent =
      "Password minimal 6 karakter.";
    return;
  }

  if (isRegisterMode && !username) {
    authMessage.textContent =
      "Masukkan nama pengguna.";
    return;
  }

  authButton.disabled = true;
  authMessage.textContent = "Memproses...";

  try {
    let result;

    if (isRegisterMode) {
      result = await db.auth.signUp({
        email,
        password,
        options: {
          data: {
            username
          }
        }
      });

      if (result.error) throw result.error;

      if (result.data.session) {
        authMessage.textContent = "Pendaftaran berhasil!";
        await showApp(result.data.user);
        authForm.reset();
      } else {
        authMessage.textContent =
          "Pendaftaran berhasil. Periksa email untuk verifikasi sebelum masuk.";
      }

    } else {
      result = await db.auth.signInWithPassword({
        email,
        password
      });

      if (result.error) throw result.error;

      authMessage.textContent = "Login berhasil!";

      await showApp(result.data.user);
      authForm.reset();
    }

  } catch (error) {
    authMessage.textContent =
      error.message || "Terjadi kesalahan.";
  } finally {
    authButton.disabled = false;
  }
});


// ==========================================
// RESET PASSWORD
// ==========================================

resetPassword.addEventListener("click", async function() {
  const email = emailInput.value.trim();

  if (!email) {
    authMessage.textContent =
      "Masukkan email terlebih dahulu.";
    return;
  }

  try {
    const { error } = await db.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: window.location.origin
      }
    );

    if (error) throw error;

    authMessage.textContent =
      "Tautan reset password telah diminta. Periksa email kamu.";

  } catch (error) {
    authMessage.textContent = error.message;
  }
});


// ==========================================
// LOGOUT
// ==========================================

logoutButton.addEventListener("click", async function() {
  const { error } = await db.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  currentUser = null;
  currentResult = null;

  showAuth();
});


// ==========================================
// IMAGE UPLOAD
// ==========================================

fileInput.addEventListener("change", function(event) {
  const file = event.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png"];

  if (!allowedTypes.includes(file.type)) {
    uploadMessage.textContent =
      "Gunakan gambar JPG atau PNG.";
    fileInput.value = "";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    uploadMessage.textContent =
      "Ukuran gambar maksimal 10 MB.";
    fileInput.value = "";
    return;
  }

  selectedImage = file;

  imagePreview.src = URL.createObjectURL(file);

  previewContainer.classList.remove("hidden");
  uploadArea.classList.add("hidden");

  generateButton.disabled = false;
  uploadMessage.textContent = "";
});

removeImage.addEventListener("click", function() {
  if (imagePreview.src.startsWith("blob:")) {
    URL.revokeObjectURL(imagePreview.src);
  }

  selectedImage = null;
  fileInput.value = "";
  imagePreview.src = "";

  previewContainer.classList.add("hidden");
  uploadArea.classList.remove("hidden");

  generateButton.disabled = true;
});


// ==========================================
// NAVIGATION
// ==========================================

const navButtons = document.querySelectorAll(".nav-item");
const workspacePage = document.getElementById("workspacePage");
const historyPage = document.getElementById("historyPage");
const pageTitle = document.getElementById("pageTitle");

navButtons.forEach(button => {
  button.addEventListener("click", async function() {
    const page = this.dataset.page;

    navButtons.forEach(item =>
      item.classList.remove("active")
    );

    this.classList.add("active");

    if (page === "workspace") {
      workspacePage.classList.remove("hidden");
      historyPage.classList.add("hidden");
      pageTitle.textContent = "Workspace";
    }

    if (page === "history") {
      workspacePage.classList.add("hidden");
      historyPage.classList.remove("hidden");
      pageTitle.textContent = "Riwayat";

      await renderHistory();
    }
  });
});


// ==========================================
// SAVE HISTORY TO SUPABASE
// ==========================================

async function saveHistory(data) {
  if (!currentUser) return;

  const record = {
    user_id: currentUser.id,
    title: data.title || "Pembelajaran Baru",
    subject: data.subject || "Materi",
    description: data.description || "",
    concept: data.concept || "",
    steps: data.steps || [],
    discussion: data.discussion || "",
    visualization: {
      html: data.visualization || "",
      interaction: data.interaction || ""
    }
  };

  const { error } = await db
    .from("learning_history")
    .insert(record);

  if (error) {
    console.error("Gagal menyimpan riwayat:", error);
    uploadMessage.textContent =
      "Hasil tampil, tetapi riwayat gagal disimpan.";
  }

  await renderHistory();
}


// ==========================================
// GET HISTORY FROM SUPABASE
// ==========================================

async function renderHistory() {
  if (!currentUser) return;

  historyList.innerHTML = "<p>Memuat riwayat...</p>";

  const { data, error } = await db
    .from("learning_history")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    historyList.textContent =
      "Gagal memuat riwayat: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    historyList.innerHTML = `
      <div class="empty-state">
        <div class="empty-illustration">◷</div>
        <h3>Belum ada riwayat</h3>
        <p>Hasil pembelajaranmu akan tersimpan di sini.</p>
      </div>
    `;
    return;
  }

  historyList.innerHTML = data.map(item => `
    <div class="history-item">
      <div>
        <h4>${escapeHTML(item.title)}</h4>
        <p>
          ${escapeHTML(item.subject)}
          · ${new Date(item.created_at).toLocaleDateString("id-ID")}
        </p>
      </div>
      <button
        type="button"
        data-history-id="${item.id}"
        class="history-open-button"
      >
        Lihat
      </button>
    </div>
  `).join("");

  historyList.querySelectorAll(".history-open-button")
    .forEach(button => {
      button.addEventListener("click", () => {
        const item = data.find(
          entry => entry.id === button.dataset.historyId
        );

        if (!item) return;

        const savedVisualization = item.visualization || {};

        const result = {
          title: item.title,
          subject: item.subject,
          description: item.description,
          concept: item.concept,
          steps: item.steps,
          discussion: item.discussion,
          visualization: savedVisualization.html || "",
          interaction: savedVisualization.interaction || ""
        };

        renderResult(result);

        historyPage.classList.add("hidden");
        workspacePage.classList.remove("hidden");

        navButtons.forEach(nav =>
          nav.classList.toggle(
            "active",
            nav.dataset.page === "workspace"
          )
        );

        pageTitle.textContent = "Workspace";
      });
    });
}


// ==========================================
// RENDER RESULT
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function renderResult(data) {
  currentResult = data;

  emptyState.classList.add("hidden");
  resultContainer.classList.remove("hidden");

  document.getElementById("resultCategory").textContent =
    data.subject || "Materi";

  document.getElementById("resultTitle").textContent =
    data.title || "Hasil Pembelajaran";

  document.getElementById("resultDescription").textContent =
    data.description || "";

  document.getElementById("visualizationArea").innerHTML =
    data.visualization || "";

  document.getElementById("interactionArea").innerHTML =
    data.interaction || "";

  document.getElementById("conceptContent").textContent =
    data.concept || "";

  document.getElementById("stepsContent").innerHTML =
    Array.isArray(data.steps)
      ? "<ol>" + data.steps.map(step =>
          `<li>${escapeHTML(step)}</li>`
        ).join("") + "</ol>"
      : "";

  document.getElementById("discussionContent").textContent =
    data.discussion || "";

  await saveHistory(data);
}


// ==========================================
// AI GENERATION PLACEHOLDER
// ==========================================

generateButton.addEventListener("click", async function() {
  if (!selectedImage) {
    uploadMessage.textContent =
      "Unggah gambar LKPD terlebih dahulu.";
    return;
  }

  uploadMessage.textContent =
    "Fitur AI belum dihubungkan.";

  // Nanti fungsi ini akan mengirim gambar ke
  // backend AI yang aman, bukan langsung ke API
  // menggunakan secret key di browser.
});


// ==========================================
// DOWNLOAD HTML
// ==========================================

document.getElementById("downloadButton")
  .addEventListener("click", function() {

    if (!currentResult) {
      alert("Belum ada hasil pembelajaran.");
      return;
    }

    const data = currentResult;

    const steps = Array.isArray(data.steps)
      ? data.steps.map(step =>
          `<li>${escapeHTML(step)}</li>`
        ).join("")
      : "";

    const html = `
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(data.title)}</title>
<style>
body {
  font-family: Arial, sans-serif;
  background: #FAF6EE;
  color: #3A3128;
  padding: 24px;
  line-height: 1.7;
}
main {
  max-width: 850px;
  margin: auto;
}
section {
  background: white;
  padding: 22px;
  border-radius: 14px;
  margin: 18px 0;
}
</style>
</head>
<body>
<main>
<h1>${escapeHTML(data.title)}</h1>
<p>${escapeHTML(data.description)}</p>
<section>
<h2>Visualisasi</h2>
${data.visualization || ""}
${data.interaction || ""}
</section>
<section>
<h2>Konsep Pembelajaran</h2>
<p>${escapeHTML(data.concept)}</p>
</section>
<section>
<h2>Langkah Pembelajaran</h2>
<ol>${steps}</ol>
</section>
<section>
<h2>Fakta dan Pembahasan</h2>
<p>${escapeHTML(data.discussion)}</p>
</section>
</main>
</body>
</html>`;

    const blob = new Blob(
      [html],
      { type: "text/html;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "praktika-visualisasi.html";
    link.click();

    URL.revokeObjectURL(url);
});


// ==========================================
// INITIALIZE SESSION
// ==========================================

async function initializeApp() {
  showAuth();

  const { data, error } = await db.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  if (data.session) {
    await showApp(data.session.user);
  }
}

db.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    currentUser = null;
    showAuth();
  }
});

initializeApp();
