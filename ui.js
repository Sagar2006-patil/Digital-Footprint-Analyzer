// ---------- UI wiring ----------
const form = document.getElementById('lookupForm');
const input = document.getElementById('emailInput');
const errorBox = document.getElementById('errorBox');
const result = document.getElementById('result');

function showError(msg){ errorBox.textContent = msg; errorBox.style.display='block'; }
function clearError(){ errorBox.style.display='none'; }

async function doScan(email){
  clearError();
  result.style.display='none';
  try{
    const clustered = runClustering();
    const match = clustered.find(c => c.entry.email.toLowerCase() === email.trim().toLowerCase());
    if(!match){
      showError(`"${email}" isn't in the dataset yet. Try one of the sample chips below the search box, or add it via "add your own entry" below.`);
      errorBox.scrollIntoView({behavior:'smooth', block:'center'});
      return;
    }
    renderResult(match, clustered);
    result.scrollIntoView({behavior:'smooth', block:'start'});
  }catch(err){
    console.error('Scan failed:', err);
    showError('Something went wrong running the scan. Open the browser console for details, or try again.');
  }
}

let riskOnlyMode = false;
let currentPlatforms = null;

function esc(t){
  return String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

let currentEmail = null;
let selectMode = false;
const selected = new Set();

function visibleKeys(){
  if(!currentPlatforms) return [];
  return currentPlatforms
    .filter(p => !riskOnlyMode || compositeRisk(p).category !== 'good')
    .map(p => platformKey(p.name));
}

function updateSelectBar(){
  const bar = document.getElementById('selectBar');
  bar.classList.toggle('open', selectMode);
  document.getElementById('selCount').textContent = selected.size + ' selected';
  document.getElementById('selDelBtn').disabled = selected.size === 0;
  const vis = visibleKeys();
  const allSel = vis.length > 0 && vis.every(k => selected.has(k));
  document.getElementById('selAllBtn').textContent = allSel ? 'Clear selection' : 'Select all';
}

function renderRiskReport(platforms){
  currentPlatforms = platforms;
  const scored = platforms.map(p => ({p, risk: compositeRisk(p)}));
  const groups = {
    high: scored.filter(x => x.risk.category === 'high'),
    moderate: scored.filter(x => x.risk.category === 'moderate'),
    good: scored.filter(x => x.risk.category === 'good')
  };

  const groupMeta = {
    high: {title:'HIGH RISK', label:'high'},
    moderate: {title:'NEEDS ATTENTION', label:'moderate'},
    good: {title:'GOOD STANDING', label:'good'}
  };

  const order = riskOnlyMode ? ['high','moderate'] : ['high','moderate','good'];
  let html = '';

  if(platforms.length === 0){
    html = `<div class="rg-empty" style="padding-left:0;">No platform data left for this email. All logins have been deleted.</div>`;
  } else {
    order.forEach(key => {
      const items = groups[key];
      const meta = groupMeta[key];
      html += `<div class="report-group">
        <div class="rg-head">
          <span class="rg-dot ${meta.label}"></span>
          <span class="rg-title ${meta.label}">${meta.title}</span>
          <span class="rg-count">(${items.length})</span>
        </div>`;
      if(items.length === 0){
        html += `<div class="rg-empty">${riskOnlyMode ? 'Nothing here — good.' : 'None in this category.'}</div>`;
      } else {
        items.forEach(({p, risk}) => {
          const k = platformKey(p.name);
          const isSel = selected.has(k);
          html += `<div class="rp-card ${meta.label}${selectMode ? ' selectable' : ''}${isSel ? ' selected' : ''}" data-key="${esc(k)}">
            <div class="rp-name">
              <span>${selectMode ? '<span class="chk"></span>' : ''}<span class="rp-name-text">${esc(p.name)}</span><span class="rp-cat">${esc(p.category)}</span></span>
              <span class="rp-score">score ${risk.score.toFixed(1)}</span>
            </div>
            <ul class="rp-reasons">${risk.reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
          </div>`;
        });
      }
      html += `</div>`;
    });

    if(riskOnlyMode && groups.high.length===0 && groups.moderate.length===0){
      html = `<div class="rg-empty" style="padding-left:0;">No platforms currently at risk for this account. Everything is in good standing.</div>` + html;
    }
  }

  document.getElementById('reportGroups').innerHTML = html;
  updateSelectBar();
}

document.getElementById('riskOnlyBtn')?.addEventListener('click', () => {
  riskOnlyMode = !riskOnlyMode;
  const btn = document.getElementById('riskOnlyBtn');
  btn.classList.toggle('active', riskOnlyMode);
  btn.textContent = riskOnlyMode ? '✕ Showing at-risk only' : '⚠ Show where my data is at risk';
  if(currentPlatforms) renderRiskReport(currentPlatforms);
});
