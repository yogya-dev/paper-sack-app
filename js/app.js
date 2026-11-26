const isOnline = window.location.protocol === 'http:' || window.location.protocol === 'https:';

const gChart = [
  {min:100,max:110,g1:12,g2:33,g3:39,g4:49},
  {min:111,max:115,g1:13,g2:34,g3:41,g4:51},
  {min:116,max:120,g1:14,g2:35,g3:42,g4:52},
  {min:121,max:125,g1:15,g2:36,g3:43,g4:53},
  {min:126,max:130,g1:16,g2:37,g3:44,g4:54},
  {min:131,max:140,g1:17,g2:38,g3:45,g4:55},
];

function num(id){ const v = parseFloat(document.getElementById(id).value); return isNaN(v) ? 0 : v; }
function setVal(id,v){ document.getElementById(id).value = v; }
function fmt(v,d=2){ if(v===null||v===undefined||isNaN(v)) return '–'; return v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d}); }

function lookupG(B){
  for(const row of gChart){ if(B>=row.min && B<=row.max) return row; }
  return null;
}

function applyPreset(kg){
  if(kg===40){ setVal('C',470); setVal('P',575); setVal('B',110); setVal('ply',2); }
  else if(kg===50){ setVal('C',495); setVal('P',600); setVal('B',127); setVal('ply',2); }
  setVal('clPartDimiliki', '');
  setVal('silinderTersedia', '');
  setVal('wTarget', kg);
  autoM(); calcAll();
}

const cementPresets = {
  OPC:   {pctBlend:0,  pctOPC:100, bdOPC:1.44, bdBlend:0,    sfKemasan:4},
  PPC:   {pctBlend:25, pctOPC:75,  bdOPC:1.44, bdBlend:1.05, sfKemasan:6},
  PCC:   {pctBlend:20, pctOPC:80,  bdOPC:1.44, bdBlend:1.00, sfKemasan:7},
  PUTIH: {pctBlend:0,  pctOPC:100, bdOPC:1.15, bdBlend:0,    sfKemasan:6},
};
function applyCementPreset(type){
  const p = cementPresets[type];
  if(!p) return;
  setVal('pctBlend', p.pctBlend);
  setVal('pctOPC', p.pctOPC);
  setVal('bdOPC', p.bdOPC);
  setVal('bdBlend', p.bdBlend);
  calcAll();
}
function autoM(){ setVal('M', (2*num('C')+20).toFixed(0)); calcAll(); }

const patternSvgCache = {}; // key: file path, value: pristine SVG text (string)

async function ensurePatternSvgLoaded(containerId, filePath) {
  if (!isOnline) return false;
  const container = document.getElementById(containerId);
  if (!container) return false;

  if (patternSvgCache[filePath]) {
    container.dataset.pristineSvg = patternSvgCache[filePath];
    container.dataset.svgReady = 'true';
    return true;
  }

  try {
    const response = await fetch(filePath);
    if (!response.ok) throw new Error('fetch failed');
    const svgText = await response.text();
    patternSvgCache[filePath] = svgText;
    container.dataset.pristineSvg = svgText;
    container.dataset.svgReady = 'true';
    return true;
  } catch (err) {
    container.dataset.svgReady = 'false';
    return false;
  }
}

function updatePatternSVGValues(containerId, values) {
  const container = document.getElementById(containerId);
  if (!container || container.dataset.svgReady !== 'true') return false;
  container.innerHTML = container.dataset.pristineSvg;
  const texts = container.querySelectorAll('text');
  texts.forEach(t => {
    const label = t.textContent.trim();
    if (values[label] !== undefined) {
      t.textContent = fmt(values[label], 1) + 'mm';
    }
  });
  return true;
}

function updatePatternSVGValuesKlise(containerId, values) {
  const container = document.getElementById(containerId);
  if (!container || !container.dataset.pristineSvg) return false;
  container.innerHTML = container.dataset.pristineSvg;
  const texts = container.querySelectorAll('text');
  texts.forEach(t => {
    const label = t.textContent.trim();
    if (values[label] !== undefined) {
      t.textContent = String(Math.round(values[label]));
    }
  });
  return true;
}

document.querySelectorAll('.tabbtn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tabbtn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.tabpanel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

function calcAll(){
  const C=num('C'), P=num('P'), B=num('B'), plyCount=parseInt(document.getElementById('ply').value);
  const M=num('M');
  const s=20;
  const U_overlap = plyCount===2 ? 2*s : 3*s;
  const H = plyCount===2 ? (P+B+s) : (P+B+2*s);

  const H_formula = H; // simpan versi hasil rumus murni
  const clPartVal = document.getElementById('clPartDimiliki').value;
  const H_effective = (clPartVal !== '' && !isNaN(parseFloat(clPartVal)))
    ? parseFloat(clPartVal)
    : H_formula;
  const deltaH = H_effective - H_formula;
  const U_overlap_final = U_overlap + deltaH;

  const noteEl = document.getElementById('cl-compensation-note');
  if (deltaH !== 0) {
    noteEl.style.display = 'block';
    noteEl.textContent = 'Kompensasi aktif: CL (Part Yang Digunakan) (' + fmt(H_effective,0) +
      'mm) berbeda ' + (deltaH>0?'+':'') + fmt(deltaH,0) + 'mm dari hasil rumus (' +
      fmt(H_formula,0) + 'mm). Overlap (Ü) otomatis disesuaikan jadi ' +
      fmt(U_overlap_final,0) + 'mm (standar: ' + fmt(U_overlap,0) + 'mm) supaya C dan B ' +
      'tetap terjaga sesuai standar.';
  } else {
    noteEl.style.display = 'none';
  }

  const A = H_effective+s;
  const Lp = (B + U_overlap_final)/2;
  const F = 2*B + U_overlap_final;
  const volumeLiter = (C*C) * (0.2668*P + 0.4047*B - 0.1399*C) * 0.000001;

  document.getElementById('out-U').textContent = fmt(U_overlap_final,0)+' mm';
  document.getElementById('out-H').textContent = fmt(H_formula,0)+' mm';
  document.getElementById('out-clPart').textContent = fmt(parseFloat(clPartVal),0)+' mm';
  document.getElementById('out-A').textContent = fmt(A,0)+' mm';
  document.getElementById('out-L').textContent = fmt(Lp,2)+' mm';
  document.getElementById('out-F').textContent = fmt(F,2)+' mm';
  document.getElementById('out-vol').textContent = fmt(volumeLiter,2)+' liter';

  // Kalkulator densitas bulk campuran
  const pctOPC=num('pctOPC'), pctBlend=num('pctBlend'), bdOPC=num('bdOPC'), bdBlend=num('bdBlend');
  const wTarget=num('wTarget');
  const fOPC = bdOPC>0 ? (pctOPC/100)/bdOPC : 0;
  const fBlend = bdBlend>0 ? (pctBlend/100)/bdBlend : 0;
  const Ssum = fOPC+fBlend;
  const bdCampuran = Ssum>0 ? 1/Ssum : 0;
  const bdCampuranKgM3 = bdCampuran*1000;

  document.getElementById('out-bdCampuran').textContent = fmt(bdCampuran,3)+' g/cm³';
  document.getElementById('out-bdCampuranKgM3').textContent = fmt(bdCampuranKgM3,1)+' kg/m³';

  const toleransiDesain = num('toleransiDesain');
  const densitasDesain = bdCampuran * (1 + toleransiDesain/100);
  document.getElementById('out-densitasDesain').textContent = fmt(densitasDesain, 3) + ' kg/liter';
  const volumeDesainLiter = densitasDesain > 0
    ? (wTarget * (1 + toleransiDesain/100)) / densitasDesain
    : 0;
  const beratTertampung = volumeLiter * densitasDesain;

  document.getElementById('out-volumeFisikCompare').textContent = fmt(volumeLiter, 2) + ' liter';
  document.getElementById('out-beratTertampung').textContent = fmt(beratTertampung, 2) + ' kg';

  const selisihPct = wTarget > 0 ? ((beratTertampung - wTarget) / wTarget) * 100 : 0;
  const selisihEl = document.getElementById('out-selisihDesain');
  selisihEl.textContent = (selisihPct>=0?'+':'') + fmt(selisihPct, 1) + '%';
  selisihEl.style.color = selisihPct >= 0 ? 'var(--ok)' : 'var(--warn)';

  const selisihNote = document.getElementById('selisih-desain-note');
  if (selisihPct >= 0) {
    selisihNote.textContent = '✓ Berat tertampung LEBIH dari target -- sack cukup/lebih dari cukup menampung target berat.';
  } else {
    selisihNote.textContent = '⚠ Berat tertampung KURANG dari target -- sack berisiko tidak muat menampung target berat penuh.';
  }

  const crossNote = document.getElementById('cross-check-note');
  if(volumeLiter>0 && volumeDesainLiter>0){
    const diffPct = ((volumeLiter-volumeDesainLiter)/volumeDesainLiter)*100;
    crossNote.textContent = 'Cross-check: volume dari dimensi sack (Tab 1 atas) = '+fmt(volumeLiter,2)+' liter, vs volume desain target = '+fmt(volumeDesainLiter,2)+' liter. Selisih '+fmt(diffPct,1)+'%. Selisih besar bisa jadi indikasi dimensi sack kurang/lebih besar dari kebutuhan -- untuk validasi, cek juga "Volume dari dimensi sack" di atas terhadap hasil aplikasi Go2Sack (Mondi) dengan C/P/B yang sama, karena keduanya pakai rumus volume yang identik.';
  }

  const gRow = lookupG(B);
  const rangeWarn = document.getElementById('range-warn');
  if(!gRow){
    rangeWarn.style.display='block';
    rangeWarn.textContent = '⚠ Bottom width (B) = '+B+'mm di luar rentang chart g (100–140mm). Tabel perforator dan rubber klise tidak dapat dihitung sampai B disesuaikan atau chart diperluas.';
  } else {
    rangeWarn.style.display='none';
  }

  const perPly = [];
  const bdBody = document.querySelector('#tbl-bd tbody'); bdBody.innerHTML='';
  const knifeBody = document.querySelector('#tbl-knife tbody'); knifeBody.innerHTML='';
  const patternContainer = document.getElementById('pattern-container');
  patternContainer.querySelectorAll('.plyblock').forEach(el=>el.remove());

  for(let i=1;i<=plyCount;i++){
    let gi = null;
    if(gRow){ gi = gRow['g'+i] !== undefined ? gRow['g'+i] : gRow.g4; }
    let b1=null,d1=null,e1=null,r1=null,t1=null,u1=null,v1=null,k=null,l=null;
    if(gi!==null){
      b1 = (C+B)/2 + gi;
      d1 = (C-B)/2 - gi;
      const f1 = B/2 + gi;
      e1 = plyCount===2 ? 2*(F/2+10-s/2-f1) : 2*(F/2+10-s-f1);
      const Ufold = b1 + 50 - C/2;
      k = C/2 + Ufold;
      l = M - k;
      r1 = k - b1 + 50;
      t1 = b1 - d1;
      u1 = 2*d1;
      v1 = l - b1 + 50;
    }
    perPly.push({i,gi,b1,d1,e1,r1,t1,u1,v1});

    const trBd = document.createElement('tr');
    trBd.innerHTML = `<td>Ply ${i}</td><td>${fmt(gi,0)}</td><td>${fmt(b1,0)}</td><td>${fmt(d1,0)}</td>`;
    bdBody.appendChild(trBd);

    const trKnife = document.createElement('tr');
    trKnife.innerHTML = `<td>Ply ${i}</td><td>${fmt(r1,0)}</td><td>${fmt(e1,0)}</td><td>${fmt(t1,0)}</td><td>${fmt(u1,0)}</td><td>${fmt(v1,0)}</td>`;
    knifeBody.appendChild(trKnife);

    if(r1!==null){
      const svgContainerId = 'pattern-svg-ply' + i;
      const svgFilePath = 'assets/images/pisau_' + plyCount + 'ply_ply' + i + '.svg';
      let usedSVG = false;

      const svgContainer = document.getElementById(svgContainerId);
      if (svgContainer) {
        svgContainer.style.display = '';
        if (svgContainer.dataset.loadedPath !== svgFilePath) {
          svgContainer.dataset.svgReady = 'false';
          ensurePatternSvgLoaded(svgContainerId, svgFilePath).then(ok => {
            if (ok) {
              svgContainer.dataset.loadedPath = svgFilePath;
              calcAll();
            }
          });
        } else if (svgContainer.dataset.svgReady === 'true') {
          usedSVG = updatePatternSVGValues(svgContainerId, {r1, t1, u1, v1, e1});
        }
      }

      if (!usedSVG) {
        const total = r1+t1+u1+t1+v1;
        const block = document.createElement('div');
        block.className='plyblock';
        block.innerHTML = `<div class="plylabel">Ply ${i}</div>
          <div class="pattern-bar">
            <div class="pattern-seg" style="flex:${r1} 1 0;"><span class="segname">r1</span><span class="segval">${fmt(r1,1)}mm</span></div>
            <div class="pattern-seg" style="flex:${t1} 1 0;"><span class="segname">t1</span><span class="segval">${fmt(t1,1)}mm</span></div>
            <div class="pattern-seg" style="flex:${u1} 1 0;"><span class="segname">u1</span><span class="segval">${fmt(u1,1)}mm</span></div>
            <div class="pattern-seg" style="flex:${t1} 1 0;"><span class="segname">t1</span><span class="segval">${fmt(t1,1)}mm</span></div>
            <div class="pattern-seg" style="flex:${v1} 1 0;"><span class="segname">v1</span><span class="segval">${fmt(v1,1)}mm</span></div>
          </div>
          <div class="pattern-e1row"><div class="pattern-e1">e1=${fmt(e1,1)}</div><div class="pattern-e1">e1=${fmt(e1,1)}</div><div class="pattern-e1">e1=${fmt(e1,1)}</div><div class="pattern-e1">e1=${fmt(e1,1)}</div></div>`;
        patternContainer.appendChild(block);
      }
    }
  }

  for (let j = plyCount + 1; j <= 4; j++) {
    const unusedContainer = document.getElementById('pattern-svg-ply' + j);
    if (unusedContainer) unusedContainer.style.display = 'none';
  }

  // rubber klise
  const tepiLuar=num('tepiLuar'), tepiDalam=num('tepiDalam'), tepiSamping=num('tepiSamping'), tepiIsi=num('tepiIsi'), reduksi=num('reduksi');
  const kliseBody = document.querySelector('#tbl-klise tbody'); kliseBody.innerHTML='';

  if(gRow && perPly[0] && perPly[0].u1!==null){
    const u1Ply1 = perPly[0].u1;
    const g1 = gRow.g1, g2 = gRow.g2;
    const x = (C - u1Ply1)/2;
    const Lb = (F/2 - x - tepiSamping - tepiIsi) * reduksi;
    const Pl = (u1Ply1 - 2*tepiSamping) * reduksi;
    const Pd = Pl - (Lb*2);
    const T = (F - B)/2 - tepiLuar - tepiDalam;
    const Lt = U_overlap_final - (2*tepiSamping);
    const Td = T - Lt;
    const L1 = Lb - ((g2-g1)*reduksi);
    const L2 = Lb - L1;
    const T1 = (F - B)/2 - s - (2*tepiLuar);
    const T2 = T - T1;
    let L3=null, T3=null;
    if(plyCount>=3){ L3 = Lb - L1 - L2; T3 = T - T1 - T2; }

    const rows = [['Pl',Pl],['T',T],['Lb',Lb],['Lt',Lt],['L1',L1],['L2',L2]];
    if(plyCount>=3) rows.push(['L3',L3]);
    rows.push(['T1',T1],['T2',T2]);
    if(plyCount>=3) rows.push(['T3',T3]);
    rows.forEach(([name,val])=>{
      const tr=document.createElement('tr');
      tr.innerHTML = `<td>${name}</td><td>${fmt(val,2)} mm</td>`;
      kliseBody.appendChild(tr);
    });

    const X = (B-70)*0.5;
    const Y = 35 + (B-70)*0.5;
    document.getElementById('out-X').textContent = fmt(X,1)+' mm';
    document.getElementById('out-Y').textContent = fmt(Y,1)+' mm';

    const kliseEmbeddedSvg = plyCount === 2 ? KLISE_SVG_2PLY_EMBEDDED : KLISE_SVG_3_4PLY_EMBEDDED;
    const kliseContainerEl = document.getElementById('pattern-svg-klise')
      || document.getElementById('klise-pattern-container');

    if (kliseContainerEl.dataset.embeddedPlyCount !== String(plyCount)) {
      kliseContainerEl.innerHTML = kliseEmbeddedSvg;
      kliseContainerEl.dataset.pristineSvg = kliseEmbeddedSvg;
      kliseContainerEl.dataset.embeddedPlyCount = String(plyCount);
      kliseContainerEl.dataset.svgReady = 'true';
    } else {
      kliseContainerEl.innerHTML = kliseContainerEl.dataset.pristineSvg;
    }
    const kliseValues = { Pl, Pd, T, Lb, Lt, Td, L1, L2, T1, T2, X, Y };
    if (plyCount >= 3) {
      kliseValues.L3 = L3;
      kliseValues.T3 = T3;
    }
    updatePatternSVGValuesKlise(kliseContainerEl.id, kliseValues);
  }

  // cutting length — Flexa silinder chop
  const tebalChop = 3.16;
  const silinderTersediaInput = document.getElementById('silinderTersedia').value;
  let lapisanTambahan;
  if (silinderTersediaInput !== '' && !isNaN(parseFloat(silinderTersediaInput))) {
    const silinderTersedia = parseFloat(silinderTersediaInput);
    lapisanTambahan = ((H_effective - silinderTersedia) / 3.14) / 2;
    document.getElementById('cl-lapisan').textContent = fmt(lapisanTambahan, 2) + ' mm';
  } else {
    document.getElementById('cl-lapisan').textContent = '~';
  }
  const diaSilinder = (H_effective/3.14) - tebalChop;
  const diaTotal = diaSilinder + tebalChop;
  const kelilingTotal = diaTotal*3.14;
  const gigiAuto = Math.round(H_effective / 10);
  const gearDaAuto = 3.175 * (gigiAuto + 2);
  const bantalan = 0.1572*H_effective - 74.94;
  document.getElementById('cl-h').textContent = fmt(H_effective,0)+' mm';
  document.getElementById('cl-diaSilinder').textContent = fmt(diaSilinder,2)+' mm';
  document.getElementById('cl-diaTotal').textContent = fmt(diaTotal,2)+' mm';
  document.getElementById('cl-kelilingTotal').textContent = fmt(kelilingTotal,1)+' mm';
  document.getElementById('cl-gear-cl').textContent = fmt(H_effective, 0) + ' mm';
  document.getElementById('cl-gigi-auto').textContent = fmt(gigiAuto,0);
  document.getElementById('cl-gear').textContent = fmt(gearDaAuto,2)+' mm';
  document.getElementById('cl-bantalan').textContent = fmt(bantalan,2)+' mm';
}

// ===== Export PDF (via dialog print browser, tanpa library) =====
const EXPORT_TAB_MAP = [
  ['export-tab-dim',   'tab-dim'],
  ['export-tab-perf',  'tab-perf'],
  ['export-tab-klise', 'tab-klise'],
  ['export-tab-cl',    'tab-cl']
];

function clearExportClasses(){
  document.querySelectorAll('.tabpanel.export-selected, .tabpanel.export-last').forEach(el=>{
    el.classList.remove('export-selected', 'export-last');
  });
}

function exportToPDF(){
  const selectedIds = EXPORT_TAB_MAP
    .filter(([checkboxId]) => document.getElementById(checkboxId).checked)
    .map(([, panelId]) => panelId);

  if (selectedIds.length === 0) {
    alert('Pilih minimal satu tab untuk di-export.');
    return;
  }

  clearExportClasses();
  selectedIds.forEach((panelId, idx) => {
    const panel = document.getElementById(panelId);
    panel.classList.add('export-selected');
    if (idx === selectedIds.length - 1) panel.classList.add('export-last');
  });

  window.print();
}

window.onafterprint = clearExportClasses;

document.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',calcAll));
applyPreset(40);
applyCementPreset('OPC');
