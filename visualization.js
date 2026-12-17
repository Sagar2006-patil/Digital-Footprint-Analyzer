// ---------- PCA (2 components via power iteration) for cluster visualization ----------
function meanVec(vectors){
  const dims = vectors[0].length;
  const m = new Array(dims).fill(0);
  vectors.forEach(v => v.forEach((x,i)=> m[i]+=x));
  return m.map(x => x/vectors.length);
}
function covMatrix(centered){
  const dims = centered[0].length;
  const cov = Array.from({length:dims}, ()=> new Array(dims).fill(0));
  centered.forEach(v => {
    for(let i=0;i<dims;i++) for(let j=0;j<dims;j++) cov[i][j] += v[i]*v[j];
  });
  for(let i=0;i<dims;i++) for(let j=0;j<dims;j++) cov[i][j] /= (centered.length - 1 || 1);
  return cov;
}
function matVec(m,v){ return m.map(row => row.reduce((s,x,i)=> s + x*v[i], 0)); }
function vecNorm(v){ return Math.sqrt(v.reduce((s,x)=> s + x*x, 0)) || 1; }
function powerIteration(matrix, dims, iters=200){
  let v = new Array(dims).fill(0).map((_,i)=> Math.sin(i+1.3) + 1.1); // deterministic, non-degenerate start
  for(let k=0;k<iters;k++){
    const mv = matVec(matrix, v);
    const n = vecNorm(mv);
    v = mv.map(x => x/n);
  }
  const mv = matVec(matrix, v);
  const eigenvalue = v.reduce((s,x,i)=> s + x*mv[i], 0);
  return {vector:v, eigenvalue};
}
function deflate(matrix, vec, eigenvalue, dims){
  const out = Array.from({length:dims}, ()=> new Array(dims).fill(0));
  for(let i=0;i<dims;i++) for(let j=0;j<dims;j++) out[i][j] = matrix[i][j] - eigenvalue*vec[i]*vec[j];
  return out;
}
function pca2D(vectors){
  const dims = vectors[0].length;
  const m = meanVec(vectors);
  const centered = vectors.map(v => v.map((x,i)=> x - m[i]));
  const cov = covMatrix(centered);
  const pc1 = powerIteration(cov, dims);
  const cov2 = deflate(cov, pc1.vector, pc1.eigenvalue, dims);
  const pc2 = powerIteration(cov2, dims);
  const coords = centered.map(v => [
    v.reduce((s,x,i)=> s + x*pc1.vector[i], 0),
    v.reduce((s,x,i)=> s + x*pc2.vector[i], 0)
  ]);
  return coords;
}

const TIER_COLOR = {low:'#7BC99A', medium:'#E3A24B', high:'#D9705C'};
const TIER_LABEL_SHORT = {low:'Low exposure', medium:'Medium exposure', high:'High exposure'};

function renderClusterViz(allClustered, currentEmail){
  const el = document.getElementById('clusterViz');
  if(!el) return;

  const feats = allClustered.map(c => [c.features.breached, c.features.no2fa, c.features.sensitive, c.features.total]);
  if(feats.length < 3){ el.innerHTML = '<div class="cv-note">Not enough entries in the dataset to plot clusters.</div>'; return; }

  let coords;
  try{
    coords = pca2D(feats);
  }catch(e){
    el.innerHTML = '<div class="cv-note">Could not compute a 2D projection for this dataset.</div>';
    return;
  }

  const W = 640, H = 340, pad = 28;
  const xs = coords.map(c=>c[0]), ys = coords.map(c=>c[1]);
  const xMin=Math.min(...xs), xMax=Math.max(...xs), yMin=Math.min(...ys), yMax=Math.max(...ys);
  const xRange = (xMax-xMin)||1, yRange=(yMax-yMin)||1;
  const sx = x => pad + ((x-xMin)/xRange) * (W-2*pad);
  const sy = y => (H-pad) - ((y-yMin)/yRange) * (H-2*pad);

  let dots = '';
  allClustered.forEach((c,i) => {
    const [px,py] = coords[i];
    const cx = sx(px), cy = sy(py);
    const color = TIER_COLOR[c.tier] || '#999';
    const isCurrent = c.entry.email.toLowerCase() === currentEmail.toLowerCase();
    const safeEmail = c.entry.email.replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
    if(isCurrent){
      dots += `<circle class="cv-pulse" cx="${cx}" cy="${cy}" r="9" fill="none" stroke="${color}" stroke-width="2"></circle>`;
      dots += `<circle cx="${cx}" cy="${cy}" r="8" fill="${color}" stroke="#EDE8DC" stroke-width="2"><title>${safeEmail} (this scan)</title></circle>`;
    } else {
      dots += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${color}" opacity="0.65"><title>${safeEmail}</title></circle>`;
    }
  });

  const gridLines = `
    <line x1="${pad}" y1="${H-pad}" x2="${W-pad}" y2="${H-pad}" stroke="#2C3742" stroke-width="1"></line>
    <line x1="${pad}" y1="${pad}" x2="${pad}" y2="${H-pad}" stroke="#2C3742" stroke-width="1"></line>`;

  const svg = `
    <svg class="cv-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      ${gridLines}
      ${dots}
      <text x="${W-pad}" y="${H-10}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#6C7482">PC1 (dominant risk axis) →</text>
      <text x="${pad}" y="16" font-family="IBM Plex Mono, monospace" font-size="10" fill="#6C7482">↑ PC2</text>
    </svg>`;

  const legend = `
    <div class="cv-legend">
      <div class="cv-legend-item"><span class="cv-dot" style="background:${TIER_COLOR.low}"></span>Low exposure cluster</div>
      <div class="cv-legend-item"><span class="cv-dot" style="background:${TIER_COLOR.medium}"></span>Medium exposure cluster</div>
      <div class="cv-legend-item"><span class="cv-dot" style="background:${TIER_COLOR.high}"></span>High exposure cluster</div>
      <div class="cv-legend-item"><span class="cv-dot" style="background:#EDE8DC;border:2px solid #5FC4B8;width:7px;height:7px;"></span>This scan (pulsing)</div>
    </div>
    <div class="cv-note">Each dot is one email in the dataset, projected from its 4 risk features (breach count, missing 2FA, sensitive accounts, total platforms) down to 2 dimensions via PCA — this is the same feature space the k-means model clusters on, just made visible. Dots that sit close together were grouped together by the model.</div>`;

  el.innerHTML = svg + legend;
}
