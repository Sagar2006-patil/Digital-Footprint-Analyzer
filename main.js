form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = input.value;
  if(!email.trim()){ showError('Enter an email to scan.'); return; }
  doScan(email);
});

document.getElementById('showSamples')?.addEventListener('click', () => {
  const list = SEED_DATA.slice(0,6).map(d=>d.email).join('\n');
  showError('Sample emails:\n' + list);
  errorBox.style.whiteSpace = 'pre-line';
});

function renderChips(){
  const chipRow = document.getElementById('chipRow');
  const samples = DATASET.slice(0, 6);
  chipRow.innerHTML = samples.map(d => `<button type="button" class="chip" data-email="${d.email}">${d.email}</button>`).join('');
  chipRow.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      input.value = chip.getAttribute('data-email');
      doScan(input.value);
    });
  });
  const rr = document.getElementById('restoreRow');
  if(rr){
    rr.classList.toggle('open', hasDeletions());
    document.getElementById('restoreText').textContent = 'Some data has been deleted.';
  }
}
renderChips();

window.addEventListener('error', (e) => {
  console.error('Page error:', e.message, e.filename, e.lineno);
});

document.getElementById('toggleAdd').addEventListener('click', () => {
  document.getElementById('addPanel').classList.toggle('open');
});

document.getElementById('saveEntry').addEventListener('click', async () => {
  const email = document.getElementById('addEmail').value.trim();
  const name = document.getElementById('addName').value.trim();
  const raw = document.getElementById('addPlatforms').value.trim();
  if(!email || !raw){
    alert('Enter an email and at least one platform line.');
    return;
  }
  const platforms = raw.split('\n').filter(l=>l.trim()).map(line => {
    const parts = line.split(',').map(s=>s.trim());
    return {
      name: parts[0] || 'Unknown',
      category: (parts[1]||'other').toLowerCase(),
      breached: (parts[2]||'n').toLowerCase().startsWith('y'),
      twoFactor: (parts[3]||'n').toLowerCase().startsWith('y')
    };
  });
  await saveUserEntry({email, name, platforms});
  document.getElementById('saveMsg').style.display='block';
  document.getElementById('addEmail').value='';
  document.getElementById('addName').value='';
  document.getElementById('addPlatforms').value='';
  setTimeout(()=>{ document.getElementById('saveMsg').style.display='none'; }, 3000);
});

loadState().then(renderChips);
