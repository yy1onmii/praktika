
/* ==========================================
   PRAKTIKA
   Main JavaScript Application
========================================== */

// 1. SUPABASE CONFIGURATION

const SUPABASE_URL =
  "https://uobjntrovqrxojmvljtx.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable__NgnyZyQ3a_tCAlOPlGfIQ_GOsN9Gt9";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);


// 2. ELEMENT REFERENCES

const $ = (id) => document.getElementById(id);

const authSection = $("authSection");
const appSection = $("appSection");

const authForm = $("authForm");
const authTitle = $("authTitle");
const authDescription = $("authDescription");
const usernameGroup = $("usernameGroup");
const usernameInput = $("username");
const emailInput = $("email");
const passwordInput = $("password");
const authButton = $("authButton");
const authMessage = $("authMessage");
const switchAuth = $("switchAuth");
const resetPassword = $("resetPassword");

const displayUsername = $("displayUsername");
const userAvatar = $("userAvatar");
const logoutButton = $("logoutButton");

const fileInput = $("fileInput");
const uploadArea = $("uploadArea");
const previewContainer = $("previewContainer");
const imagePreview = $("imagePreview");
const removeImage = $("removeImage");
const subjectSelect = $("subjectSelect");
const generateButton = $("generateButton");
const uploadMessage = $("uploadMessage");
const loadingPanel = $("loadingPanel");

const emptyState = $("emptyState");
const resultContainer = $("resultContainer");
const resultCategory = $("resultCategory");
const resultTitle = $("resultTitle");
const resultDescription = $("resultDescription");
const visualizationArea = $("visualizationArea");
const interactionArea = $("interactionArea");
const conceptContent = $("conceptContent");
const stepsContent = $("stepsContent");
const discussionContent = $("discussionContent");
const downloadButton = $("downloadButton");


// 3. APPLICATION STATE

let isRegister = false;
let currentUser = null;
let selectedFile = null;
let currentResult = null;


// 4. SECURITY HELPER

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}


// 5. AUTHENTICATION

function showAuthMessage(message, isError = false) {
  if (!authMessage) return;

  authMessage.textContent = message;
  authMessage.style.color = isError ? "#C0392B" : "#557A46";
}

function updateAuthMode() {
  if (isRegister) {
    authTitle.textContent = "Buat Akun PRAKTIKA";
    authDescription.textContent =
      "Daftar untuk memulai pengalaman belajar interaktif.";

    usernameGroup.style.display = "block";
    authButton.textContent = "Daftar";
    switchAuth.textContent = "Sudah punya akun? Login";
  } else {
    authTitle.textContent = "Selamat Datang";
    authDescription.textContent =
      "Login untuk melanjutkan pembelajaranmu.";

    usernameGroup.style.display = "none";
    authButton.textContent = "Login";
    switchAuth.textContent = "Belum punya akun? Daftar";
  }

  showAuthMessage("");
}

switchAuth?.addEventListener("click", (event) => {
  event.preventDefault();

  isRegister = !isRegister;
  updateAuthMode();
});

authForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const username = usernameInput.value.trim();

  if (!email || !password) {
    showAuthMessage("Email dan password harus diisi.", true);
    return;
  }

  if (isRegister && !username) {
    showAuthMessage("Username harus diisi.", true);
    return;
  }

  if (isRegister && password.length < 6) {
    showAuthMessage("Password minimal 6 karakter.", true);
    return;
  }

  authButton.disabled = true;
  authButton.textContent = "Memproses...";

  try {
    if (isRegister) {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        showAuthMessage("Pendaftaran berhasil!");
        await initializeApp(data.session.user);
      } else {
        showAuthMessage(
          "Pendaftaran berhasil. Silakan periksa email untuk verifikasi akun sebelum login."
        );
      }

    } else {
      const { data, error } =
        await db.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      await initializeApp(data.user);
    }

  } catch (error) {
    showAuthMessage(
      error.message || "Terjadi kesalahan autentikasi.",
      true
    );

  } finally {
    authButton.disabled = false;
    authButton.textContent = isRegister ? "Daftar" : "Login";
  }
});


// 6. PASSWORD RESET

resetPassword?.addEventListener("click", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();

  if (!email) {
    showAuthMessage("Masukkan email terlebih dahulu.", true);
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

    showAuthMessage(
      "Link reset password telah dikirim jika alamat email terdaftar."
    );

  } catch (error) {
    showAuthMessage(error.message, true);
  }
});


// 7. INITIALIZE APPLICATION

async function initializeApp(user) {
  currentUser = user;

  authSection.style.display = "none";
  appSection.style.display = "flex";

  const name =
    user.user_metadata?.username ||
    user.email?.split("@")[0] ||
    "Pengguna";

  if (displayUsername) {
    displayUsername.textContent = name;
  }

  if (userAvatar) {
    userAvatar.textContent = name.charAt(0).toUpperCase();
  }

  await renderHistory();
}

async function checkSession() {
  const { data, error } = await db.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  if (data.session) {
    await initializeApp(data.session.user);
  } else {
    authSection.style.display = "flex";
    appSection.style.display = "none";
  }
}

db.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    currentUser = null;
    authSection.style.display = "flex";
    appSection.style.display = "none";
  }
});

logoutButton?.addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    alert("Gagal logout: " + error.message);
  }
});


// 8. NAVIGATION

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    const page = item.dataset.page;

    document.querySelectorAll(".nav-item").forEach((nav) => {
      nav.classList.remove("active");
    });

    item.classList.add("active");

    $("workspacePage").style.display =
      page === "workspace" ? "block" : "none";

    $("historyPage").style.display =
      page === "history" ? "block" : "none";

    $("pageTitle").textContent =
      page === "workspace" ? "Workspace" : "Riwayat Pembelajaran";

    if (page === "history") {
      renderHistory();
    }
  });
});


// 9. IMAGE UPLOAD AND PREVIEW

uploadArea?.addEventListener("click", () => {
  fileInput?.click();
});

uploadArea?.addEventListener("dragover", (event) => {
  event.preventDefault();
  uploadArea.classList.add("drag-over");
});

uploadArea?.addEventListener("dragleave", () => {
  uploadArea.classList.remove("drag-over");
});

uploadArea?.addEventListener("drop", (event) => {
  event.preventDefault();
  uploadArea.classList.remove("drag-over");

  const file = event.dataTransfer.files[0];

  if (file) {
    handleImage(file);
  }
});

fileInput?.addEventListener("change", () => {
  const file = fileInput.files[0];

  if (file) {
    handleImage(file);
  }
});

function handleImage(file) {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    uploadMessage.textContent =
      "Format gambar harus JPG, PNG, atau WebP.";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    uploadMessage.textContent =
      "Ukuran gambar maksimal 5 MB.";
    return;
  }

  selectedFile = file;

  const reader = new FileReader();

  reader.onload = () => {
    imagePreview.src = reader.result;

    previewContainer.style.display = "block";
    uploadArea.style.display = "none";

    uploadMessage.textContent = "";
  };

  reader.onerror = () => {
    uploadMessage.textContent = "Gagal membaca gambar.";
  };

  reader.readAsDataURL(file);
}

removeImage?.addEventListener("click", () => {
  selectedFile = null;
  fileInput.value = "";

  imagePreview.src = "";

  previewContainer.style.display = "none";
  uploadArea.style.display = "block";

  uploadMessage.textContent = "";
});


// 10. CONVERT IMAGE TO BASE64

function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      resolve(result.split(",")[1]);
    };

    reader.onerror = () => {
      reject(new Error("Gagal membaca gambar."));
    };

    reader.readAsDataURL(file);
  });
}


// 11. PREPARE AI VISUALIZATION

function prepareAIResult(ai) {
  const visual = ai.visualization || {};

  const variables = Array.isArray(visual.variables)
    ? visual.variables
    : [];

  const variableHTML = variables.map((item) => {
    const min = Number(item.min);
    const max = Number(item.max);
    const value = Number(item.value);

    const validMin = Number.isFinite(min) ? min : 0;
    const validMax = Number.isFinite(max) && max > validMin
      ? max
      : validMin + 100;

    const validValue = Number.isFinite(value)
      ? Math.min(validMax, Math.max(validMin, value))
      : validMin;

    return `
      <div class="simulation-variable">
        <strong>${escapeHTML(item.name)}</strong>
        <p>
          Nilai: ${validValue}
          ${escapeHTML(item.unit || "")}
        </p>
        <input
          type="range"
          min="${validMin}"
          max="${validMax}"
          value="${validValue}"
          disabled
        >
      </div>
    `;
  }).join("");

  const visualizationHTML = `
    <div class="praktika-visualization">
      <h3>${escapeHTML(
        visual.title || "Visualisasi Pembelajaran"
      )}</h3>

      <p>${escapeHTML(visual.description || "")}</p>

      ${variableHTML}

      <p class="visualization-note">
        Visualisasi konseptual berdasarkan materi LKPD.
      </p>
    </div>
  `;

  return {
    title: ai.title || "Hasil Pembelajaran",
    subject: ai.subject || "IPA",
    description: ai.description || "",
    concept: ai.concept || "",
    steps: Array.isArray(ai.steps) ? ai.steps : [],
    discussion: ai.discussion || "",
    visualization: {
      html: visualizationHTML,
      interaction: ""
    }
  };
}


// 12. GENERATE AI LEARNING CONTENT

generateButton?.addEventListener("click", async () => {
  if (!selectedFile) {
    uploadMessage.textContent =
      "Unggah gambar LKPD terlebih dahulu.";
    return;
  }

  if (!currentUser) {
    uploadMessage.textContent =
      "Silakan login terlebih dahulu.";
    return;
  }

  try {
    generateButton.disabled = true;
    generateButton.textContent = "Memproses...";

    uploadMessage.textContent = "";

    if (loadingPanel) {
      loadingPanel.style.display = "block";
    }

    const imageBase64 = await imageToBase64(selectedFile);

    const { data, error } = await db.functions.invoke(
      "praktika-ai",
      {
        body: {
          imageBase64,
          mimeType: selectedFile.type,
          subject: subjectSelect?.value || "Otomatis"
        }
      }
    );

    if (error) {
      console.error("Function error:", error);

      throw new Error(
        data?.error ||
        "Gagal menghubungkan ke AI. Periksa konfigurasi Supabase."
      );
    }

    if (!data?.success || !data?.data) {
      throw new Error(
        data?.error || "AI tidak menghasilkan data."
      );
    }

    const result = prepareAIResult(data.data);

    await renderResult(result);

    uploadMessage.textContent =
      "Analisis LKPD berhasil!";

  } catch (error) {
    console.error("PRAKTIKA AI:", error);

    uploadMessage.textContent =
      error.message || "Terjadi kesalahan. Silakan coba lagi.";

  } finally {
    generateButton.disabled = false;
    generateButton.textContent = "Buat Visualisasi";

    if (loadingPanel) {
      loadingPanel.style.display = "none";
    }
  }
});


// 13. DISPLAY LEARNING RESULT

async function renderResult(data) {
  currentResult = data;

  emptyState.style.display = "none";
  resultContainer.style.display = "block";

  resultCategory.textContent = data.subject;
  resultTitle.textContent = data.title;
  resultDescription.textContent = data.description;

  visualizationArea.innerHTML =
    data.visualization?.html || "";

  interactionArea.innerHTML =
    data.visualization?.interaction || "";

  conceptContent.textContent = data.concept;

  stepsContent.innerHTML = `
    <ol>
      ${data.steps.map((step) =>
        `<li>${escapeHTML(step)}</li>`
      ).join("")}
    </ol>
  `;

  discussionContent.textContent = data.discussion;

  await saveHistory(data);
}


// 14. SAVE LEARNING HISTORY

async function saveHistory(data) {
  if (!currentUser) return;

  const record = {
    user_id: currentUser.id,
    title: data.title,
    subject: data.subject,
    description: data.description,
    concept: data.concept,
    steps: data.steps,
    discussion: data.discussion,
    visualization: data.visualization
  };

  const { error } = await db
    .from("learning_history")
    .insert(record);

  if (error) {
    console.error("History save error:", error);
    uploadMessage.textContent =
      "Hasil berhasil dibuat, tetapi gagal disimpan ke riwayat.";
    return;
  }

  await renderHistory();
}


// 15. DISPLAY HISTORY

async function renderHistory() {
  if (!currentUser) return;

  const historyPage = $("historyPage");

  if (!historyPage) return;

  let historyContainer = $("historyContainer");

  if (!historyContainer) {
    historyContainer = document.createElement("div");
    historyContainer.id = "historyContainer";
    historyPage.appendChild(historyContainer);
  }

  historyContainer.innerHTML =
    "<p>Memuat riwayat pembelajaran...</p>";

  const { data, error } = await db
    .from("learning_history")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("History error:", error);

    historyContainer.innerHTML =
      "<p>Gagal memuat riwayat pembelajaran.</p>";

    return;
  }

  if (!data || data.length === 0) {
    historyContainer.innerHTML = `
      <div class="history-empty">
        <h3>Belum Ada Riwayat</h3>
        <p>Hasil pembelajaranmu akan muncul di sini.</p>
      </div>
    `;
    return;
  }

  historyContainer.innerHTML = data.map((item) => {
    const date = new Date(item.created_at).toLocaleString(
      "id-ID",
      {
        dateStyle: "medium",
        timeStyle: "short"
      }
    );

    return `
      <div class="history-card">
        <span>${escapeHTML(item.subject)}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description)}</p>
        <small>${escapeHTML(date)}</small>

        <button
          type="button"
          class="history-open"
          data-id="${escapeHTML(item.id)}"
        >
          Lihat Hasil
        </button>
      </div>
    `;
  }).join("");

  historyContainer
    .querySelectorAll(".history-open")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const selected = data.find(
          (item) => item.id === button.dataset.id
        );

        if (selected) {
          openHistoryResult(selected);
        }
      });
    });
}


// 16. OPEN HISTORY RESULT

function openHistoryResult(item) {
  const result = {
    title: item.title,
    subject: item.subject,
    description: item.description,
    concept: item.concept,
    steps: item.steps || [],
    discussion: item.discussion,
    visualization: item.visualization || {
      html: "",
      interaction: ""
    }
  };

  currentResult = result;

  document.querySelector('[data-page="workspace"]')?.click();

  emptyState.style.display = "none";
  resultContainer.style.display = "block";

  resultCategory.textContent = result.subject;
  resultTitle.textContent = result.title;
  resultDescription.textContent = result.description;

  visualizationArea.innerHTML =
    result.visualization.html || "";

  interactionArea.innerHTML =
    result.visualization.interaction || "";

  conceptContent.textContent = result.concept || "";

  stepsContent.innerHTML = `
    <ol>
      ${result.steps.map((step) =>
        `<li>${escapeHTML(step)}</li>`
      ).join("")}
    </ol>
  `;

  discussionContent.textContent =
    result.discussion || "";
}


// 17. DOWNLOAD RESULT AS HTML

downloadButton?.addEventListener("click", () => {
  if (!currentResult) {
    alert("Belum ada hasil pembelajaran.");
    return;
  }

  const result = currentResult;

  const html = `
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(result.title)}</title>

<style>
body {
  font-family: Arial, sans-serif;
  background: #FAF6EE;
  color: #3A3128;
  max-width: 900px;
  margin: 30px auto;
  padding: 20px;
  line-height: 1.7;
}

section {
  background: white;
  padding: 22px;
  border-radius: 14px;
  margin: 18px 0;
}

h1, h2, h3 {
  color: #786A5B;
}

li {
  margin-bottom: 10px;
}

input {
  max-width: 100%;
}
</style>
</head>

<body>

<h1>${escapeHTML(result.title)}</h1>

<p><strong>Mata Pelajaran:</strong>
${escapeHTML(result.subject)}</p>

<p>${escapeHTML(result.description)}</p>

<section>
<h2>Visualisasi Pembelajaran</h2>
${result.visualization?.html || ""}
</section>

<section>
<h2>Konsep Pembelajaran</h2>
<p>${escapeHTML(result.concept)}</p>
</section>

<section>
<h2>Langkah Pembelajaran</h2>
<ol>
${result.steps.map((step) =>
  `<li>${escapeHTML(step)}</li>`
).join("")}
</ol>
</section>

<section>
<h2>Pembahasan</h2>
<p>${escapeHTML(result.discussion)}</p>
</section>

</body>
</html>
`;

  const blob = new Blob(
    [html],
    { type: "text/html;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "PRAKTIKA-Pembelajaran.html";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
});


// 18. START APPLICATION

document.addEventListener("DOMContentLoaded", () => {
  updateAuthMode();
  checkSession();
});
