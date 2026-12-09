function buildIPASimulation(cfg) {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
    body{font-family:sans-serif;background:#FAF6EE;color:#3A3128;margin:0;padding:12px;display:flex;gap:12px;align-items:center}
    canvas{background:#FFFDF9;border:1px solid #E2D6C1;border-radius:14px}
    .c{flex:1;display:flex;flex-direction:column;gap:8px}.b{background:#FFFDF9;padding:10px;border-radius:10px;border:1px solid #E2D6C1}
    label{font-size:12px;font-weight:bold;display:block;margin-bottom:4px}
    input{width:100%;accent-color:#876E56}b{color:#7A624B;font-size:15px}
  </style></head><body>
    <canvas id="c" width="330" height="330"></canvas>
    <div class="c">
      <div class="b"><label>${cfg.v1Label}: <span id="v1">${cfg.v1Def}</span> ${cfg.v1Unit}</label>
        <input type="range" id="s1" min="${cfg.v1Min}" max="${cfg.v1Max}" step="${cfg.v1Step}" value="${cfg.v1Def}"></div>
      <div class="b"><label>${cfg.v2Label}: <span id="v2">${cfg.v2Def}</span> ${cfg.v2Unit}</label>
        <input type="range" id="s2" min="${cfg.v2Min}" max="${cfg.v2Max}" step="${cfg.v2Step}" value="${cfg.v2Def}"></div>
      <div class="b"><div>${cfg.out1Label}: <b id="o1">-</b></div><div>${cfg.out2Label}: <b id="o2">-</b></div></div>
    </div>
    <script>
      const ctx=c.getContext('2d'),m='${cfg.mode}';let t=0;
      function loop(){
        const a=+s1.value,b=+s2.value;v1.textContent=a;v2.textContent=b;
        ctx.clearRect(0,0,330,330);ctx.font='12px sans-serif';
        if(m==='jangka'){
          o1.textContent=(a+b*0.01).toFixed(2)+' cm';o2.textContent='Ketelitian 0.01 cm';
          ctx.fillStyle='#C8B8A2';ctx.fillRect(20,120,290,36);ctx.fillStyle='#876E56';ctx.fillRect(30+a*12,156,95,32);
          ctx.fillStyle='#3A3128';for(let i=0;i<=20;i++){ctx.fillRect(30+i*13,120,1.5,i%5===0?16:9);if(i%5===0)ctx.fillText(i,27+i*13,114);}
          ctx.fillStyle='#B84A39';ctx.fillRect(30+a*12+b*0.8,156,2,18);ctx.fillText('Skala Nonius: '+b,35+a*12,205);
        } else if(m==='parabola'){
          const rad=b*Math.PI/180,vx=a*Math.cos(rad),vy=a*Math.sin(rad),T=(2*vy)/9.8,R=vx*T,H=(vy*vy)/(2*9.8);
          o1.textContent=R.toFixed(1)+' m';o2.textContent=H.toFixed(1)+' m';
          ctx.strokeStyle='#967D64';ctx.setLineDash([4,4]);ctx.beginPath();
          for(let i=0;i<=40;i++){const tt=(T*i)/40,px=20+vx*tt*2.6,py=300-(vy*tt-0.5*9.8*tt*tt)*2.6;i===0?ctx.moveTo(px,py):ctx.lineTo(px,py);}
          ctx.stroke();ctx.setLineDash([]);
          const ct=(t%Math.max(0.5,T)),bx=20+vx*ct*2.6,by=300-(vy*ct-0.5*9.8*ct*ct)*2.6;
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(bx,by,8,0,7);ctx.fill();
        } else if(m==='bandul'){
          const T=2*Math.PI*Math.sqrt(a/9.8);o1.textContent=T.toFixed(2)+' s';o2.textContent=(1/T).toFixed(2)+' Hz';
          const th=(b*Math.PI/180)*Math.cos((2*Math.PI/T)*t),bx=165+a*115*Math.sin(th),by=30+a*115*Math.cos(th);
          ctx.fillStyle='#7A624B';ctx.fillRect(85,20,160,10);ctx.beginPath();ctx.moveTo(165,30);ctx.lineTo(bx,by);ctx.strokeStyle='#3A3128';ctx.lineWidth=2.5;ctx.stroke();
          ctx.beginPath();ctx.arc(bx,by,14,0,7);ctx.fillStyle='#967D64';ctx.fill();
        } else if(m==='archimedes'){
          const diff=a-b;o1.textContent=diff<0?'Terapung':diff>0?'Tenggelam':'Melayang';o2.textContent='Fa = '+(b*9.8*0.5).toFixed(1)+' N';
          ctx.fillStyle='rgba(110,168,195,0.45)';ctx.fillRect(50,110,230,190);ctx.strokeStyle='#3A3128';ctx.strokeRect(50,80,230,220);
          const yPos=Math.max(85,Math.min(240,165+diff*18));
          ctx.fillStyle='#876E56';ctx.fillRect(130,yPos,70,55);ctx.fillStyle='#FFF';ctx.fillText('ρ='+a,145,yPos+32);
        } else if(m==='ohm'){
          const I=a/b;o1.textContent=I.toFixed(2)+' A';o2.textContent=(a*I).toFixed(2)+' W';
          ctx.strokeStyle='#7A624B';ctx.lineWidth=6;ctx.strokeRect(55,55,220,220);
          ctx.fillStyle='#3A3128';ctx.fillRect(38,140,34,48);ctx.fillStyle='#FFF';ctx.fillText(a+'V',44,168);
          ctx.fillStyle='#D99B52';ctx.fillRect(258,130,34,68);ctx.fillStyle='#3A3128';ctx.fillText(b+'Ω',263,168);
          const off=(t*I*45)%40;ctx.fillStyle='#2B7A78';
          for(let x=55+off;x<275;x+=40){ctx.beginPath();ctx.arc(x,55,5,0,7);ctx.fill();ctx.beginPath();ctx.arc(330-x,275,5,0,7);ctx.fill();}
        } else if(m==='atom'){
          const shells=Math.min(4,Math.ceil(a/8));o1.textContent=shells+' Kulit Elektron';o2.textContent='Energi: '+(a*b).toFixed(1)+' eV';
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(165,165,14,0,7);ctx.fill();
          for(let s=1;s<=shells;s++){
            const r=32*s;ctx.strokeStyle='#B8A58E';ctx.beginPath();ctx.arc(165,165,r,0,7);ctx.stroke();
            const ang=t*(2/s)+s;ctx.fillStyle='#2B7A78';ctx.beginPath();ctx.arc(165+r*Math.cos(ang),165+r*Math.sin(ang),5,0,7);ctx.fill();
          }
        } else if(m==='piramida'){
          o1.textContent=(a*10)+' kkal (Produsen)';o2.textContent='Transfer 10% = '+(a)+' kkal';
          const tiers=[{w:240,c:'#6E8B74',l:'Produsen'},{w:175,c:'#8FA876',l:'Konsumen I'},{w:115,c:'#D99B52',l:'Konsumen II'},{w:65,c:'#B84A39',l:'Puncak'}];
          tiers.forEach((tr,i)=>{const w=tr.w*(0.6+a/200);ctx.fillStyle=tr.c;ctx.fillRect(165-w/2,240-i*52,w,44);ctx.fillStyle='#FFF';ctx.fillText(tr.l,140,266-i*52);});
        } else if(m==='virus'){
          const win=a>=b;o1.textContent=win?'Imunitas Bertahan':'Replikasi Litik Aktif';o2.textContent='Rasio Antibodi/Virus: '+(a/b).toFixed(2);
          ctx.strokeStyle='#5C4938';ctx.lineWidth=4;ctx.beginPath();ctx.arc(165,175,95,0,7);ctx.stroke();
          ctx.fillStyle=win?'rgba(110,139,116,0.3)':'rgba(184,74,57,0.25)';ctx.fill();
          const count=Math.round(b*2);for(let i=0;i<count;i++){const ang=t+i*1.1,rad=win?112:45;ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(165+rad*Math.cos(ang),175+rad*Math.sin(ang),7,0,7);ctx.fill();}
          ctx.fillStyle='#3A3128';ctx.fillText(win?'Antibodi Memblokir Kapsid':'Virion Menginfeksi Inti Sel',88,45);
        } else if(m==='sel'){
          const diff=b-a;o1.textContent=diff>0?'Hipertonik (Plasmolisis)':diff<0?'Hipotonik (Turgid)':'Isotonik';o2.textContent='Selisih: '+Math.abs(diff).toFixed(1)+'%';
          const radius=Math.max(42,Math.min(110,78-diff*5));
          ctx.strokeStyle='#5C4938';ctx.lineWidth=6;ctx.strokeRect(50,50,230,230);
          ctx.fillStyle='rgba(163,184,153,0.55)';ctx.beginPath();ctx.arc(165,165,radius,0,7);ctx.fill();ctx.strokeStyle='#2E6F40';ctx.lineWidth=3;ctx.stroke();
          ctx.fillStyle='#7A624B';ctx.beginPath();ctx.arc(165,165,20,0,7);ctx.fill();
        } else if(m==='titrasi'){
          const ph=Math.min(13.5,Math.max(1.0,1.5+(a/b)*5.5));o1.textContent='pH '+ph.toFixed(2);o2.textContent=ph<6.8?'Asam':ph>7.2?'Basa':'Netral (Ekuivalen)';
          ctx.fillStyle='#E2D6C1';ctx.fillRect(105,115,120,175);
          ctx.fillStyle=ph<6.8?'rgba(235,180,90,0.65)':ph>7.2?'rgba(219,112,147,0.75)':'rgba(163,184,153,0.7)';
          ctx.fillRect(109,165,112,121);ctx.strokeStyle='#3A3128';ctx.strokeRect(105,115,120,175);
          ctx.fillStyle='#7A624B';ctx.fillRect(157,20,16,85);ctx.beginPath();ctx.arc(165,115+(t*60)%45,4,0,7);ctx.fill();
        } else if(m==='dna'){
          o1.textContent=(a*3)+' Pasang Basa';o2.textContent='Tahap Ekspresi: '+(b*10)+'%';
          for(let y=40;y<290;y+=18){
            const x1=165+55*Math.sin(y*0.04+t*2),x2=165-55*Math.sin(y*0.04+t*2);
            ctx.strokeStyle='#967D64';ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();
            ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(x1,y,5,0,7);ctx.fill();
            ctx.fillStyle='#2B7A78';ctx.beginPath();ctx.arc(x2,y,5,0,7);ctx.fill();
          }
        } else if(m==='gelombang'){
          o1.textContent=(a*b).toFixed(1)+' m/s';o2.textContent='λ = '+b+' m';
          ctx.strokeStyle='#876E56';ctx.lineWidth=3;ctx.beginPath();
          for(let x=20;x<310;x++){const y=165+55*Math.sin((x/b)*0.35-t*a*0.8);x===20?ctx.moveTo(x,y):ctx.lineTo(x,y);}
          ctx.stroke();
        } else {
          const rate=(a*b)/100;o1.textContent=rate.toFixed(2)+' unit/s';o2.textContent=(rate>1.5?'Tinggi / Aktif':'Rendah / Lambat');
          ctx.strokeStyle='#7A624B';ctx.lineWidth=3;ctx.strokeRect(35,35,260,260);
          const count=Math.min(35,Math.round(b*15));
          for(let i=0;i<count;i++){const px=50+((i*53+t*a*2.2)%230),py=50+((i*97+t*a*1.7)%230);ctx.fillStyle=i%2===0?'#B84A39':'#2B7A78';ctx.beginPath();ctx.arc(px,py,6,0,7);ctx.fill();}
        }
        t+=0.025;requestAnimationFrame(loop);
      }loop();
    <\/script></body></html>`;
}
function buildIPSSimulation(cfg) {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>
    body{font-family:sans-serif;background:#FAF6EE;color:#3A3128;margin:0;padding:12px;display:flex;gap:12px;align-items:center}
    canvas{background:#FFFDF9;border:1px solid #E2D6C1;border-radius:14px}
    .p{flex:1;display:flex;flex-direction:column;gap:10px}.b{background:#FFFDF9;padding:12px;border-radius:10px;border:1px solid #E2D6C1}
    button{background:#876E56;color:#fff;border:none;padding:10px;border-radius:8px;cursor:pointer;font-weight:bold;width:100%}
    input{width:100%;accent-color:#876E56}
  </style></head><body>
    <canvas id="c" width="330" height="330"></canvas>
    <div class="p">
      <div class="b"><b>Alur Waktu / Variabel (0–100%)</b><input type="range" id="tl" min="0" max="100" value="50"><p id="tx" style="font-size:13px;margin-top:6px"></p></div>
      <div class="b"><button id="spk">🔊 Putar Narasi Suara (TTS)</button></div>
    </div>
    <script>
      const ctx=c.getContext('2d'),m='${cfg.mode}',s1='${cfg.s1}',s2='${cfg.s2}',s3='${cfg.s3}';
      function draw(){
        const p=+tl.value;ctx.clearRect(0,0,330,330);ctx.font='12px sans-serif';
        if(m==='kurva'){
          const sh=(p-50)*1.05;ctx.strokeStyle='#3A3128';ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(40,25);ctx.lineTo(40,295);ctx.lineTo(305,295);ctx.stroke();
          ctx.fillText('${cfg.yAxis||'Variabel Y'}',15,18);ctx.fillText('${cfg.xAxis||'Variabel X'}',235,315);
          ctx.strokeStyle='#B84A39';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(65,60);ctx.lineTo(270,265);ctx.stroke();
          ctx.strokeStyle='#2E6F40';ctx.beginPath();ctx.moveTo(65+sh,265);ctx.lineTo(270+sh,60);ctx.stroke();
          ctx.fillStyle='#3A3128';ctx.beginPath();ctx.arc(167+sh/2,162+sh/2,6,0,7);ctx.fill();
        } else if(m==='peta'){
          const f=p/100,pts=[{x:280,y:150},{x:210,y:195},{x:110,y:240},{x:50,y:115}];
          ctx.fillStyle='#A3B899';ctx.fillRect(28,88,38,118);ctx.fillRect(92,230,82,20);ctx.fillRect(198,140,34,58);ctx.fillRect(265,135,32,32);
          ctx.strokeStyle='#967D64';ctx.setLineDash([5,5]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);pts.forEach(pt=>ctx.lineTo(pt.x,pt.y));ctx.stroke();ctx.setLineDash([]);
          pts.forEach(pt=>{ctx.fillStyle='#3A3128';ctx.beginPath();ctx.arc(pt.x,pt.y,5,0,7);ctx.fill();});
          const seg=Math.min(2,Math.floor(f*3)),lt=(f*3)-seg;
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(pts[seg].x+(pts[seg+1].x-pts[seg].x)*lt,pts[seg].y+(pts[seg+1].y-pts[seg].y)*lt,8,0,7);ctx.fill();
        } else if(m==='lempeng'){
          const gap=(p-50)*0.7;ctx.fillStyle='#D99B52';ctx.fillRect(20,165,140-gap*0.3,88);ctx.fillStyle='#876E56';ctx.fillRect(170+gap*0.3,165,140,88);
          ctx.fillStyle='#B84A39';ctx.beginPath();ctx.arc(165,165,12+Math.abs(gap)*0.4,0,7);ctx.fill();
        } else if(m==='piramida'){
          const ages=['65+','45-64','25-44','15-24','0-14'];
          ages.forEach((ag,i)=>{const w=35+(i===2||i===3?p*0.8:(100-p)*0.7);ctx.fillStyle='#967D64';ctx.fillRect(160-w,55+i*46,w,32);ctx.fillStyle='#6E8B74';ctx.fillRect(170,55+i*46,w,32);ctx.fillStyle='#3A3128';ctx.fillText(ag,152,75+i*46);});
        } else {
          const bars=[40+p*1.3,185-p*0.75,75+p*0.85,125],labels=['Tahap 1','Tahap 2','Tahap 3','Target'];
          bars.forEach((h,i)=>{ctx.fillStyle=i%2===0?'#967D64':'#6E8B74';ctx.fillRect(42+i*68,290-h,42,h);ctx.fillStyle='#3A3128';ctx.fillText(labels[i],42+i*68,310);});
        }
        tx.textContent=p<35?s1:p<70?s2:s3;
      }
      tl.oninput=draw;spk.onclick=()=>{const u=new SpeechSynthesisUtterance(tx.textContent);u.lang='id-ID';speechSynthesis.speak(u);};draw();
    <\/script></body></html>`;
}

const CURRICULUM_DB = {
  '10-Fisika': [
    { id: 'f10-1', title: 'Smt 1 • Bab 1: Pengukuran, Jangka Sorong & Angka Penting', mode: 'jangka', v1: ['Skala Utama', 0, 12, 1, 4, 'cm'], v2: ['Skala Nonius', 0, 9, 1, 5, 'mm'], out: ['Hasil Pengukuran', 'Ketelitian Alat'], rumus: 'Hasil = Skala Utama + (Skala Nonius × 0,01 cm)' },
    { id: 'f10-2', title: 'Smt 1 • Bab 2: Energi Terbarukan & Usaha–Energi', mode: 'parabola', v1: ['Kecepatan Aliran', 10, 35, 1, 20, 'm/s'], v2: ['Sudut Sudu Turbin', 15, 75, 5, 45, '°'], out: ['Jangkauan Energi', 'Potensi Ketinggian'], rumus: 'Em = Ep + Ek = m·g·h + ½·m·v²' },
    { id: 'f10-3', title: 'Smt 2 • Bab 3: Pemanasan Global & Efek Rumah Kaca', mode: 'partikel', v1: ['Konsentrasi CO₂', 20, 100, 5, 55, 'ppm'], v2: ['Radiasi Termal', 0.4, 2.0, 0.2, 1.2, 'kW/m²'], out: ['Serapan Kalor', 'Status Atmosfer'], rumus: 'Q = m · c · ΔT (Kesetimbangan Radiasi Termal)' },
    { id: 'f10-4', title: 'Smt 2 • Bab 4: Gelombang Bunyi & Cahaya Dasar', mode: 'gelombang', v1: ['Frekuensi (f)', 1, 10, 1, 4, 'Hz'], v2: ['Panjang Gelombang (λ)', 1, 8, 1, 3, 'm'], out: ['Cepat Rambat (v)', 'Panjang Gelombang'], rumus: 'v = λ · f' }
  ],
  '10-Kimia': [
    { id: 'k10-1', title: 'Smt 1 • Bab 1: Kimia Hijau & Netralisasi Limbah', mode: 'titrasi', v1: ['Volume Penetral', 5, 50, 1, 25, 'mL'], v2: ['Volume Limbah', 10, 40, 5, 25, 'mL'], out: ['Tingkat pH Limbah', 'Status Netralisasi'], rumus: '12 Prinsip Kimia Hijau & Efisiensi Atom' },
    { id: 'k10-2', title: 'Smt 1 • Bab 2: Struktur Atom Bohr & Konfigurasi Elektron', mode: 'atom', v1: ['Nomor Atom (Z)', 1, 30, 1, 11, 'e⁻'], v2: ['Energi Foton', 1, 10, 1, 4, 'eV'], out: ['Jumlah Kulit', 'Energi Eksitasi'], rumus: 'Kapasitas Maksimum Kulit = 2n²' },
    { id: 'k10-3', title: 'Smt 2 • Bab 3: Hukum Dasar Kimia (Lavoisier, Proust, Dalton)', mode: 'partikel', v1: ['Suhu Reaksi', 25, 95, 5, 50, '°C'], v2: ['Perbandingan Massa', 0.5, 2.0, 0.25, 1.0, 'g'], out: ['Laju Pembentukan Zat', 'Hukum Kekekalan'], rumus: 'Massa Zat Sebelum = Massa Zat Sesudah Reaksi' },
    { id: 'k10-4', title: 'Smt 2 • Bab 4: Tata Nama Senyawa & Persamaan Reaksi', mode: 'titrasi', v1: ['Mol Pereaksi A', 5, 50, 5, 20, 'mmol'], v2: ['Mol Pereaksi B', 10, 40, 5, 20, 'mmol'], out: ['Derajat Keasaman', 'Keseimbangan Mol'], rumus: 'aA + bB → cC + dD' }
  ],
  '10-Biologi': [
    { id: 'b10-1', title: 'Smt 1 • Bab 1: Keanekaragaman Hayati & Tingkat Ekosistem', mode: 'piramida', v1: ['Energi Produsen', 20, 100, 5, 65, 'kkal'], v2: ['Kepadatan Spesies', 1, 10, 1, 5, 'sp/ha'], out: ['Biomassa Produsen', 'Transfer Trofik'], rumus: 'Keanekaragaman Tingkat Gen, Jenis, dan Ekosistem' },
    { id: 'b10-2', title: 'Smt 1 • Bab 2: Virus, Replikasi Litik & Imunitas', mode: 'virus', v1: ['Respons Antibodi', 1, 10, 1, 6, 'unit'], v2: ['Jumlah Virion', 1, 10, 1, 4, 'unit'], out: ['Kondisi Sel Inang', 'Rasio Pertahanan'], rumus: 'Siklus Litik vs Siklus Lisogenik' },
    { id: 'b10-3', title: 'Smt 2 • Bab 3: Piramida Energi & Aliran Ekosistem', mode: 'piramida', v1: ['Intensitas Cahaya', 20, 100, 5, 70, '%'], v2: ['Populasi Produsen', 1, 10, 1, 6, 'kg/m²'], out: ['Energi Primer', 'Efisiensi 10%'], rumus: 'Hukum 10% Aliran Energi Antar Tingkat Trofik' },
    { id: 'b10-4', title: 'Smt 2 • Bab 4: Perubahan Lingkungan & Pengelolaan Limbah', mode: 'titrasi', v1: ['Dosis Bioremediasi', 5, 50, 5, 25, 'mL'], v2: ['Kadar Polutan Air', 10, 40, 5, 20, 'mg/L'], out: ['Kualitas pH Air', 'Kondisi Perairan'], rumus: 'BOD, COD, dan Indikator Kualitas Air' }
  ],
  '11-Fisika': [
    { id: 'f11-1', title: 'Smt 1 • Bab 1: Vektor & Kinematika Gerak Parabola', mode: 'parabola', v1: ['Kecepatan Awal (v₀)', 10, 35, 1, 22, 'm/s'], v2: ['Sudut Elevasi (θ)', 15, 80, 5, 45, '°'], out: ['Jarak Terjauh (X)', 'Tinggi Maksimum (Y)'], rumus: 'X = (v₀²·sin 2θ)/g ; Y = (v₀²·sin²θ)/2g' },
    { id: 'f11-2', title: 'Smt 1 • Bab 2: Dinamika Gerak, Hukum Newton & Momentum', mode: 'parabola', v1: ['Impuls Gaya (F)', 10, 35, 2, 24, 'N'], v2: ['Sudut Dorong', 15, 75, 5, 30, '°'], out: ['Jangkauan Gerak', 'Puncak Lintasan'], rumus: 'ΣF = m · a ; I = Δp = m · Δv' },
    { id: 'f11-3', title: 'Smt 2 • Bab 3: Fluida Statis & Hukum Archimedes', mode: 'archimedes', v1: ['Massa Jenis Benda', 1, 10, 0.5, 4, 'g/cm³'], v2: ['Massa Jenis Fluida', 1, 10, 0.5, 5, 'g/cm³'], out: ['Posisi Benda', 'Gaya Apung (Fa)'], rumus: 'Fa = ρ_fluida · g · V_tercelup' },
    { id: 'f11-4', title: 'Smt 2 • Bab 4: Getaran Harmonis, Gelombang & Suhu-Kalor', mode: 'bandul', v1: ['Panjang Tali (L)', 0.3, 2.0, 0.1, 1.0, 'm'], v2: ['Simpangan Awal (θ)', 5, 45, 1, 25, '°'], out: ['Periode (T)', 'Frekuensi (f)'], rumus: 'T = 2π √(L / g) ; Q = m · c · ΔT' }
  ],
  '11-Kimia': [
    { id: 'k11-1', title: 'Smt 1 • Bab 1: Struktur Atom, Ikatan Kimia & Bentuk Molekul', mode: 'atom', v1: ['Nomor Atom (Z)', 2, 30, 1, 17, 'e⁻'], v2: ['Energi Ikatan', 1, 10, 1, 6, 'kJ'], out: ['Konfigurasi Kulit', 'Kestabilan Ikatan'], rumus: 'Teori VSEPR & Hibridisasi Orbital' },
    { id: 'k11-2', title: 'Smt 1 • Bab 2: Termokimia & Perubahan Entalpi (ΔH)', mode: 'partikel', v1: ['Suhu Kalorimeter', 25, 95, 5, 45, '°C'], v2: ['Konsentrasi Reaktan', 0.5, 2.0, 0.25, 1.0, 'M'], out: ['Laju Pelepasan Kalor', 'Jenis Reaksi'], rumus: 'ΔH = H_produk − H_reaktan ; q = m · c · ΔT' },
    { id: 'k11-3', title: 'Smt 2 • Bab 3: Laju Reaksi & Kesetimbangan Kimia', mode: 'partikel', v1: ['Suhu Reaksi (T)', 25, 95, 5, 55, '°C'], v2: ['Molaritas (M)', 0.5, 2.5, 0.25, 1.5, 'M'], out: ['Laju Reaksi (v)', 'Arah Kesetimbangan'], rumus: 'v = k [A]ˣ [B]ʸ ; Kc = [C]ᶜ[D]ᵈ / [A]ᵃ[B]ᵇ' },
    { id: 'k11-4', title: 'Smt 2 • Bab 4: Asam-Basa, Larutan Penyangga & Titrasi', mode: 'titrasi', v1: ['Volume Basa (NaOH)', 5, 50, 1, 22, 'mL'], v2: ['Volume Asam (HCl)', 10, 40, 5, 25, 'mL'], out: ['Nilai pH Larutan', 'Titik Ekuivalen'], rumus: 'pH = −log [H⁺] ; M₁·V₁·a = M₂·V₂·b' }
  ],
  '11-Biologi': [
    { id: 'b11-1', title: 'Smt 1 • Bab 1: Sel & Transpor Membran (Difusi & Osmosis)', mode: 'sel', v1: ['Konsentrasi Intrasel', 1, 10, 0.5, 5, '%'], v2: ['Konsentrasi Ekstrasel', 1, 10, 0.5, 5, '%'], out: ['Kondisi Membran Sel', 'Gradien Osmotik'], rumus: 'Hipotonik (Turgid), Isotonik, Hipertonik (Plasmolisis)' },
    { id: 'b11-2', title: 'Smt 1 • Bab 2: Jaringan Tumbuhan, Hewan & Sistem Gerak', mode: 'bandul', v1: ['Panjang Lengan Otot', 0.3, 2.0, 0.1, 1.1, 'm'], v2: ['Sudut Kontraksi', 5, 45, 2, 30, '°'], out: ['Periode Gerak', 'Frekuensi Kontraksi'], rumus: 'Mekanisme Kontraksi Aktin–Miosin (Sliding Filament)' },
    { id: 'b11-3', title: 'Smt 2 • Bab 3: Sistem Sirkulasi, Respirasi & Ekskresi', mode: 'ohm', v1: ['Tekanan Pompa Jantung', 5, 24, 1, 12, 'kPa'], v2: ['Resistensi Pembuluh', 2, 40, 2, 10, 'unit'], out: ['Debit Aliran Darah', 'Energi Sirkulasi'], rumus: 'Curah Jantung = Volume Sekuncup × Denyut/Menit' },
    { id: 'b11-4', title: 'Smt 2 • Bab 4: Sistem Koordinasi, Hormon & Imunitas', mode: 'gelombang', v1: ['Frekuensi Impuls Saraf', 1, 10, 1, 6, 'Hz'], v2: ['Panjang Akson', 1, 8, 1, 4, 'mm'], out: ['Kecepatan Impuls', 'Jarak Sinapsis'], rumus: 'Potensial Aksi & Transmisi Neurotransmitter' }
  ],

  '12-Fisika': [
    { id: 'f12-1', title: 'Smt 1 • Bab 1: Listrik Statis & Listrik Dinamis (Hukum Ohm)', mode: 'ohm', v1: ['Tegangan Sumber (V)', 1, 24, 1, 12, 'V'], v2: ['Hambatan Total (R)', 2, 50, 1, 10, 'Ω'], out: ['Kuat Arus (I)', 'Daya Listrik (P)'], rumus: 'I = V / R ; P = V · I = I² · R' },
    { id: 'f12-2', title: 'Smt 1 • Bab 2: Medan Magnet & Induksi Elektromagnetik', mode: 'gelombang', v1: ['Frekuensi Kumparan', 1, 10, 1, 5, 'Hz'], v2: ['Fluks Magnetik', 1, 8, 1, 4, 'Wb'], out: ['GGL Induksi AC', 'Periode Gelombang'], rumus: 'ε = −N · (ΔΦ / Δt)' },
    { id: 'f12-3', title: 'Smt 2 • Bab 3: Relativitas Khusus & Fisika Kuantum (Foton)', mode: 'atom', v1: ['Tingkat Eksitasi', 2, 28, 1, 14, 'n'], v2: ['Frekuensi Foton', 1, 10, 1, 7, 'Hz'], out: ['Orbit Elektron', 'Energi Foton (E=hf)'], rumus: 'E = h · f = (h · c) / λ' },
    { id: 'f12-4', title: 'Smt 2 • Bab 4: Fisika Inti, Radioaktivitas & Teknologi Digital', mode: 'partikel', v1: ['Energi Tumbukan Inti', 20, 100, 5, 75, 'MeV'], v2: ['Massa Radioaktif', 0.4, 2.0, 0.2, 1.0, 'g'], out: ['Aktivitas Peluruhan', 'Status Reaksi Inti'], rumus: 'N(t) = N₀ · (½)^(t / T½)' }
  ],
  '12-Kimia': [
    { id: 'k12-1', title: 'Smt 1 • Bab 1: Sifat Koligatif Larutan (Tekanan Osmotik)', mode: 'sel', v1: ['Molaritas Dalam Membran', 1, 10, 0.5, 4, 'M'], v2: ['Molaritas Luar Membran', 1, 10, 0.5, 7, 'M'], out: ['Arah Aliran Pelarut', 'Selisih Konsentrasi'], rumus: 'π = M · R · T · i ; ΔTb = Kb · m · i' },
    { id: 'k12-2', title: 'Smt 1 • Bab 2: Reaksi Redoks, Sel Volta & Elektrolisis', mode: 'ohm', v1: ['Potensial Sel (E°sel)', 1, 24, 1, 11, 'V'], v2: ['Hambatan Elektrolit', 2, 50, 1, 12, 'Ω'], out: ['Arus Elektron', 'Daya Sel Elektrokimia'], rumus: 'E°sel = E°katoda − E°anoda ; w = (e · i · t) / 96500' },
    { id: 'k12-3', title: 'Smt 2 • Bab 3: Kimia Unsur & Senyawa Turunan Alkana', mode: 'titrasi', v1: ['Volume Reagen Uji', 5, 50, 1, 25, 'mL'], v2: ['Volume Sampel Organik', 10, 40, 5, 25, 'mL'], out: ['Indikator pH Gugus', 'Identifikasi Gugus'], rumus: 'Alkohol (-OH), Aldehid (-CHO), Asam Karboksilat (-COOH)' },
    { id: 'k12-4', title: 'Smt 2 • Bab 4: Benzena, Makromolekul & Polimer', mode: 'dna', v1: ['Panjang Rantai Monomer', 2, 10, 1, 6, 'unit'], v2: ['Derajat Polimerisasi', 1, 10, 1, 7, 'n'], out: ['Ikatan Silang Rantai', 'Persentase Polimer'], rumus: 'Polimerisasi Adisi & Kondensasi' }
  ],
  '12-Biologi': [
    { id: 'b12-1', title: 'Smt 1 • Bab 1: Pertumbuhan & Perkembangan Makhluk Hidup', mode: 'piramida', v1: ['Nutrisi & Cahaya', 20, 100, 5, 65, '%'], v2: ['Hormon Auksin', 1, 10, 1, 6, 'ppm'], out: ['Biomassa Jaringan', 'Laju Pertumbuhan'], rumus: 'Faktor Internal (Gen & Fitohormon) + Eksternal' },
    { id: 'b12-2', title: 'Smt 1 • Bab 2: Metabolisme Sel (Enzim, Katabolisme & Anabolisme)', mode: 'partikel', v1: ['Suhu Inkubasi Enzim', 10, 80, 5, 37, '°C'], v2: ['Konsentrasi Substrat', 0.2, 2.0, 0.2, 1.0, '%'], out: ['Aktivitas Katalitik', 'Status Denaturasi'], rumus: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 36/38 ATP' },
    { id: 'b12-3', title: 'Smt 2 • Bab 3: Materi Genetik, Sintesis Protein & Pembelahan Sel', mode: 'dna', v1: ['Jumlah Kodon mRNA', 2, 10, 1, 6, 'kodon'], v2: ['Tahap Translasi', 1, 10, 1, 8, 'tahap'], out: ['Panjang Polipeptida', 'Ekspresi Gen'], rumus: 'DNA → Transkripsi (mRNA) → Translasi (Polipeptida)' },
    { id: 'b12-4', title: 'Smt 2 • Bab 4: Hukum Mendel, Mutasi, Evolusi & Bioteknologi', mode: 'dna', v1: ['Frekuensi Alel (p)', 2, 10, 1, 7, 'unit'], v2: ['Keragaman Genetik', 1, 10, 1, 5, 'indeks'], out: ['Kombinasi Alel', 'Variasi Fenotipe'], rumus: 'Hukum Hardy–Weinberg: p² + 2pq + q² = 1' }
  ],
  '10-Ekonomi': [
    { id: 'e10-1', title: 'Smt 1 • Bab 1: Kelangkaan, Biaya Peluang & Skala Prioritas', mode: 'kurva', yAxis: 'Barang X', xAxis: 'Barang Y', s1: 'Tahap 1: Sumber daya terbatas memaksa pilihan alokasi produksi.', s2: 'Tahap 2: Kurva Kemungkinan Produksi (PPC) pada titik efisien.', s3: 'Tahap 3: Inovasi teknologi menggeser batas kapasitas produksi.' },
    { id: 'e10-2', title: 'Smt 1 • Bab 2: Kegiatan Ekonomi (Produksi, Distribusi, Konsumsi)', mode: 'grafik', s1: 'Fase 1: Produksi mengolah bahan baku menjadi barang bernilai guna.', s2: 'Fase 2: Distribusi menyalurkan komoditas ke seluruh wilayah.', s3: 'Fase 3: Konsumsi masyarakat menggerakkan perputaran ekonomi.' },
    { id: 'e10-3', title: 'Smt 2 • Bab 3: Permintaan, Penawaran & Keseimbangan Pasar', mode: 'kurva', yAxis: 'Harga (P)', xAxis: 'Kuantitas (Q)', s1: 'Tahap 1: Pasokan terbatas, harga keseimbangan cenderung naik.', s2: 'Tahap 2: Titik Equilibrium (E) saat permintaan sama dengan penawaran.', s3: 'Tahap 3: Panen melimpah menggeser kurva S ke kanan, harga turun.' },
    { id: 'e10-4', title: 'Smt 2 • Bab 4: Lembaga Jasa Keuangan, OJK & Literasi Finansial', mode: 'grafik', s1: 'Fase 1: Penghimpunan dana masyarakat melalui perbankan.', s2: 'Fase 2: Penyaluran kredit produktif untuk UMKM dan investasi.', s3: 'Fase 3: Pengawasan OJK menjaga stabilitas sistem keuangan.' }
  ],
  '10-Geografi': [
    { id: 'g10-1', title: 'Smt 1 • Bab 1: Konsep Dasar Geografi, Peta & Penginderaan Jauh', mode: 'peta', s1: 'Tahap 1: Akuisisi data spasial melalui citra satelit.', s2: 'Tahap 2: Pengolahan layer peta menggunakan Sistem Informasi Geografis.', s3: 'Tahap 3: Analisis keruangan untuk pemetaan wilayah dan jalur distribusi.' },
    { id: 'g10-2', title: 'Smt 1 • Bab 2: Dinamika Litosfer & Pergeseran Lempeng Tektonik', mode: 'lempeng', s1: 'Gerak Konvergen: Dua lempeng bertumbukan membentuk zona subduksi.', s2: 'Gerak Transform: Dua lempeng bergesekan mendatar membentuk sesar.', s3: 'Gerak Divergen: Dua lempeng saling menjauh membentuk kerak baru.' },
    { id: 'g10-3', title: 'Smt 2 • Bab 3: Dinamika Atmosfer, Cuaca & Perubahan Iklim', mode: 'grafik', s1: 'Fase 1: Pemanasan permukaan bumi memicu penguapan dan pembentukan awan.', s2: 'Fase 2: Sirkulasi angin muson mengatur pola musim hujan dan kemarau.', s3: 'Fase 3: Mitigasi anomali iklim ekstrem (El Niño dan La Niña).' },
    { id: 'g10-4', title: 'Smt 2 • Bab 4: Dinamika Hidrosfer, Siklus Air & Kelautan', mode: 'peta', s1: 'Tahap 1: Evaporasi air laut dan perairan darat membentuk uap air.', s2: 'Tahap 2: Kondensasi dan presipitasi mengisi daerah aliran sungai.', s3: 'Tahap 3: Aliran sungai kembali ke laut menjaga keseimbangan hidrologi.' }
  ],
  '10-Sejarah': [
    { id: 's10-1', title: 'Smt 1 • Bab 1: Pengantar Ilmu Sejarah & Jalur Rempah Nusantara', mode: 'peta', s1: 'Fase 1: Kapal dagang bertolak dari Maluku membawa cengkih dan pala.', s2: 'Fase 2: Pelabuhan transit Makassar dan Banten menjadi pusat niaga.', s3: 'Fase 3: Jaringan maritim terhubung ke Selat Malaka dan pasar dunia.' },
    { id: 's10-2', title: 'Smt 1 • Bab 2: Asal-Usul Nenek Moyang & Masa Praaksara', mode: 'peta', s1: 'Fase 1: Migrasi awal manusia purba dan Proto-Melayu ke Nusantara.', s2: 'Fase 2: Gelombang Deutero-Melayu membawa kebudayaan logam (Dongson).', s3: 'Fase 3: Berkembangnya tradisi bercocok tanam dan bahari.' },
    { id: 's10-3', title: 'Smt 2 • Bab 3: Kerajaan Hindu–Buddha & Maritim Sriwijaya–Majapahit', mode: 'peta', s1: 'Fase 1: Masuknya pengaruh budaya India melalui jalur perdagangan laut.', s2: 'Fase 2: Kejayaan maritim Sriwijaya menguasai Selat Malaka.', s3: 'Fase 3: Penyatuan wilayah Nusantara pada masa Kerajaan Majapahit.' },
    { id: 's10-4', title: 'Smt 2 • Bab 4: Masuknya Islam & Kesultanan Maritim Nusantara', mode: 'peta', s1: 'Fase 1: Peran pedagang Gujarat, Arab, dan Tiongkok di pesisir Sumatra.', s2: 'Fase 2: Tumbuhnya kesultanan pesisir seperti Samudera Pasai dan Banten.', s3: 'Fase 3: Akulturasi budaya Islam dengan tradisi lokal Nusantara.' }
  ],
  '10-Sosiologi': [
    { id: 'so10-1', title: 'Smt 1 • Bab 1: Fungsi Sosiologi & Gejala Sosial di Masyarakat', mode: 'grafik', s1: 'Tahap 1: Identifikasi fenomena sosial di lingkungan sekitar.', s2: 'Tahap 2: Analisis hubungan antarindividu dan kelompok masyarakat.', s3: 'Tahap 3: Pemecahan masalah sosial berbasis nilai dan norma.' },
    { id: 'so10-2', title: 'Smt 1 • Bab 2: Identitas Individu, Tindakan & Interaksi Sosial', mode: 'kurva', yAxis: 'Komunikasi', xAxis: 'Kontak Sosial', s1: 'Tahap 1: Kontak sosial awal antarindividu dalam kelompok.', s2: 'Tahap 2: Komunikasi timbal balik membentuk kerja sama (asosiatif).', s3: 'Tahap 3: Terbentuknya keteraturan sosial dan solidaritas kelompok.' },
    { id: 'so10-3', title: 'Smt 2 • Bab 3: Nilai, Norma Sosial & Proses Sosialisasi', mode: 'grafik', s1: 'Fase 1: Sosialisasi primer di lingkungan keluarga.', s2: 'Fase 2: Sosialisasi sekunder di sekolah dan kelompok sebaya.', s3: 'Fase 3: Internalisasi nilai membentuk kepribadian taat norma.' },
    { id: 'so10-4', title: 'Smt 2 • Bab 4: Metode Penelitian Sosial Sederhana', mode: 'grafik', s1: 'Langkah 1: Perumusan masalah dan penyusunan instrumen wawancara.', s2: 'Langkah 2: Pengumpulan dan pengolahan data lapangan.', s3: 'Langkah 3: Penarikan kesimpulan dan publikasi laporan sosial.' }
  ],
  '11-Ekonomi': [
    { id: 'e11-1', title: 'Smt 1 • Bab 1: Badan Usaha (BUMN, BUMS, BUMD) & Koperasi', mode: 'grafik', s1: 'Tahap 1: Pengelolaan modal dan sumber daya pada badan usaha.', s2: 'Tahap 2: Peningkatan efisiensi produksi dan pembagian SHU koperasi.', s3: 'Tahap 3: Kontribusi badan usaha terhadap perekonomian nasional.' },
    { id: 'e11-2', title: 'Smt 1 • Bab 2: Pendapatan Nasional, PDB & Kesenjangan Ekonomi', mode: 'kurva', yAxis: 'Pendapatan', xAxis: 'Penduduk', s1: 'Tahap 1: Ketimpangan distribusi pendapatan (Kurva Lorenz menjauh).', s2: 'Tahap 2: Pemerataan akses ekonomi menurunkan rasio Gini.', s3: 'Tahap 3: Peningkatan pendapatan per kapita secara inklusif.' },
    { id: 'e11-3', title: 'Smt 2 • Bab 3: Ketenagakerjaan, Pengangguran & Upah', mode: 'kurva', yAxis: 'Upah (W)', xAxis: 'Tenaga Kerja', s1: 'Tahap 1: Penawaran tenaga kerja melebihi lowongan memicu pengangguran.', s2: 'Tahap 2: Penetapan upah minimum dan pelatihan vokasi.', s3: 'Tahap 3: Penyerapan tenaga kerja terampil menyeimbangkan pasar kerja.' },
    { id: 'e11-4', title: 'Smt 2 • Bab 4: Teori Uang, Inflasi & Kebijakan Moneter', mode: 'kurva', yAxis: 'Suku Bunga', xAxis: 'Jumlah Uang', s1: 'Tahap 1: Uang beredar berlebih memicu kenaikan harga (inflasi).', s2: 'Tahap 2: Bank Sentral menaikkan suku bunga acuan.', s3: 'Tahap 3: Kebijakan moneter kontraktif berhasil meredam inflasi.' }
  ],
  '11-Geografi': [
    { id: 'g11-1', title: 'Smt 1 • Bab 1: Posisi Strategis Indonesia & Poros Maritim Dunia', mode: 'peta', s1: 'Fase 1: Posisi silang Indonesia di antara dua benua dan dua samudra.', s2: 'Fase 2: Pengelolaan Alur Laut Kepulauan Indonesia (ALKI).', s3: 'Fase 3: Penguatan tol laut dan konektivitas pelabuhan nasional.' },
    { id: 'g11-2', title: 'Smt 1 • Bab 2: Keanekaragaman Flora–Fauna & Sebaran SDA', mode: 'peta', s1: 'Zona 1: Flora-fauna Asiatis di bagian barat (garis Wallace).', s2: 'Zona 2: Flora-fauna Peralihan di wilayah tengah Nusantara.', s3: 'Zona 3: Flora-fauna Australis di bagian timur (garis Weber).' },
    { id: 'g11-3', title: 'Smt 2 • Bab 3: Dinamika Kependudukan & Bonus Demografi', mode: 'piramida', s1: 'Piramida Ekspansif: Dominasi penduduk usia muda.', s2: 'Piramida Stasioner: Komposisi usia muda dan produktif seimbang.', s3: 'Bonus Demografi: Proporsi penduduk usia produktif (15–64 th) mencapai puncak.' },
    { id: 'g11-4', title: 'Smt 2 • Bab 4: Mitigasi Bencana Alam & Adaptasi Lingkungan', mode: 'lempeng', s1: 'Pra-Bencana: Pemetaan zona rawan gempa, tsunami, dan edukasi evakuasi.', s2: 'Saat Bencana: Aktivasi sistem peringatan dini dan jalur evakuasi.', s3: 'Pasca-Bencana: Rehabilitasi dan rekonstruksi wilayah berkelanjutan.' }
  ],
  '11-Sejarah': [
    { id: 's11-1', title: 'Smt 1 • Bab 1: Kolonialisme & Perlawanan Bangsa Indonesia', mode: 'peta', s1: 'Fase 1: Monopoli perdagangan rempah oleh VOC di Nusantara.', s2: 'Fase 2: Kebijakan Tanam Paksa dan perlawanan kedaerahan.', s3: 'Fase 3: Dampak Politik Etis melahirkan golongan terpelajar.' },
    { id: 's11-2', title: 'Smt 1 • Bab 2: Pergerakan Kebangsaan & Sumpah Pemuda 1928', mode: 'grafik', s1: 'Tahap 1: Lahirnya Budi Utomo (1908) sebagai tonggak kebangkitan.', s2: 'Tahap 2: Berkembangnya organisasi pergerakan nasional lintas daerah.', s3: 'Tahap 3: Ikrar Sumpah Pemuda 1928 menyatukan identitas kebangsaan.' },
    { id: 's11-3', title: 'Smt 2 • Bab 3: Pendudukan Jepang & Persiapan Kemerdekaan', mode: 'grafik', s1: 'Fase 1: Awal pendudukan Jepang dan mobilisasi sumber daya.', s2: 'Fase 2: Pembentukan BPUPK dan perumusan dasar negara Pancasila.', s3: 'Fase 3: Sidang PPKI menyiapkan perangkat pemerintahan merdeka.' },
    { id: 's11-4', title: 'Smt 2 • Bab 4: Proklamasi Kemerdekaan & Mempertahankan Kedaulatan', mode: 'peta', s1: 'Fase 1: Pembacaan Proklamasi 17 Agustus 1945 di Jakarta.', s2: 'Fase 2: Perjuangan diplomasi dan pertempuran mempertahankan kemerdekaan.', s3: 'Fase 3: Pengakuan kedaulatan Indonesia secara internasional.' }
  ],
  '11-Sosiologi': [
    { id: 'so11-1', title: 'Smt 1 • Bab 1: Kelompok Sosial & Dinamika Masyarakat', mode: 'grafik', s1: 'Tahap 1: Terbentuknya kelompok primer dan sekunder di masyarakat.', s2: 'Tahap 2: Solidaritas mekanik dan organik dalam pembagian kerja.', s3: 'Tahap 3: Penguatan kohesi sosial di tengah keragaman.' },
    { id: 'so11-2', title: 'Smt 1 • Bab 2: Permasalahan Sosial & Kesetaraan Masyarakat', mode: 'grafik', s1: 'Tahap 1: Identifikasi ketimpangan akses ekonomi dan pendidikan.', s2: 'Tahap 2: Analisis dampak eksklusi sosial terhadap kelompok rentan.', s3: 'Tahap 3: Kebijakan pemberdayaan mewujudkan keadilan sosial.' },
    { id: 'so11-3', title: 'Smt 2 • Bab 3: Konflik Sosial, Kekerasan & Resolusi Konflik', mode: 'kurva', yAxis: 'Konflik', xAxis: 'Waktu', s1: 'Tahap 1: Munculnya perbedaan kepentingan memicu ketegangan sosial.', s2: 'Tahap 2: Proses mediasi, arbitrase, dan rekonsiliasi pihak terkait.', s3: 'Tahap 3: Tercapainya kesepakatan damai dan penurunan konflik.' },
    { id: 'so11-4', title: 'Smt 2 • Bab 4: Harmoni Sosial, Integrasi & Multikulturalisme', mode: 'grafik', s1: 'Fase 1: Pengakuan keragaman budaya, suku, dan agama.', s2: 'Fase 2: Dialog lintas budaya memperkuat toleransi.', s3: 'Fase 3: Terwujudnya integrasi dan harmoni sosial nasional.' }
  ],
  '12-Ekonomi': [
    { id: 'e12-1', title: 'Smt 1 • Bab 1: Pertumbuhan & Pembangunan Ekonomi', mode: 'grafik', s1: 'Tahap 1: Akumulasi modal dan peningkatan investasi infrastruktur.', s2: 'Tahap 2: Peningkatan produktivitas tenaga kerja dan kenaikan PDB.', s3: 'Tahap 3: Pembangunan berkelanjutan meningkatkan IPM.' },
    { id: 'e12-2', title: 'Smt 1 • Bab 2: Kebijakan Fiskal, APBN & APBD', mode: 'grafik', s1: 'Anggaran Defisit: Belanja negara ditingkatkan untuk stimulus ekonomi.', s2: 'Anggaran Berimbang: Penerimaan pajak sebanding dengan belanja publik.', s3: 'Pertumbuhan Optimal: Investasi pendidikan meningkatkan PDB.' },
    { id: 'e12-3', title: 'Smt 2 • Bab 3: Perdagangan Internasional & Kurs Valuta Asing', mode: 'kurva', yAxis: 'Kurs (Rp/$)', xAxis: 'Valas', s1: 'Tahap 1: Lonjakan impor meningkatkan permintaan valuta asing.', s2: 'Tahap 2: Keseimbangan neraca perdagangan ekspor dan impor.', s3: 'Tahap 3: Surplus ekspor komoditas unggulan memperkuat nilai tukar rupiah.' },
    { id: 'e12-4', title: 'Smt 2 • Bab 4: Akuntansi Dasar & Laporan Keuangan', mode: 'grafik', s1: 'Langkah 1: Pencatatan transaksi ke Jurnal Umum (Harta = Utang + Modal).', s2: 'Langkah 2: Pengelompokan akun pada Buku Besar dan Neraca Saldo.', s3: 'Langkah 3: Penyusunan Laporan Laba/Rugi dan Neraca akhir periode.' }
  ],
  '12-Geografi': [
    { id: 'g12-1', title: 'Smt 1 • Bab 1: Pengembangan Wilayah & Teori Titik Henti', mode: 'kurva', yAxis: 'Interaksi', xAxis: 'Jarak (km)', s1: 'Jarak Dekat: Arus komuter dan perdagangan desa–kota sangat intensif.', s2: 'Titik Henti: Lokasi strategis penempatan fasilitas publik.', s3: 'Jarak Jauh: Kekuatan interaksi melemah seiring bertambahnya jarak.' },
    { id: 'g12-2', title: 'Smt 1 • Bab 2: Pola Keruangan Desa, Kota & Interaksi Wilayah', mode: 'peta', s1: 'Zona 1: Kawasan pusat kota (CBD) sebagai pusat jasa dan perdagangan.', s2: 'Zona 2: Kawasan industri dan permukiman sub-urban.', s3: 'Zona 3: Kawasan perdesaan penyuplai bahan pangan dan tenaga kerja.' },
    { id: 'g12-3', title: 'Smt 2 • Bab 3: Peta, Penginderaan Jauh & SIG Tata Guna Lahan', mode: 'peta', s1: 'Tahap 1: Akuisisi citra satelit resolusi tinggi wilayah perkotaan.', s2: 'Tahap 2: Overlay peta kemiringan lereng, jalan, dan rawan banjir.', s3: 'Tahap 3: Penentuan zonasi kawasan lindung dan budi daya.' },
    { id: 'g12-4', title: 'Smt 2 • Bab 4: Kerja Sama Negara Maju, Berkembang & Geopolitik', mode: 'grafik', s1: 'Fase 1: Karakteristik negara berkembang berbasis agraris dan ekstraktif.', s2: 'Fase 2: Alih teknologi dan industrialisasi meningkatkan nilai tambah.', s3: 'Fase 3: Kemitraan ekonomi global dan rantai pasok internasional.' }
  ],
  '12-Sejarah': [
    { id: 's12-1', title: 'Smt 1 • Bab 1: Menghadapi Ancaman Disintegrasi Bangsa (1948–1965)', mode: 'peta', s1: 'Fase 1: Penyelesaian konflik ideologi dan pergolakan daerah.', s2: 'Fase 2: Operasi militer dan pendekatan musyawarah menjaga keutuhan NKRI.', s3: 'Fase 3: Konsolidasi persatuan nasional dan nilai-nilai Pancasila.' },
    { id: 's12-2', title: 'Smt 1 • Bab 2: Demokrasi Liberal hingga Demokrasi Terpimpin', mode: 'grafik', s1: 'Periode 1950–1959: Dinamika kabinet parlementer dan KAA 1955.', s2: 'Dekrit Presiden 5 Juli 1959: Kembali ke UUD 1945 dan Demokrasi Terpimpin.', s3: 'Kebijakan Politik Luar Negeri Bebas Aktif dan Gerakan Non-Blok.' },
    { id: 's12-3', title: 'Smt 2 • Bab 3: Kehidupan Politik & Ekonomi Masa Orde Baru', mode: 'grafik', s1: 'Tahap 1: Stabilisasi politik dan program Pembangunan Lima Tahun.', s2: 'Tahap 2: Swasembada pangan dan pertumbuhan infrastruktur nasional.', s3: 'Tahap 3: Krisis moneter 1997–1998 memicu tuntutan pembaruan.' },
    { id: 's12-4', title: 'Smt 2 • Bab 4: Lahirnya Era Reformasi & Dinamika Kontemporer', mode: 'grafik', s1: 'Mei 1998: Gerakan reformasi membuka era demokratisasi.', s2: 'Amandemen UUD 1945, otonomi daerah, dan pemilu langsung.', s3: 'Penguatan tata kelola pemerintahan dan pembangunan era digital.' }
  ],
  '12-Sosiologi': [
    { id: 'so12-1', title: 'Smt 1 • Bab 1: Perubahan Sosial & Dampaknya dalam Masyarakat', mode: 'grafik', s1: 'Faktor Internal: Inovasi baru dan perubahan demografi.', s2: 'Faktor Eksternal: Kontak budaya lain dan perubahan lingkungan.', s3: 'Dampak Perubahan: Modernisasi struktur sosial vs cultural lag.' },
    { id: 'so12-2', title: 'Smt 1 • Bab 2: Globalisasi & Perubahan Komunitas Lokal', mode: 'kurva', yAxis: 'Global', xAxis: 'Lokal', s1: 'Tahap 1: Arus informasi lintas negara masuk ke komunitas lokal.', s2: 'Tahap 2: Munculnya glokalisasi dan budaya hibrida di masyarakat.', s3: 'Tahap 3: Penguatan identitas dan kearifan lokal di pasar global.' },
    { id: 'so12-3', title: 'Smt 2 • Bab 3: Ketimpangan Sosial Dampak Perubahan Global', mode: 'kurva', yAxis: 'Kesenjangan', xAxis: 'Pemerataan', s1: 'Tahap 1: Ketimpangan akses digital dan ekonomi antarwilayah.', s2: 'Tahap 2: Kebijakan afirmatif dan perluasan infrastruktur pendidikan.', s3: 'Tahap 3: Menurunnya kesenjangan sosial dan mobilitas vertikal.' },
    { id: 'so12-4', title: 'Smt 2 • Bab 4: Kearifan Lokal & Pemberdayaan Komunitas', mode: 'grafik', s1: 'Langkah 1: Pemetaan potensi dan kearifan lokal komunitas.', s2: 'Langkah 2: Pelatihan kewirausahaan sosial berbasis sumber daya lokal.', s3: 'Langkah 3: Kemandirian ekonomi komunitas dan evaluasi pemberdayaan.' }
  ]
};

function getCurriculumTemplate(grade, subject, babId) {
  const key = `${grade}-${subject}`;
  const list = CURRICULUM_DB[key] || [];
  const item = list.find(b => b.id === babId) || list[0];
  const isIPA = ['Fisika', 'Kimia', 'Biologi'].includes(subject);

  if (isIPA) {
    return {
      category: 'IPA',
      title: `Kelas ${grade} • ${subject} — ${item.title}`,
      guide: [
        { title: 'Tujuan Praktikum', text: `Memahami konsep dan variabel utama pada materi ${item.title} (Kurikulum Merdeka).` },
        { title: 'Alat & Bahan Virtual', text: `Perangkat simulasi interaktif untuk menguji ${item.v1[0]} dan ${item.v2[0]}.` },
        { title: 'Rumus / Prinsip Sains', text: item.rumus },
        { title: 'Langkah Percobaan', text: `Geser penggeser ${item.v1[0]} dan ${item.v2[0]} pada kanvas lalu amati hasil ${item.out[0]} dan ${item.out[1]}.` }
      ],
      htmlContent: buildIPASimulation({
        mode: item.mode,
        v1Label: item.v1[0], v1Min: item.v1[1], v1Max: item.v1[2], v1Step: item.v1[3], v1Def: item.v1[4], v1Unit: item.v1[5],
        v2Label: item.v2[0], v2Min: item.v2[1], v2Max: item.v2[2], v2Step: item.v2[3], v2Def: item.v2[4], v2Unit: item.v2[5],
        out1Label: item.out[0], out2Label: item.out[1]
      })
    };
  }

  return {
    category: 'IPS',
    title: `Kelas ${grade} • ${subject} — ${item.title}`,
    guide: [
      { title: 'Konsep Utama', text: `Analisis fenomena dan dinamika pada materi ${item.title} sesuai Capaian Pembelajaran Kurikulum Merdeka.` },
      { title: 'Konteks Kronologis / Spasial', text: item.s1 },
      { title: 'Fakta Kunci Kurikulum', text: item.s3 },
      { title: 'Pertanyaan Pemantik Diskusi', text: `Bagaimana penerapan konsep "${item.title}" dalam menyelesaikan studi kasus di lingkungan sekitarmu?` }
    ],
    htmlContent: buildIPSSimulation({
      mode: item.mode, yAxis: item.yAxis, xAxis: item.xAxis,
      s1: item.s1, s2: item.s2, s3: item.s3
    })
  };
}
