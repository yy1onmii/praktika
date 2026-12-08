
// ==========================================
// PRAKTIKA — MAIN JAVASCRIPT
// ==========================================

// Penyimpanan riwayat dan sesi demo
const HISTORY_KEY = "praktika_history";
const SESSION_KEY = "praktika_session";

let selectedImage = null;
let currentResult = null;
let isRegisterMode = false;


// ==========================================
// ELEMENT REFERENCES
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
// AUTHENTICATION — DEMO MODE
// ==========================================

// Catatan:
// Ini hanya simulasi tampilan login.
// Belum merupakan sistem autentikasi sungguhan.
// Jangan gunakan untuk menyimpan password asli.

function showAuth() {
  authSection.classList.remove("hidden");
  appSection.classList.add("hidden");
}

function showApp(user) {
  authSection.classList.add("hidden");
  appSection.classList.remove("hidden");

  const name = user.username || user.email.split("@")[0];

  document.getElementById("displayUsername").textContent = name;
  document.getElementById("userAvatar").textContent =
    name.charAt(0).toUpperCase();

  renderHistory();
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

authForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const username = usernameInput.value.trim();

  if (password.length < 6) {
    authMessage.textContent =
      "Password minimal harus 6 karakter.";
    return;
  }

  if (isRegisterMode && !username) {
    authMessage.textContent =
      "Silakan masukkan nama pengguna.";
    return;
  }

  const user = {
    email: email,
    username: isRegisterMode
      ? username
      : email.split("@")[0]
  };

  // Hanya menyimpan sesi sementara, bukan password.
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(user)
  );

  authMessage.textContent = "Berhasil! Membuka PRAKTIKA...";

  setTimeout(() => {
    showApp(user);
    authForm.reset();
  }, 500);
});

resetPassword.addEventListener("click", function() {
  const email = emailInput.value.trim();

  if (!email) {
    authMessage.textContent =
      "Masukkan email terlebih dahulu.";
    return;
  }

  authMessage.textContent =
    "Fitur reset password tersedia setelah Supabase dihubungkan.";
});

logoutButton.addEventListener("click", function() {
  sessionStorage.removeItem(SESSION_KEY);
  currentResult = null;
  selectedImage = null;

  showAuth();
});


// ==========================================
// IMAGE UPLOAD
// ==========================================

fileInput.addEventListener("change", function(event) {
  const file = event.target.files[0];

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png"
  ];

  if (!allowedTypes.includes(file.type)) {
    uploadMessage.textContent =
      "Gunakan gambar JPG atau PNG.";
    fileInput.value = "";
    return;
  }

  const maxSize = 10 * 1024 * 1024;

  if (file.size > maxSize) {
    uploadMessage.textContent =
      "Ukuran gambar maksimal 10 MB.";
    fileInput.value = "";
    return;
  }

  selectedImage = file;

  const imageURL = URL.createObjectURL(file);

  imagePreview.src = imageURL;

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
  button.addEventListener("click", function() {
    const page = this.dataset.page;

    navButtons.forEach(item => {
      item.classList.remove("active");
    });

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

      renderHistory();
    }
  });
});


// ==========================================
// AI VISUALIZATION
// ==========================================

// Fungsi ini menjadi tempat integrasi AI nantinya.
// Saat ini belum ada layanan AI yang terhubung.

generateButton.addEventListener("click", async function() {
  if (!selectedImage) {
    uploadMessage.textContent =
      "Silakan unggah gambar LKPD terlebih dahulu.";
    return;
  }

  const subject = document.getElementById(
    "subjectSelect"
  ).value;

  uploadMessage.textContent =
    "Integrasi AI belum diaktifkan. Hubungkan layanan AI terlebih dahulu.";

  // Belum mengirim gambar ke server atau AI.
  // Fungsi generateVisualization() akan ditambahkan
  // setelah endpoint AI dibuat.
});


// ==========================================
// RENDER RESULT
// ==========================================

// Format data hasil AI yang nantinya digunakan:
//
// {
//   title: "Judul materi",
//   subject: "IPA",
//   description: "Deskripsi materi",
//   visualization: "<div>...</div>",
//   interaction: "<div>...</div>",
//   concept: "Penjelasan konsep",
//   steps: ["Langkah 1", "Langkah 2"],
//   discussion: "Pembahasan"
// }

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderResult(data) {
  currentResult = data;

  emptyState.classList.add("hidden");
  resultContainer.classList.remove("hidden");

  document.getElementById("resultCategory").textContent =
    escapeHTML(data.subject || "Materi");

  document.getElementById("resultTitle").textContent =
    data.title || "Hasil Pembelajaran";

  document.getElementById("resultDescription").textContent =
    data.description || "";

  // Konten HTML hanya boleh berasal dari template
  // visualisasi yang dibuat dan dipercaya oleh aplikasi.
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

  saveHistory(data);
}


// ==========================================
// SAVE HISTORY
// ==========================================

function getHistory() {
  try {
    return JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function saveHistory(data) {
  const history = getHistory();

  const item = {
    id: Date.now(),
    title: data.title || "Pembelajaran Baru",
    subject: data.subject || "Materi",
    description: data.description || "",
    date: new Date().toLocaleString("id-ID")
  };

  history.unshift(item);

  // Maksimal 50 riwayat
  localStorage.setItem(
    HISTORY_KEY,
    JSON.stringify(history.slice(0, 50))
  );

  renderHistory();
}

function renderHistory() {
  const history = getHistory();

  if (!history.length) {
    historyList.innerHTML = `
      <div class="empty-state">
        <div class="empty-illustration">◷</div>
        <h3>Belum ada riwayat</h3>
        <p>Hasil pembelajaranmu akan tersimpan di sini.</p>
      </div>
    `;
    return;
  }

  historyList.innerHTML = history.map(item => `
    <div class="history-item">
      <div>
        <h4>${escapeHTML(item.title)}</h4>
        <p>
          ${escapeHTML(item.subject)}
          · ${escapeHTML(item.date)}
        </p>
      </div>
      <span class="category-tag">
        ${escapeHTML(item.subject)}
      </span>
    </div>
  `).join("");
}


// ==========================================
// DOWNLOAD STANDALONE HTML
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

    const standaloneHTML = `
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
  border: 1px solid #E2D6C1;
}
h1, h2 { color: #7A624B; }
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
      [standaloneHTML],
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
// INITIALIZATION
// ==========================================

const savedSession = sessionStorage.getItem(SESSION_KEY);

if (savedSession) {
  try {
    showApp(JSON.parse(savedSession));
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    showAuth();
  }
} else {
  showAuth();
}
