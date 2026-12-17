// ---------- Delete UI ----------
const modalBg = document.getElementById('modalBg');
const modalBox = document.getElementById('modalBox');
function openModal(html){ modalBox.innerHTML = html; modalBg.classList.add('open'); }
function closeModal(){ modalBg.classList.remove('open'); modalBox.innerHTML = ''; }
modalBg.addEventListener('mousedown', e => { if(e.target === modalBg) closeModal(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && modalBg.classList.contains('open')) closeModal(); });

let toastTimer = null;
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

function exitSelectMode(){
  selectMode = false; selected.clear();
  if(currentPlatforms) renderRiskReport(currentPlatforms);
  else updateSelectBar();
}

function openDeleteChooser(){
  if(!currentEmail) return;
  const n = currentPlatforms ? currentPlatforms.length : 0;
  openModal(`
    <h3>Delete data</h3>
    <p>Choose how to remove data for <b>${esc(currentEmail)}</b>.</p>
    <button type="button" class="modal-opt" id="optManual" ${n===0?'disabled style="opacity:.45;cursor:not-allowed"':''}>
      <span class="t">Select manually</span>
      <span class="d">Pick individual platform logins to remove. Everything else stays.</span>
    </button>
    <button type="button" class="modal-opt danger" id="optAll">
      <span class="t">Delete everything for this email</span>
      <span class="d">Removes the email and all ${n} platform login${n===1?'':'s'} tied to it from the dataset.</span>
    </button>
    <div class="modal-actions"><button type="button" class="sbtn" id="mCancel">Cancel</button></div>
  `);
  document.getElementById('mCancel').onclick = closeModal;
  if(n > 0){
    document.getElementById('optManual').onclick = () => {
      closeModal();
      selectMode = true; selected.clear();
      renderRiskReport(currentPlatforms);
      document.getElementById('selectBar').scrollIntoView({behavior:'smooth', block:'center'});
    };
  }
  document.getElementById('optAll').onclick = openDeleteAllConfirm;
}

function openDeleteAllConfirm(){
  const email = currentEmail;
  const n = currentPlatforms ? currentPlatforms.length : 0;
  openModal(`
    <h3>Delete all data for this email?</h3>
    <p>This permanently removes <b>${esc(email)}</b> and all <b>${n}</b> platform login${n===1?'':'s'} from the dataset. Type <b>DELETE</b> to confirm.</p>
    <input type="text" id="confirmInput" placeholder="DELETE" autocomplete="off" spellcheck="false">
    <div class="modal-actions">
      <button type="button" class="sbtn" id="mCancel">Cancel</button>
      <button type="button" class="sbtn danger" id="mConfirm" disabled>Delete everything</button>
    </div>
  `);
  const inp = document.getElementById('confirmInput');
  const btn = document.getElementById('mConfirm');
  inp.focus();
  inp.addEventListener('input', () => { btn.disabled = inp.value.trim() !== 'DELETE'; });
  inp.addEventListener('keydown', e => { if(e.key === 'Enter' && !btn.disabled) btn.click(); });
  document.getElementById('mCancel').onclick = closeModal;
  btn.onclick = async () => {
    btn.disabled = true;
    await deleteEmailData(email);
    closeModal();
    selectMode = false; selected.clear();
    currentEmail = null; currentPlatforms = null; currentReport = null;
    result.style.display = 'none';
    input.value = '';
    renderChips();
    window.scrollTo({top:0, behavior:'smooth'});
    toast(`Deleted all data for ${email}`);
  };
}

function openDeleteSelectedConfirm(){
  const email = currentEmail;
  const keys = [...selected];
  const nameOf = k => (currentPlatforms.find(p => platformKey(p.name) === k) || {name:k}).name;
  openModal(`
    <h3>Delete ${keys.length} platform login${keys.length===1?'':'s'}?</h3>
    <p>These will be removed from <b>${esc(email)}</b>:</p>
    <ol class="modal-list">${keys.map(k => `<li>${esc(nameOf(k))}</li>`).join('')}</ol>
    <div class="modal-actions">
      <button type="button" class="sbtn" id="mCancel">Cancel</button>
      <button type="button" class="sbtn danger" id="mConfirm">Delete</button>
    </div>
  `);
  document.getElementById('mCancel').onclick = closeModal;
  document.getElementById('mConfirm').onclick = async () => {
    await deletePlatforms(email, keys);
    closeModal();
    selectMode = false; selected.clear();
    await rescanCurrent(email);
    toast(`Deleted ${keys.length} platform login${keys.length===1?'':'s'}`);
  };
}

async function rescanCurrent(email){
  const clustered = runClustering();
  const match = clustered.find(c => c.entry.email.toLowerCase() === email.toLowerCase());
  if(!match){ result.style.display = 'none'; return; }
  renderResult(match, clustered);
}

document.getElementById('deleteBtn').addEventListener('click', openDeleteChooser);
document.getElementById('selCancelBtn').addEventListener('click', exitSelectMode);
document.getElementById('selDelBtn').addEventListener('click', () => { if(selected.size) openDeleteSelectedConfirm(); });
document.getElementById('selAllBtn').addEventListener('click', () => {
  const vis = visibleKeys();
  const allSel = vis.length > 0 && vis.every(k => selected.has(k));
  if(allSel) vis.forEach(k => selected.delete(k)); else vis.forEach(k => selected.add(k));
  renderRiskReport(currentPlatforms);
});
document.getElementById('reportGroups').addEventListener('click', e => {
  if(!selectMode) return;
  const card = e.target.closest('.rp-card');
  if(!card) return;
  const k = card.getAttribute('data-key');
  if(selected.has(k)) selected.delete(k); else selected.add(k);
  renderRiskReport(currentPlatforms);
});
document.getElementById('restoreBtn').addEventListener('click', async () => {
  await restoreDeleted();
  renderChips();
  toast('Deleted data restored');
});
