function buildIPASimulation(cfg) {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
    body{font-family:sans-serif;background:#FAF6EE;color:#3A3128;margin:0;padding:14px;display:flex;gap:14px;align-items:center}
    canvas{background:#FFFDF9;border:1px solid #E2D6C1;border-radius:14px}
    .c{flex:1;display:flex;flex-direction:column;gap:8px}.b{background:#FFFDF9;padding:10px;border-radius:10px;border:1px solid #E2D6C1}
    label{font-size:12px;font-weight:bold;display:block;margin-bottom:4px}
    input{width:100%;accent-color:#876E56}b{color:#7A624B;font-size:16px}
  </style></head><body>
    <canvas id="c" width="340" height="340"></canvas>
    <div class="c">
      <div class="b"><label>${cfg.v1Label}: <span id="v1">${cfg.v1Def}</span> ${cfg.v1Unit}</label>
        <input type="range" id="s1" min="${cfg.v1Min}" max="${cfg.v1Max}" step="${cfg.v1Step}" value="${cfg.v1Def}"></div>
      <div class="b"><label>${cfg.v2Label}: <span id="v2">${cfg.v2Def}</span> ${cfg.v2Unit}</label>
        <input type="range" id="s2" min="${cfg.v2Min}" max="${cfg.v2Max}" step="${cfg.v2Step}" value="${cfg.v2Def}"></div>
      <div class="b"><div>${cfg.out1Label}: <b id="o1">-</b></div><div>${cfg.out2Label}: <b id="o2">-</b></div></div>
    </div>
    <script>
      const ctx=c.getContext('2d'),mode='${cfg.mode}';let t=0;
      function loop(){
        const a=+s1.value,b=+s2.value;v1.textContent=a;v2.textContent=b;
        ctx.clearRect(0,0,340,340);
        if(mode==='parabola'){
          const rad=b*Math.PI/180,vx=a*Math.cos(rad),vy=a*Math.sin(rad),T=(2*vy)/9.8,R=vx*T,H=(vy*vy)/(2*9.8);
          o1.textContent=R.toFixed(1)+' m';o2.textContent=H.toFixed(1)+' m';
          ctx.strokeStyle='#967D64';ctx.setLineDash([4,4]);ctx.beginPath();
          for(let i=0;i<=40;i++){const tt=(T*i)/40,px=20+vx*tt*2.8,py=310-(vy*tt-0.5*9.8*tt*tt)*2.8;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}
          ctx.stroke();ctx.setLineDash([]);
          const ct=(t%Math.max(0.5,T)),bx=20+vx*ct*2.8,by=310-(vy*ct-0.5*9.8*ct*ct)*2.8;
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(bx,by,8,0,7);ctx.fill();
        } else if(mode==='bandul'){
          const T=2*Math.PI*Math.sqrt(a/9.8);o1.textContent=T.toFixed(2)+' s';o2.textContent=(1/T).toFixed(2)+' Hz';
          const th=(b*Math.PI/180)*Math.cos((2*Math.PI/T)*t),bx=170+a*120*Math.sin(th),by=30+a*120*Math.cos(th);
          ctx.fillStyle='#7A624B';ctx.fillRect(90,20,160,10);ctx.beginPath();ctx.moveTo(170,30);ctx.lineTo(bx,by);ctx.strokeStyle='#3A3128';ctx.lineWidth=2.5;ctx.stroke();
          ctx.beginPath();ctx.arc(bx,by,14,0,7);ctx.fillStyle='#967D64';ctx.fill();
        } else if(mode==='ohm'){
          const I=a/b;o1.textContent=I.toFixed(2)+' A';o2.textContent=(a*I).toFixed(2)+' W';
          ctx.strokeStyle='#7A624B';ctx.lineWidth=6;ctx.strokeRect(60,60,220,220);
          ctx.fillStyle='#3A3128';ctx.fillRect(43,145,34,48);ctx.fillStyle='#FFF';ctx.fillText(a+'V',49,173);
          ctx.fillStyle='#D99B52';ctx.fillRect(263,135,34,68);ctx.fillStyle='#3A3128';ctx.fillText(b+'Ω',268,173);
          const off=(t*I*45)%40;ctx.fillStyle='#2B7A78';
          for(let x=60+off;x<280;x+=40){ctx.beginPath();ctx.arc(x,60,5,0,7);ctx.fill();ctx.beginPath();ctx.arc(340-x,280,5,0,7);ctx.fill();}
        } else if(mode==='partikel'){
          const rate=(a*b)/100;o1.textContent=rate.toFixed(2)+' M/s';o2.textContent=(rate>1.5?'Cepat (Tumbukan Efektif)':'Lambat');
          ctx.strokeStyle='#7A624B';ctx.lineWidth=3;ctx.strokeRect(40,40,260,260);
          const count=Math.min(35,Math.round(b*15));
          for(let i=0;i<count;i++){
            const px=55+((i*53+t*a*2.2)%230),py=55+((i*97+t*a*1.7)%230);
            ctx.fillStyle=i%2===0?'#B84A39':'#2B7A78';ctx.beginPath();ctx.arc(px,py,6,0,7);ctx.fill();
          }
        } else if(mode==='titrasi'){
          const ph=Math.min(13.5,Math.max(1.0,1.5+(a/b)*5.5));
          o1.textContent='pH '+ph.toFixed(2);o2.textContent=ph<6.8?'Asam':ph>7.2?'Basa':'Netral (Ekuivalen)';
          ctx.fillStyle='#E2D6C1';ctx.fillRect(110,120,120,180);
          ctx.fillStyle=ph<6.8?'rgba(235,180,90,0.65)':ph>7.2?'rgba(219,112,147,0.75)':'rgba(163,184,153,0.7)';
          ctx.fillRect(114,170,112,126);ctx.strokeStyle='#3A3128';ctx.strokeRect(110,120,120,180);
          ctx.fillStyle='#7A624B';ctx.fillRect(162,25,16,85);
          ctx.beginPath();ctx.arc(170,120+(t*60)%45,4,0,7);ctx.fill();
        } else if(mode==='sel'){
          const diff=b-a;o1.textContent=diff>0?'Hipertonik (Plasmolisis)':diff<0?'Hipotonik (Turgid)':'Isotonik';
          o2.textContent='Selisih Konsentrasi: '+Math.abs(diff).toFixed(1)+'%';
          const radius=Math.max(45,Math.min(115,80-diff*5));
          ctx.strokeStyle='#5C4938';ctx.lineWidth=6;ctx.strokeRect(55,55,230,230);
          ctx.fillStyle='rgba(163,184,153,0.55)';ctx.beginPath();ctx.arc(170,170,radius,0,7);ctx.fill();
          ctx.strokeStyle='#2E6F40';ctx.lineWidth=3;ctx.stroke();
          ctx.fillStyle='#7A624B';ctx.beginPath();ctx.arc(170,170,22,0,7);ctx.fill();
        }
        t+=0.025;requestAnimationFrame(loop);
      }loop();
    <\/script></body></html>`;
}

function buildIPSSimulation(cfg) {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
    body{font-family:sans-serif;background:#FAF6EE;color:#3A3128;margin:0;padding:14px;display:flex;gap:14px;align-items:center}
    canvas{background:#FFFDF9;border:1px solid #E2D6C1;border-radius:14px}
    .p{flex:1;display:flex;flex-direction:column;gap:10px}.b{background:#FFFDF9;padding:12px;border-radius:10px;border:1px solid #E2D6C1}
    button{background:#876E56;color:#fff;border:none;padding:10px;border-radius:8px;cursor:pointer;font-weight:bold;width:100%}
    input{width:100%;accent-color:#876E56}
  </style></head><body>
    <canvas id="c" width="340" height="340"></canvas>
    <div class="p">
      <div class="b"><b>Alur Waktu / Variabel (0–100%)</b><input type="range" id="tl" min="0" max="100" value="50"><p id="tx" style="font-size:13px;margin-top:6px"></p></div>
      <div class="b"><button id="spk">🔊 Putar Narasi Suara (TTS)</button></div>
    </div>
    <script>
      const ctx=c.getContext('2d'),mode='${cfg.mode}',s1='${cfg.s1}',s2='${cfg.s2}',s3='${cfg.s3}';
      function draw(){
        const p=+tl.value;ctx.clearRect(0,0,340,340);
        if(mode==='kurva'){
          const sh=(p-50)*1.1;ctx.strokeStyle='#3A3128';ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(40,25);ctx.lineTo(40,300);ctx.lineTo(315,300);ctx.stroke();
          ctx.fillText('${cfg.yAxis}',15,18);ctx.fillText('${cfg.xAxis}',245,320);
          ctx.strokeStyle='#B84A39';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(70,60);ctx.lineTo(280,270);ctx.stroke();
          ctx.strokeStyle='#2E6F40';ctx.beginPath();ctx.moveTo(70+sh,270);ctx.lineTo(280+sh,60);ctx.stroke();
          ctx.fillStyle='#3A3128';ctx.beginPath();ctx.arc(175+sh/2,165+sh/2,6,0,7);ctx.fill();
        } else if(mode==='peta'){
          const f=p/100,pts=[{n:'Maluku',x:290,y:155},{n:'Makassar',x:220,y:200},{n:'Banten',x:115,y:245},{n:'Malaka',x:55,y:115}];
          ctx.fillStyle='#A3B899';ctx.fillRect(30,90,40,120);ctx.fillRect(95,235,85,20);ctx.fillRect(205,145,35,60);ctx.fillRect(275,140,32,32);
          ctx.strokeStyle='#967D64';ctx.setLineDash([5,5]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke();ctx.setLineDash([]);
          pts.forEach(pt=>{ctx.fillStyle='#3A3128';ctx.beginPath();ctx.arc(pt.x,pt.y,5,0,7);ctx.fill();ctx.fillText(pt.n,pt.x-18,pt.y-9);});
          const seg=Math.min(2,Math.floor(f*3)),lt=(f*3)-seg;
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(pts[seg].x+(pts[seg+1].x-pts[seg].x)*lt,pts[seg].y+(pts[seg+1].y-pts[seg].y)*lt,8,0,7);ctx.fill();
        } else if(mode==='lempeng'){
          const gap=(p-50)*0.7;ctx.fillStyle='#D99B52';ctx.fillRect(20,170,145-gap*0.3,90);ctx.fillStyle='#876E56';ctx.fillRect(175+gap*0.3,170,145,90);
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(170,170,12+Math.abs(gap)*0.4,0,7);ctx.fill();
          ctx.fillStyle='#3A3128';ctx.fillText(p<40?'Konvergen (Subduksi)':p>60?'Divergen (Pemekaran)':'Transform (Geser)',110,120);
        } else {
          const bars=[40+p*1.4,190-p*0.8,80+p*0.9,130],labels=['Tahap A','Tahap B','Tahap C','Stabil'];
          bars.forEach((h,i)=>{ctx.fillStyle=i%2===0?'#967D64':'#6E8B74';ctx.fillRect(45+i*70,300-h,44,h);ctx.fillStyle='#3A3128';ctx.fillText(labels[i],45+i*70,318);});
        }
        tx.textContent=p<35?s1:p<70?s2:s3;
      }
      tl.oninput=draw;spk.onclick=()=>{const u=new SpeechSynthesisUtterance(tx.textContent);u.lang='id-ID';speechSynthesis.speak(u);};draw();
    <\/script></body></html>`;
}
const SIMULATION_TEMPLATES = {
  // === IPA KELAS 10 ===
  'ipa-10-parabola': {
    category: 'IPA', title: 'Fisika 10: Gerak Parabola & Jarak Terjauh',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Menganalisis pengaruh kecepatan awal (v₀) dan sudut elevasi (θ) terhadap jarak (X) dan tinggi maksimum (Y).' },
      { title: 'Alat & Bahan', text: 'Pelontar proyektil virtual, busur derajat (15°–80°), dan meteran lintasan.' },
      { title: 'Rumus Fisika', text: 'X_max = (v₀² · sin 2θ) / g dan Y_max = (v₀² · sin²θ) / 2g.' },
      { title: 'Langkah Percobaan', text: 'Geser kecepatan awal dan sudut elevasi lalu amati lintasan proyektil.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'parabola', v1Label: 'Kecepatan Awal (v₀)', v1Min: 10, v1Max: 35, v1Step: 1, v1Def: 22, v1Unit: 'm/s', v2Label: 'Sudut Elevasi (θ)', v2Min: 15, v2Max: 80, v2Step: 5, v2Def: 45, v2Unit: '°', out1Label: 'Jarak Terjauh (X)', out2Label: 'Tinggi Maksimum (Y)' })
  },
  'ipa-10-mol': {
    category: 'IPA', title: 'Kimia 10: Stoikiometri & Tumbukan Partikel',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Mengamati hubungan suhu dan konsentrasi molaritas terhadap tumbukan partikel.' },
      { title: 'Alat & Bahan', text: 'Bejana reaksi tertutup, pemanas suhu variabel, dan larutan pereaksi.' },
      { title: 'Rumus Kimia', text: 'M = n / V (Molaritas = jumlah mol zat terlarut per liter larutan).' },
      { title: 'Langkah Percobaan', text: 'Naikkan suhu dan konsentrasi larutan untuk melihat frekuensi tumbukan.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'partikel', v1Label: 'Suhu Reaksi (T)', v1Min: 20, v1Max: 100, v1Step: 5, v1Def: 40, v1Unit: '°C', v2Label: 'Konsentrasi (M)', v2Min: 0.2, v2Max: 2.0, v2Step: 0.2, v2Def: 1.0, v2Unit: 'M', out1Label: 'Frekuensi Tumbukan', out2Label: 'Status Reaksi' })
  },
  'ipa-10-ekosistem': {
    category: 'IPA', title: 'Biologi 10: Keseimbangan Ekosistem & Populasi',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Mempelajari keseimbangan antara populasi produsen dan konsumen.' },
      { title: 'Alat & Bahan', text: 'Model ekosistem tertutup dan indikator populasi trofik.' },
      { title: 'Konsep Biologi', text: 'Hukum 10% aliran energi trofik dari produsen ke konsumen.' },
      { title: 'Langkah Percobaan', text: 'Ubah intensitas cahaya dan kepadatan populasi untuk mengamati stabilitas.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'partikel', v1Label: 'Intensitas Cahaya', v1Min: 20, v1Max: 100, v1Step: 5, v1Def: 60, v1Unit: '%', v2Label: 'Kepadatan Populasi', v2Min: 0.4, v2Max: 2.0, v2Step: 0.2, v2Def: 1.0, v2Unit: 'ind/m²', out1Label: 'Laju Transfer Energi', out2Label: 'Keseimbangan Trofik' })
  },

  // === IPA KELAS 11 ===
  'ipa-11-bandul': {
    category: 'IPA', title: 'Fisika 11: Getaran Harmonis (Ayunan Bandul)',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Menentukan hubungan panjang tali (L) terhadap periode ayunan (T).' },
      { title: 'Alat & Bahan', text: 'Statif, tali penggantung (0.3–2.0 m), beban bandul, dan stopwatch.' },
      { title: 'Rumus Fisika', text: 'T = 2π √(L / g) dan f = 1 / T.' },
      { title: 'Langkah Percobaan', text: 'Geser panjang tali dan sudut simpangan untuk menghitung periode getaran.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'bandul', v1Label: 'Panjang Tali (L)', v1Min: 0.3, v1Max: 2.0, v1Step: 0.1, v1Def: 1.0, v1Unit: 'm', v2Label: 'Sudut Awal (θ)', v2Min: 5, v2Max: 45, v2Step: 1, v2Def: 25, v2Unit: '°', out1Label: 'Periode (T)', out2Label: 'Frekuensi (f)' })
  },
  'ipa-11-laju': {
    category: 'IPA', title: 'Kimia 11: Faktor Laju Reaksi Kimia',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Membuktikan pengaruh kenaikan suhu dan molaritas terhadap laju reaksi.' },
      { title: 'Alat & Bahan', text: 'Tabung reaksi, termometer, larutan HCl, dan pita magnesium.' },
      { title: 'Rumus Kimia', text: 'v = k [A]ˣ [B]ʸ (Kenaikan suhu 10°C mempercepat laju reaksi sekitar 2x).' },
      { title: 'Langkah Percobaan', text: 'Geser parameter suhu dan molaritas lalu amati perubahan laju reaksi.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'partikel', v1Label: 'Suhu Larutan', v1Min: 25, v1Max: 95, v1Step: 5, v1Def: 50, v1Unit: '°C', v2Label: 'Molaritas Pereaksi', v2Min: 0.5, v2Max: 2.5, v2Step: 0.25, v2Def: 1.25, v2Unit: 'M', out1Label: 'Laju Reaksi (v)', out2Label: 'Klasifikasi Laju' })
  },
  'ipa-11-osmosis': {
    category: 'IPA', title: 'Biologi 11: Transpor Membran & Osmosis Sel',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Mengamati sel dalam larutan hipotonik, isotonik, dan hipertonik.' },
      { title: 'Alat & Bahan', text: 'Mikroskop virtual, sel epidermis, dan larutan sukrosa.' },
      { title: 'Konsep Biologi', text: 'Osmosis adalah perpindahan molekul air melintasi membran semipermeabel.' },
      { title: 'Langkah Percobaan', text: 'Bandingkan konsentrasi dalam dan luar sel untuk melihat turgiditas/plasmolisis.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'sel', v1Label: 'Konsentrasi Dalam Sel', v1Min: 1, v1Max: 10, v1Step: 0.5, v1Def: 5, v1Unit: '%', v2Label: 'Konsentrasi Luar Sel', v2Min: 1, v2Max: 10, v2Step: 0.5, v2Def: 5, v2Unit: '%', out1Label: 'Kondisi Sel', out2Label: 'Gradien Osmotik' })
  },
  // === IPA KELAS 12 ===
  'ipa-12-ohm': {
    category: 'IPA', title: 'Fisika 12: Listrik Dinamis & Hukum Ohm',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Menganalisis hubungan tegangan (V), hambatan (R), dan kuat arus (I).' },
      { title: 'Alat & Bahan', text: 'Catu daya DC (1–24 V), resistor variabel (2–50 Ω), dan amperemeter.' },
      { title: 'Rumus Fisika', text: 'I = V / R dan Daya Listrik P = V · I.' },
      { title: 'Langkah Percobaan', text: 'Ubah nilai tegangan dan hambatan untuk mengukur kuat arus rangkaian.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'ohm', v1Label: 'Tegangan (V)', v1Min: 1, v1Max: 24, v1Step: 1, v1Def: 12, v1Unit: 'V', v2Label: 'Hambatan (R)', v2Min: 2, v2Max: 50, v2Step: 1, v2Def: 10, v2Unit: 'Ω', out1Label: 'Kuat Arus (I)', out2Label: 'Daya Listrik (P)' })
  },
  'ipa-12-ph': {
    category: 'IPA', title: 'Kimia 12: Titrasi Asam-Basa & Kurva pH',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Menentukan titik ekuivalen titrasi melalui perubahan nilai pH.' },
      { title: 'Alat & Bahan', text: 'Buret 50 mL, labu Erlenmeyer, NaOH, HCl, dan indikator PP.' },
      { title: 'Rumus Kimia', text: 'M₁ · V₁ · a = M₂ · V₂ · b (Pada titik ekuivalen mol H⁺ = mol OH⁻).' },
      { title: 'Langkah Percobaan', text: 'Tambahkan volume basa penitrasi untuk mengamati perubahan pH larutan.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'titrasi', v1Label: 'Volume Basa (NaOH)', v1Min: 5, v1Max: 50, v1Step: 1, v1Def: 20, v1Unit: 'mL', v2Label: 'Volume Asam (HCl)', v2Min: 10, v2Max: 40, v2Step: 5, v2Def: 25, v2Unit: 'mL', out1Label: 'Nilai pH Larutan', out2Label: 'Sifat Larutan' })
  },
  'ipa-12-enzim': {
    category: 'IPA', title: 'Biologi 12: Metabolisme & Kerja Enzim',
    guide: [
      { title: 'Tujuan Praktikum', text: 'Mengamati suhu optimum kerja enzim katalase dan titik denaturasi.' },
      { title: 'Alat & Bahan', text: 'Ekstrak hati (katalase), larutan H₂O₂, dan pengatur suhu.' },
      { title: 'Konsep Biologi', text: 'Enzim bekerja optimal pada 35–40°C dan terdenaturasi pada suhu >60°C.' },
      { title: 'Langkah Percobaan', text: 'Atur suhu dan konsentrasi substrat untuk melihat aktivitas katalitik.' }
    ],
    buildHTML: () => buildIPASimulation({ mode: 'partikel', v1Label: 'Suhu Inkubasi', v1Min: 10, v1Max: 80, v1Step: 5, v1Def: 37, v1Unit: '°C', v2Label: 'Konsentrasi Substrat', v2Min: 0.2, v2Max: 2.0, v2Step: 0.2, v2Def: 1.0, v2Unit: '%', out1Label: 'Aktivitas Enzim', out2Label: 'Status Struktur' })
  },

  // === IPS KELAS 10 ===
  'ips-10-pasar': {
    category: 'IPS', title: 'Ekonomi 10: Keseimbangan Pasar (Demand & Supply)',
    guide: [
      { title: 'Konsep Utama', text: 'Harga keseimbangan terbentuk dari perpotongan kurva permintaan (D) dan penawaran (S).' },
      { title: 'Konteks Kasus', text: 'Panen raya meningkatkan pasokan dan menggeser kurva S ke kanan.' },
      { title: 'Fakta Kunci', text: 'Titik Equilibrium (E) menunjukkan kondisi saat Qd = Qs.' },
      { title: 'Pertanyaan Diskusi', text: 'Apa dampak kelangkaan bahan bakar terhadap pergeseran kurva penawaran?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'kurva', yAxis: 'Harga (P)', xAxis: 'Kuantitas (Q)', s1: 'Tahap 1: Pasokan terbatas, harga keseimbangan naik.', s2: 'Tahap 2: Kondisi keseimbangan pasar (Equilibrium).', s3: 'Tahap 3: Pasokan melimpah menggeser kurva S ke kanan, harga turun.' })
  },
  'ips-10-tektonik': {
    category: 'IPS', title: 'Geografi 10: Dinamika Litosfer & Lempeng Tektonik',
    guide: [
      { title: 'Konsep Utama', text: 'Kerak bumi terbagi menjadi lempeng tektonik yang bergerak akibat arus konveksi.' },
      { title: 'Konteks Spasial', text: 'Indonesia berada di pertemuan lempeng Indo-Australia, Eurasia, dan Pasifik.' },
      { title: 'Fakta Kunci', text: 'Konvergen membentuk zona subduksi; divergen membentuk kerak samudra baru.' },
      { title: 'Pertanyaan Diskusi', text: 'Mengapa pesisir barat Sumatra dan selatan Jawa rawan gempa megathrust?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'lempeng', s1: 'Konvergen: Dua lempeng bertumbukan membentuk zona subduksi.', s2: 'Transform: Dua lempeng saling bergesekan mendatar.', s3: 'Divergen: Dua lempeng saling menjauh membentuk celah kerak baru.' })
  },
  'ips-10-rempah': {
    category: 'IPS', title: 'Sejarah 10: Jalur Perdagangan Rempah Nusantara',
    guide: [
      { title: 'Konsep Utama', text: 'Letak strategis Nusantara menjadikannya poros maritim internasional.' },
      { title: 'Konteks Kronologis', text: 'Abad ke-15–17 menandai ramainya bandar Ternate, Makassar, Banten, dan Malaka.' },
      { title: 'Fakta Kunci', text: 'Pelaut memanfaatkan angin muson barat dan timur untuk berlayar.' },
      { title: 'Pertanyaan Diskusi', text: 'Mengapa penguasaan pelabuhan transit menentukan kejayaan kerajaan maritim?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'peta', s1: 'Fase 1: Kapal rempah bertolak dari Maluku menuju Makassar.', s2: 'Fase 2: Komoditas cengkih dan pala diperdagangkan di Banten.', s3: 'Fase 3: Kapal melintasi Selat Malaka menuju jaringan perdagangan dunia.' })
  },
  // === IPS KELAS 11 ===
  'ips-11-inflasi': {
    category: 'IPS', title: 'Ekonomi 11: Kebijakan Moneter & Pengendalian Inflasi',
    guide: [
      { title: 'Konsep Utama', text: 'Bank Sentral mengatur jumlah uang beredar untuk menjaga stabilitas rupiah.' },
      { title: 'Konteks Kasus', text: 'Kenaikan suku bunga acuan mendorong tabungan dan menekan inflasi.' },
      { title: 'Fakta Kunci', text: 'Instrumen moneter: politik diskonto, operasi pasar terbuka, dan GWM.' },
      { title: 'Pertanyaan Diskusi', text: 'Bagaimana dampak kenaikan suku bunga terhadap investasi UMKM?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'kurva', yAxis: 'Suku Bunga (r)', xAxis: 'Jumlah Uang (M)', s1: 'Tahap 1: Uang beredar berlebih memicu inflasi.', s2: 'Tahap 2: Bank Sentral menyesuaikan suku bunga acuan.', s3: 'Tahap 3: Kebijakan moneter kontraktif berhasil meredam inflasi.' })
  },
  'ips-11-demografi': {
    category: 'IPS', title: 'Geografi 11: Piramida Penduduk & Bonus Demografi',
    guide: [
      { title: 'Konsep Utama', text: 'Komposisi umur penduduk menentukan rasio ketergantungan.' },
      { title: 'Konteks Spasial', text: 'Indonesia memasuki fase dominasi penduduk usia produktif (15–64 tahun).' },
      { title: 'Fakta Kunci', text: 'Bonus demografi tercapai saat angka ketergantungan di bawah 50%.' },
      { title: 'Pertanyaan Diskusi', text: 'Apa syarat utama agar bonus demografi tidak menjadi beban pengangguran?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'grafik', s1: 'Piramida Ekspansif: Dominasi penduduk usia muda.', s2: 'Piramida Stasioner: Komposisi usia muda dan produktif seimbang.', s3: 'Bonus Demografi: Proporsi penduduk usia produktif mencapai puncak.' })
  },
  'ips-11-mobilitas': {
    category: 'IPS', title: 'Sosiologi 11: Mobilitas & Stratifikasi Sosial',
    guide: [
      { title: 'Konsep Utama', text: 'Mobilitas sosial adalah perpindahan status seseorang dalam stratifikasi sosial.' },
      { title: 'Konteks Kasus', text: 'Pendidikan tinggi dan literasi digital menjadi saluran mobilitas vertikal naik.' },
      { title: 'Fakta Kunci', text: 'Bentuk mobilitas: social climbing, social sinking, dan antargenerasi.' },
      { title: 'Pertanyaan Diskusi', text: 'Faktor penghambat apa saja yang membatasi mobilitas sosial di daerah terpencil?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'grafik', s1: 'Kondisi Awal: Akses pendidikan dan ekonomi masih terbatas.', s2: 'Proses Mobilitas: Pemerataan pendidikan membuka peluang kenaikan status.', s3: 'Hasil Struktur: Terjadi mobilitas vertikal naik dan perluasan kelas menengah.' })
  },

  // === IPS KELAS 12 ===
  'ips-12-apbn': {
    category: 'IPS', title: 'Ekonomi 12: Kebijakan Fiskal, APBN & Pertumbuhan',
    guide: [
      { title: 'Konsep Utama', text: 'APBN berfungsi sebagai instrumen alokasi, distribusi, dan stabilisasi ekonomi.' },
      { title: 'Konteks Kasus', text: 'Belanja infrastruktur dan pendidikan mendorong produktivitas nasional.' },
      { title: 'Fakta Kunci', text: 'Penerimaan negara bersumber dari pajak, PNBP, dan hibah.' },
      { title: 'Pertanyaan Diskusi', text: 'Mengapa rasio pajak menentukan kemandirian pembiayaan pembangunan?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'grafik', s1: 'Anggaran Defisit: Belanja negara ditingkatkan untuk stimulus ekonomi.', s2: 'Anggaran Berimbang: Penerimaan pajak sebanding dengan belanja publik.', s3: 'Pertumbuhan Optimal: Investasi pendidikan dan infrastruktur meningkatkan PDB.' })
  },
  'ips-12-wilayah': {
    category: 'IPS', title: 'Geografi 12: Teori Titik Henti & Interaksi Desa–Kota',
    guide: [
      { title: 'Konsep Utama', text: 'Interaksi wilayah dipengaruhi jumlah penduduk dan jarak antarwilayah.' },
      { title: 'Konteks Spasial', text: 'Teori Titik Henti menentukan lokasi strategis pusat pelayanan publik.' },
      { title: 'Fakta Kunci', text: 'Lokasi titik henti selalu lebih dekat ke wilayah berpenduduk lebih kecil.' },
      { title: 'Pertanyaan Diskusi', text: 'Bagaimana pembangunan jalan tol memengaruhi interaksi desa–kota?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'kurva', yAxis: 'Kekuatan Interaksi', xAxis: 'Jarak Wilayah (km)', s1: 'Jarak Dekat: Arus komuter dan perdagangan desa–kota sangat intensif.', s2: 'Titik Henti: Lokasi optimal penempatan fasilitas publik.', s3: 'Jarak Jauh: Kekuatan interaksi melemah seiring bertambahnya jarak.' })
  },
  'ips-12-globalisasi': {
    category: 'IPS', title: 'Sosiologi 12: Perubahan Sosial & Arus Globalisasi',
    guide: [
      { title: 'Konsep Utama', text: 'Globalisasi mempercepat pertukaran budaya dan teknologi lintas negara.' },
      { title: 'Konteks Kasus', text: 'Transformasi digital mengubah pola interaksi dan melahirkan budaya hibrida.' },
      { title: 'Fakta Kunci', text: 'Tantangan globalisasi meliputi cultural lag dan konsumerisme.' },
      { title: 'Pertanyaan Diskusi', text: 'Bagaimana strategi generasi muda menjaga kearifan lokal di era digital?' }
    ],
    buildHTML: () => buildIPSSimulation({ mode: 'grafik', s1: 'Masyarakat Tradisional: Interaksi sosial berbasis komunitas lokal.', s2: 'Transisi Modernisasi: Adopsi teknologi memperluas jejaring sosial.', s3: 'Globalisasi Digital: Keterhubungan global menuntut penguatan literasi.' })
  }
};
