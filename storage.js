// ---------- Storage: seed data + user-added entries + deletions (works with window.storage, localStorage, or memory only) ----------
let DATASET = [...SEED_DATA];
let USER_ENTRIES = [];
let DELETIONS = {emails:[], platforms:{}};   // emails: fully deleted; platforms: {emailLower:[platformKey,...]}
const USER_KEY = 'footprint:user_entries';
const DEL_KEY  = 'footprint:deletions';
const hasStorage = typeof window !== 'undefined' && !!window.storage && typeof window.storage.get === 'function';
const memStore = {};

async function sGet(key){
  if(hasStorage){
    try{ const r = await window.storage.get(key); return (r && r.value) ? r.value : null; }catch(e){ /* fall through */ }
  }
  try{ const v = localStorage.getItem(key); if(v !== null) return v; }catch(e){}
  return memStore[key] ?? null;
}
async function sSet(key, val){
  if(hasStorage){
    try{ await window.storage.set(key, val); return; }catch(e){ /* fall through */ }
  }
  try{ localStorage.setItem(key, val); return; }catch(e){}
  memStore[key] = val;
}

function rebuildDataset(){
  const delEmails = new Set(DELETIONS.emails.map(e => e.toLowerCase()));
  DATASET = [...SEED_DATA, ...USER_ENTRIES]
    .filter(e => !delEmails.has(e.email.toLowerCase()))
    .map(e => {
      const rm = new Set(DELETIONS.platforms[e.email.toLowerCase()] || []);
      return rm.size ? {...e, platforms: e.platforms.filter(p => !rm.has(platformKey(p.name)))} : e;
    });
}

async function loadState(){
  try{ const u = await sGet(USER_KEY); if(u) USER_ENTRIES = JSON.parse(u); }catch(e){}
  try{
    const d = await sGet(DEL_KEY);
    if(d){ const p = JSON.parse(d); DELETIONS = {emails:p.emails||[], platforms:p.platforms||{}}; }
  }catch(e){}
  rebuildDataset();
}

async function persistDeletions(){ await sSet(DEL_KEY, JSON.stringify(DELETIONS)); }

async function saveUserEntry(entry){
  USER_ENTRIES.push(entry);
  const k = entry.email.toLowerCase();
  DELETIONS.emails = DELETIONS.emails.filter(e => e.toLowerCase() !== k);   // re-adding an email un-deletes it
  delete DELETIONS.platforms[k];
  await sSet(USER_KEY, JSON.stringify(USER_ENTRIES));
  await persistDeletions();
  rebuildDataset();
  renderChips();
}

// ---------- Deletion operations ----------
// Manual: remove specific platform logins from one email
async function deletePlatforms(email, keys){
  const k = email.toLowerCase();
  const cur = new Set(DELETIONS.platforms[k] || []);
  keys.forEach(x => cur.add(x));
  DELETIONS.platforms[k] = [...cur];
  await persistDeletions();
  rebuildDataset();
}
// Complete: remove the whole email entry and every platform login under it
async function deleteEmailData(email){
  const k = email.toLowerCase();
  if(!DELETIONS.emails.some(e => e.toLowerCase() === k)) DELETIONS.emails.push(email);
  delete DELETIONS.platforms[k];
  const before = USER_ENTRIES.length;
  USER_ENTRIES = USER_ENTRIES.filter(e => e.email.toLowerCase() !== k);   // user-added data is erased outright
  if(USER_ENTRIES.length !== before) await sSet(USER_KEY, JSON.stringify(USER_ENTRIES));
  await persistDeletions();
  rebuildDataset();
}
async function restoreDeleted(){
  DELETIONS = {emails:[], platforms:{}};
  await persistDeletions();
  rebuildDataset();
}
function hasDeletions(){
  return DELETIONS.emails.length > 0 || Object.keys(DELETIONS.platforms).length > 0;
}
