// ---------- Feature extraction ----------
function featuresFor(entry){
  const total = entry.platforms.length;
  const breached = entry.platforms.filter(p=>p.breached).length;
  const no2fa = entry.platforms.filter(p=>!p.twoFactor).length;
  const sensitive = entry.platforms.filter(p=>SENSITIVE_CATEGORIES.includes(p.category)).length;
  return {total, breached, no2fa, sensitive};
}

function normalize(vectors){
  const dims = vectors[0].length;
  const mins = new Array(dims).fill(Infinity);
  const maxs = new Array(dims).fill(-Infinity);
  vectors.forEach(v => v.forEach((x,i) => { if(x<mins[i]) mins[i]=x; if(x>maxs[i]) maxs[i]=x; }));
  return vectors.map(v => v.map((x,i) => maxs[i]===mins[i] ? 0 : (x-mins[i])/(maxs[i]-mins[i])));
}

// ---------- k-means (k=3) ----------
function kmeans(vectors, k=3, iterations=50){
  let centroids = vectors.slice(0,k).map(v=>[...v]);
  // better init: spread picks
  centroids = [vectors[0], vectors[Math.floor(vectors.length/2)], vectors[vectors.length-1]].map(v=>[...v]);

  let assignments = new Array(vectors.length).fill(0);

  for(let iter=0; iter<iterations; iter++){
    let changed = false;
    // assign
    for(let i=0;i<vectors.length;i++){
      let best=0, bestDist=Infinity;
      for(let c=0;c<k;c++){
        const d = dist(vectors[i], centroids[c]);
        if(d<bestDist){bestDist=d; best=c;}
      }
      if(assignments[i]!==best){changed=true;}
      assignments[i]=best;
    }
    // update
    for(let c=0;c<k;c++){
      const members = vectors.filter((_,i)=>assignments[i]===c);
      if(members.length===0) continue;
      const dims = vectors[0].length;
      const newCentroid = new Array(dims).fill(0);
      members.forEach(v => v.forEach((x,i)=> newCentroid[i]+=x));
      for(let i=0;i<dims;i++) newCentroid[i]/=members.length;
      centroids[c]=newCentroid;
    }
    if(!changed) break;
  }
  return {assignments, centroids};
}

function dist(a,b){
  return Math.sqrt(a.reduce((sum,x,i)=>sum+(x-b[i])*(x-b[i]),0));
}

function runClustering(){
  if(!DATASET.length) return [];
  const feats = DATASET.map(featuresFor);
  const vectors = feats.map(f => [f.breached, f.no2fa, f.sensitive, f.total]);
  const normVectors = normalize(vectors);
  const {assignments, centroids} = kmeans(normVectors, 3);

  // order clusters by centroid magnitude (sum of weighted risk dims, excluding total which is neutral)
  const centroidRisk = centroids.map(c => c[0]*1.0 + c[1]*0.6 + c[2]*0.8);
  const order = [0,1,2].sort((a,b)=>centroidRisk[a]-centroidRisk[b]);
  const tierByCluster = {};
  tierByCluster[order[0]] = 'low';
  tierByCluster[order[1]] = 'medium';
  tierByCluster[order[2]] = 'high';

  return DATASET.map((entry, i) => ({
    entry,
    features: feats[i],
    cluster: assignments[i],
    tier: tierByCluster[assignments[i]]
  }));
}
