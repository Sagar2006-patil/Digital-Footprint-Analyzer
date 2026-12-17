function renderResult(match, allClustered){
  const {entry, features, tier, cluster} = match;
  currentEmail = entry.email;
  selectMode = false; selected.clear();
  document.getElementById('rEmail').textContent = entry.email;
  document.getElementById('rName').textContent = entry.name || '';

  const tierEl = document.getElementById('rTier');
  const tierLabel = tier==='low' ? 'Low exposure' : tier==='medium' ? 'Medium exposure' : 'High exposure';
  tierEl.innerHTML = `<div class="tier ${tier}"><span class="tier-dot"></span>${tierLabel}</div>`;

  document.getElementById('mTotal').textContent = features.total;
  document.getElementById('mBreach').textContent = features.breached;
  document.getElementById('m2fa').textContent = features.no2fa;
  document.getElementById('mSens').textContent = features.sensitive;

  const maxRef = Math.max(...allClustered.map(c=>c.features.total), 1);
  document.getElementById('mBreachBar').style.width = Math.min(100, (features.breached/maxRef)*100) + '%';
  document.getElementById('m2faBar').style.width = Math.min(100, (features.no2fa/maxRef)*100) + '%';
  document.getElementById('mSensBar').style.width = Math.min(100, (features.sensitive/maxRef)*100) + '%';

  renderRiskReport(entry.platforms);
  currentReport = {entry, features, tier, tierLabel, clusterText:''};

  const sameCluster = allClustered.filter(c => c.cluster === cluster && c.entry.email !== entry.email);
  const clusterNote = document.getElementById('clusterNote');
  clusterNote.innerHTML = `This email was grouped into the <b>${tierLabel.toLowerCase()}</b> cluster by k-means, based on its breach count, missing 2FA, and sensitive-account exposure relative to the rest of the dataset. ${sameCluster.length} other ${sameCluster.length===1?'entry shares':'entries share'} this cluster in the current dataset (${sameCluster.length ? sameCluster.slice(0,4).map(c=>c.entry.email).join(', ') + (sameCluster.length>4?', …':'') : ''}).`;

  currentReport.clusterText = clusterNote.textContent;
  renderClusterViz(allClustered, entry.email);
  result.style.display='block';
}
