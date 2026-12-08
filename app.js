// ==========================================
// TEMPEL GEMINI API KEY KAMU DI BARIS INI:
// ==========================================
const GEMINI_API_KEY = 'AQ.Ab8RN6KbsSjQ76ddTjWw6HB' + 'J1zny3PnvLsVEqT6KPyfTYqX1sQ';
const STORAGE_USERS = 'praktika_users';
const STORAGE_SESSION = 'praktika_current_user';

const authPage = document.getElementById('auth-page');
const workspacePage = document.getElementById('workspace-page');
const authAlert = document.getElementById('auth-alert');

const tabBtns = document.querySelectorAll('.tab-btn');
const formLogin = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');
const formReset = document.getElementById('form-reset');

function showAlert(msg, type = 'error') {
  authAlert.textContent = msg;
  authAlert.className = `alert ${type}`;
}
function clearAlert() { authAlert.className = 'alert hidden'; }
function getUsers() { return JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]'); }
function saveUsers(users) { localStorage.setItem(STORAGE_USERS, JSON.stringify(users)); }

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    clearAlert();
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const t = btn.dataset.tab;
    formLogin.classList.toggle('hidden', t !== 'login');
    formRegister.classList.toggle('hidden', t !== 'register');
    formReset.classList.toggle('hidden', t !== 'reset');
  });
});

formRegister.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const users = getUsers();
  if (users.some(u => u.email === email)) return showAlert('Email sudah terdaftar.');
  users.push({ username, email, password, history: [] });
  saveUsers(users);
  showAlert('Akun berhasil dibuat! Silakan masuk.', 'success');
  formRegister.reset();
  tabBtns[0].click();
  document.getElementById('login-email').value = email;
});

formLogin.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const found = getUsers().find(u => u.email === email && u.password === password);
  if (!found) return showAlert('Email atau kata sandi salah.');
  localStorage.setItem(STORAGE_SESSION, email);
  enterWorkspace(found);
});

formReset.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('reset-email').value.trim().toLowerCase();
  const newPass = document.getElementById('reset-new-password').value;
  const confirmPass = document.getElementById('reset-confirm-password').value;
  if (newPass !== confirmPass) return showAlert('Konfirmasi sandi baru tidak cocok.');
  const users = getUsers();
  const idx = users.findIndex(u => u.email === email);
  if (idx === -1) return showAlert('Email tidak ditemukan.');
  users[idx].password = newPass;
  saveUsers(users);
  formReset.reset();
  tabBtns[0].click();
  document.getElementById('login-email').value = email;
  showAlert('Kata sandi diperbarui! Silakan masuk.', 'success');
});

document.getElementById('btn-logout').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_SESSION);
  workspacePage.classList.add('hidden');
  authPage.classList.remove('hidden');
  clearAlert();
});

let activeUser = null, currentSimulation = null;
const lkpdFileInput = document.getElementById('lkpd-file');
const fileLabelText = document.getElementById('file-label-text');
const subjectMode = document.getElementById('subject-mode');
const topicPreset = document.getElementById('topic-preset');
const btnGenerate = document.getElementById('btn-generate');
const loadingIndicator = document.getElementById('loading-indicator');
const loadingText = document.getElementById('loading-text');
const historyList = document.getElementById('history-list');

lkpdFileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) fileLabelText.textContent = `Terpilih: ${e.target.files[0].name}`;
});

function enterWorkspace(user) {
  activeUser = user;
  authPage.classList.add('hidden');
  workspacePage.classList.remove('hidden');
  document.getElementById('user-greeting').textContent = `Selamat datang kembali, ${user.username}`;
  renderHistory();
}

function renderHistory() {
  if (!activeUser || activeUser.history.length === 0) {
    historyList.innerHTML = '<p class="empty-history">Belum ada riwayat praktikum.</p>';
    return;
  }
  historyList.innerHTML = '';
  activeUser.history.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = 'history-item';
    btn.innerHTML = `<span class="category-badge ${item.category}">${item.category}</span><span class="history-item-title">${item.title}</span>`;
    btn.addEventListener('click', () => loadSimulation(item));
    historyList.appendChild(btn);
  });
}

function loadSimulation(simData) {
  currentSimulation = simData;
  document.getElementById('empty-state').classList.add('hidden');
  document.getElementById('active-view').classList.remove('hidden');
  const badge = document.getElementById('active-badge');
  badge.textContent = simData.category;
  badge.className = `category-badge ${simData.category}`;
  document.getElementById('active-title').textContent = simData.title;
  document.getElementById('visual-frame').srcdoc = simData.htmlContent;
  document.getElementById('guide-content').innerHTML = simData.guide.map(g => `<div class="guide-box"><h4>${g.title}</h4><p>${g.text}</p></div>`).join('');
}
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ data: reader.result.split(',')[1], mimeType: file.type });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function generateWithGemini(apiKey, file, preferredMode) {
  const imagePart = await fileToBase64(file);
  const prompt = `Kamu adalah arsitek media pembelajaran SMA/SMK PRAKTIKA. Analisis gambar LKPD/soal ini.
1. Tentukan rumpun "IPA" atau "IPS" (jika preferredMode bukan "auto", gunakan "${preferredMode}").
2. Buat judul materi singkat dan 4 poin panduan (IPA: Tujuan Praktikum, Alat & Bahan, Rumus Sains, Langkah Percobaan; IPS: Konsep Utama, Konteks Kronologis/Spasial, Fakta Kunci Kurikulum, Pertanyaan Diskusi).
3. Buat dokumen HTML5 mandiri lengkap (HTML + CSS tema #FAF6EE/#876E56 + JavaScript HTML5 Canvas 2D interaktif).
   - Jika IPA: wajib ada kontrol slider variabel bebas dan perhitungan rumus real-time di layar.
   - Jika IPS: wajib ada animasi bergerak dengan kontrol timeline slider (0-100) dan tombol narasi suara (window.speechSynthesis bahasa Indonesia).
Balas HANYA JSON valid tanpa blok markdown:
{"category":"IPA","title":"...","guide":[{"title":"...","text":"..."}],"htmlContent":"<!DOCTYPE html>..."}`;

  const response = await fetch('https://googleapis.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: imagePart.mimeType, data: imagePart.data } }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gagal terhubung ke Gemini API (${response.status})`);
  }

  const result = await response.json();
  return JSON.parse(result.candidates[0].content.parts[0].text);
}

btnGenerate.addEventListener('click', async () => {
  const apiKey = GEMINI_API_KEY.trim();
  const hasValidKey = apiKey && apiKey !== 'TEMPEL_API_KEY_KAMU_DISINI';
  const file = lkpdFileInput.files[0];
  const mode = subjectMode.value;

  loadingIndicator.classList.remove('hidden');
  btnGenerate.disabled = true;

  try {
    let newSim;
    if (hasValidKey && file) {
      loadingText.textContent = 'Membaca foto LKPD dengan Gemini Vision...';
      const ai = await generateWithGemini(apiKey, file, mode);
      newSim = { id: Date.now(), category: ai.category === 'IPS' ? 'IPS' : 'IPA', title: ai.title, guide: ai.guide, htmlContent: ai.htmlContent };
    } else {
      loadingText.textContent = 'Memuat simulasi kurikulum bawaan...';
      await new Promise(r => setTimeout(r, 500));
      let key = topicPreset.value;
      if (mode === 'IPA' && !key.startsWith('ipa')) key = 'ipa-10-parabola';
      if (mode === 'IPS' && !key.startsWith('ips')) key = 'ips-10-pasar';

      const tpl = SIMULATION_TEMPLATES[key];
      newSim = { id: Date.now(), category: tpl.category, title: tpl.title + (file ? ` (${file.name})` : ''), guide: tpl.guide, htmlContent: tpl.buildHTML() };
    }

    const users = getUsers();
    const idx = users.findIndex(u => u.email === activeUser.email);
    if (idx !== -1) {
      users[idx].history.unshift(newSim);
      saveUsers(users);
      activeUser = users[idx];
    }

    renderHistory();
    loadSimulation(newSim);
  } catch (err) {
    alert(`Gagal memproses LKPD: ${err.message}`);
  } finally {
    loadingIndicator.classList.add('hidden');
    btnGenerate.disabled = false;
  }
});

document.getElementById('btn-download-offline').addEventListener('click', () => {
  if (!currentSimulation) return;

  const offlineHTML = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>PRAKTIKA Offline - ${currentSimulation.title}</title>
  <style>body{font-family:sans-serif;background:#FAF6EE;color:#3A3128;padding:20px;max-width:880px;margin:auto}
  .box{background:#FFFDF9;padding:16px;border-radius:14px;border:1px solid #E2D6C1;margin-bottom:14px}
  iframe{width:100%;height:420px;border:1px solid #E2D6C1;border-radius:14px;background:#FFFDF9}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}</style></head><body>
  <div class="box"><small>Paket Belajar Offline PRAKTIKA (${currentSimulation.category})</small><h2>${currentSimulation.title}</h2></div>
  <iframe srcdoc="${currentSimulation.htmlContent.replace(/"/g, '&quot;')}"></iframe>
  <div class="grid">${currentSimulation.guide.map(g => `<div class="box"><strong>${g.title}</strong><p>${g.text}</p></div>`).join('')}</div>
  </body></html>`;

  const blob = new Blob([offlineHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PRAKTIKA-${currentSimulation.category}-${Date.now()}.html`;
  a.click();
  URL.revokeObjectURL(url);
});

window.addEventListener('DOMContentLoaded', () => {
  const savedEmail = localStorage.getItem(STORAGE_SESSION);
  if (savedEmail) {
    const found = getUsers().find(u => u.email === savedEmail);
    if (found) enterWorkspace(found);
  }
});
