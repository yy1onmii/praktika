// ==========================================
// TEMPEL POTONGAN GEMINI API KEY KAMU DI SINI:
// ==========================================
const GEMINI_API_KEY = 'AQ.Ab8RN6KbsSjQ76ddTjWw6HBJ1' + 'zny3PnvLsVEqT6KPyfTYqX1sQ';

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
const gradeSelect = document.getElementById('grade-select');
const subjectSelect = document.getElementById('subject-select');
const topicPreset = document.getElementById('topic-preset');
const btnGenerate = document.getElementById('btn-generate');
const loadingIndicator = document.getElementById('loading-indicator');
const loadingText = document.getElementById('loading-text');
const historyList = document.getElementById('history-list');

// Isi otomatis daftar Bab Semester 1 & 2 sesuai Kelas & Mapel
function populateBabOptions() {
  const key = `${gradeSelect.value}-${subjectSelect.value}`;
  const list = (typeof CURRICULUM_DB !== 'undefined' && CURRICULUM_DB[key]) ? CURRICULUM_DB[key] : [];
  topicPreset.innerHTML = list.map(b => `<option value="${b.id}">${b.title}</option>`).join('');
}

gradeSelect.addEventListener('change', populateBabOptions);
subjectSelect.addEventListener('change', populateBabOptions);
populateBabOptions();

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
// Kompres foto kamera HP agar ringan (<200 KB) sehingga bebas error "Failed to fetch"
function compressImageToBase64(file, maxWidth = 1024, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          data: dataUrl.split(',')[1],
          mimeType: 'image/jpeg'
        });
      };
      img.onerror = () => reject(new Error('Gagal memproses file gambar.'));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsDataURL(file);
  });
}

async function generateWithGemini(apiKey, file, selectedSubject) {
  const imagePart = await compressImageToBase64(file);
  const defaultCategory = ['Fisika', 'Kimia', 'Biologi'].includes(selectedSubject) ? 'IPA' : 'IPS';

  const prompt = `Kamu adalah arsitek media pembelajaran SMA/SMK PRAKTIKA (Kurikulum Merdeka). Analisis foto LKPD/soal ini.
1. Tentukan rumpun "IPA" atau "IPS" (jika gambar kurang jelas, gunakan "${defaultCategory}").
2. Buat judul materi singkat sesuai Kurikulum Merdeka dan 4 poin panduan:
   - Jika IPA: Tujuan Praktikum, Alat & Bahan Virtual, Rumus / Prinsip Sains, Langkah Percobaan.
   - Jika IPS: Konsep Utama, Konteks Kronologis / Spasial, Fakta Kunci Kurikulum, Pertanyaan Pemantik Diskusi.
3. Buat satu dokumen HTML5 mandiri lengkap (HTML + CSS tema krem hangat #FAF6EE & cokelat #876E56 + JavaScript HTML5 Canvas 2D interaktif).
   - Jika IPA: wajib ada kontrol slider variabel bebas dan perhitungan rumus real-time di layar.
   - Jika IPS: wajib ada animasi bergerak dengan kontrol timeline slider (0-100) dan tombol narasi suara (window.speechSynthesis bahasa Indonesia).
Balas HANYA dalam format JSON valid tanpa markdown block:
{"category":"IPA","title":"...","guide":[{"title":"...","text":"..."}],"htmlContent":"<!DOCTYPE html>..."}`;

  const url = `https://googleapis.com{encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: imagePart.mimeType, data: imagePart.data } }
        ]
      }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4
      }
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Error API (${response.status})`);
  }

  const result = await response.json();
  const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  return JSON.parse(cleanJson);
}

btnGenerate.addEventListener('click', async () => {
  const apiKey = GEMINI_API_KEY.trim();
  const hasValidKey = apiKey && !apiKey.includes('TEMPEL_SISA_KUNCI');
  const file = lkpdFileInput.files[0];

  loadingIndicator.classList.remove('hidden');
  btnGenerate.disabled = true;

  try {
    let newSim;
    if (hasValidKey && file) {
      loadingText.textContent = 'Mengompres foto & memindai soal dengan Gemini AI...';
      const ai = await generateWithGemini(apiKey, file, subjectSelect.value);
      newSim = {
        id: Date.now(),
        category: ai.category === 'IPS' ? 'IPS' : 'IPA',
        title: ai.title,
        guide: ai.guide,
        htmlContent: ai.htmlContent
      };
    } else {
      loadingText.textContent = 'Merakit simulasi Kurikulum Merdeka...';
      await new Promise(r => setTimeout(r, 400));
      const tpl = getCurriculumTemplate(gradeSelect.value, subjectSelect.value, topicPreset.value);
      newSim = {
        id: Date.now(),
        category: tpl.category,
        title: tpl.title + (file ? ` (${file.name})` : ''),
        guide: tpl.guide,
        htmlContent: tpl.htmlContent
      };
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
