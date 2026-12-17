// ---------- PDF report generation ----------
let currentReport = null;

function pdfSafe(t){
  // jsPDF's built-in fonts only cover Latin-1/WinAnsi; swap anything else for a safe equivalent
  return String(t).replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"')
                  .replace(/[^\x20-\x7E\xA0-\xFF\u2013\u2014\u2026]/g,'?');
}

function generatePDF(){
  if(!currentReport){ alert('Scan an email first.'); return; }
  const lib = window.jspdf && window.jspdf.jsPDF;
  if(!lib){ alert('The PDF library could not be loaded (check your internet connection) — please try again.'); return; }

  const {entry, features, tier, tierLabel, clusterText} = currentReport;
  const doc = new lib({unit:'pt', format:'a4'});
  const W = 595.28, H = 841.89, M = 48, CW = W - M*2;
  let y = 0;

  const COL = {
    good:[46,125,80], moderate:[201,127,24], high:[199,66,48],
    low:[46,125,80], medium:[201,127,24],
    ink:[16,22,29], text:[40,46,54], mute:[110,118,128], line:[210,214,218], teal:[40,150,140]
  };
  const setFill = c => doc.setFillColor(c[0],c[1],c[2]);
  const setTxt  = c => doc.setTextColor(c[0],c[1],c[2]);
  const setDraw = c => doc.setDrawColor(c[0],c[1],c[2]);
  const ensure = h => { if(y + h > H - 56){ doc.addPage(); y = M; } };

  // Header band
  setFill(COL.ink); doc.rect(0,0,W,76,'F');
  setFill(COL.teal); doc.circle(M+5,38,5,'F');
  doc.setFont('helvetica','bold'); doc.setFontSize(18); setTxt([237,232,220]);
  doc.text('Footprint Risk Report', M+18, 44);
  doc.setFont('helvetica','normal'); doc.setFontSize(9); setTxt([168,173,160]);
  doc.text('Generated ' + new Date().toLocaleString(), W-M, 44, {align:'right'});
  y = 108;

  // Identity + tier
  doc.setFont('helvetica','bold'); doc.setFontSize(15); setTxt(COL.ink);
  doc.text(pdfSafe(entry.email), M, y); y += 17;
  if(entry.name){
    doc.setFont('helvetica','normal'); doc.setFontSize(10.5); setTxt(COL.mute);
    doc.text(pdfSafe(entry.name), M, y); y += 8;
  }
  y += 10;
  setFill(COL[tier]);
  const tw = doc.getTextWidth(tierLabel.toUpperCase()) + 40;
  doc.roundedRect(M, y, Math.max(tw,120), 24, 4, 4, 'F');
  doc.setFont('helvetica','bold'); doc.setFontSize(10.5); setTxt([255,255,255]);
  doc.text(tierLabel.toUpperCase(), M+14, y+16);
  y += 42;

  // Metric boxes
  const metrics = [
    ['Total platforms', features.total],
    ['Breached accounts', features.breached],
    ['No 2FA', features.no2fa],
    ['Sensitive accounts', features.sensitive]
  ];
  const gap = 10, bw = (CW - gap*3)/4;
  metrics.forEach((m,i) => {
    const x = M + i*(bw+gap);
    setDraw(COL.line); doc.setLineWidth(0.8); doc.roundedRect(x, y, bw, 54, 4, 4, 'S');
    doc.setFont('helvetica','normal'); doc.setFontSize(8); setTxt(COL.mute);
    doc.text(m[0].toUpperCase(), x+10, y+17);
    doc.setFont('helvetica','bold'); doc.setFontSize(20); setTxt(COL.ink);
    doc.text(String(m[1]), x+10, y+42);
  });
  y += 76;

  // Score platforms
  const scored = entry.platforms.map(p => ({p, risk: compositeRisk(p)}));
  const groups = {
    high: scored.filter(x=>x.risk.category==='high'),
    moderate: scored.filter(x=>x.risk.category==='moderate'),
    good: scored.filter(x=>x.risk.category==='good')
  };

  // Summary
  doc.setFont('helvetica','bold'); doc.setFontSize(11); setTxt(COL.ink);
  doc.text('SUMMARY', M, y); y += 6;
  setDraw(COL.line); doc.line(M, y, W-M, y); y += 16;
  doc.setFont('helvetica','normal'); doc.setFontSize(10.5); setTxt(COL.text);
  const summary = `${scored.length} platform${scored.length===1?'':'s'} reviewed: ${groups.high.length} high risk, ${groups.moderate.length} needing attention, ${groups.good.length} in good standing.`;
  const sumLines = doc.splitTextToSize(pdfSafe(summary), CW);
  doc.text(sumLines, M, y); y += sumLines.length*14 + 18;

  // Risk report groups
  const meta = {
    high:{title:'HIGH RISK', col:COL.high},
    moderate:{title:'NEEDS ATTENTION', col:COL.moderate},
    good:{title:'GOOD STANDING', col:COL.good}
  };
  ensure(40);
  doc.setFont('helvetica','bold'); doc.setFontSize(11); setTxt(COL.ink);
  doc.text('RISK REPORT', M, y); y += 6;
  setDraw(COL.line); doc.line(M, y, W-M, y); y += 20;

  ['high','moderate','good'].forEach(key => {
    const items = groups[key], m = meta[key];
    ensure(40);
    setFill(m.col); doc.circle(M+4, y-3.5, 3.5, 'F');
    doc.setFont('helvetica','bold'); doc.setFontSize(10); setTxt(m.col);
    doc.text(`${m.title} (${items.length})`, M+14, y);
    y += 14;

    if(!items.length){
      doc.setFont('helvetica','italic'); doc.setFontSize(9.5); setTxt(COL.mute);
      doc.text('None in this category.', M+14, y); y += 22;
      return;
    }
    items.forEach(({p, risk}) => {
      const reasonLines = risk.reasons.map(r => doc.splitTextToSize(pdfSafe(r), CW-44));
      const lineCount = reasonLines.reduce((n,l)=>n+l.length, 0);
      const cardH = 30 + lineCount*12 + risk.reasons.length*2 + 6;
      ensure(cardH + 8);
      setDraw(COL.line); doc.setLineWidth(0.6); doc.roundedRect(M, y, CW, cardH, 3, 3, 'S');
      setFill(m.col); doc.rect(M, y, 3, cardH, 'F');
      doc.setFont('helvetica','bold'); doc.setFontSize(10.5); setTxt(COL.ink);
      doc.text(pdfSafe(p.name), M+14, y+17);
      const nameW = doc.getTextWidth(pdfSafe(p.name));
      doc.setFont('helvetica','normal'); doc.setFontSize(8.5); setTxt(COL.mute);
      doc.text(pdfSafe(p.category), M+14+nameW+8, y+17);
      doc.text('score ' + risk.score.toFixed(1), W-M-10, y+17, {align:'right'});
      let ty = y + 32;
      doc.setFontSize(9); setTxt(COL.text);
      reasonLines.forEach(lines => {
        doc.text('-', M+16, ty);
        doc.text(lines, M+28, ty);
        ty += lines.length*12 + 2;
      });
      y += cardH + 8;
    });
    y += 10;
  });

  // Recommended actions (derived from the same data)
  const actions = [];
  const breachedNames = scored.filter(x=>x.p.breached).map(x=>x.p.name);
  const no2faNames = scored.filter(x=>!x.p.twoFactor).map(x=>x.p.name);
  if(breachedNames.length) actions.push('Change passwords now on breached accounts, and anywhere the same password was reused: ' + breachedNames.join(', ') + '.');
  if(no2faNames.length) actions.push('Enable two-factor authentication on: ' + no2faNames.join(', ') + '.');
  if(groups.high.length) actions.push('Prioritise the high-risk platforms above; review recent login activity and recovery options.');
  if(!actions.length) actions.push('No urgent actions. Keep 2FA enabled and keep passwords unique per platform.');

  ensure(60);
  doc.setFont('helvetica','bold'); doc.setFontSize(11); setTxt(COL.ink);
  doc.text('RECOMMENDED ACTIONS', M, y); y += 6;
  setDraw(COL.line); doc.line(M, y, W-M, y); y += 16;
  doc.setFont('helvetica','normal'); doc.setFontSize(10); setTxt(COL.text);
  actions.forEach((a,i) => {
    const lines = doc.splitTextToSize(pdfSafe(a), CW-20);
    ensure(lines.length*13 + 6);
    doc.text(`${i+1}.`, M, y);
    doc.text(lines, M+18, y);
    y += lines.length*13 + 6;
  });
  y += 10;

  // Cluster context
  if(clusterText){
    ensure(60);
    doc.setFont('helvetica','bold'); doc.setFontSize(11); setTxt(COL.ink);
    doc.text('CLUSTER CONTEXT', M, y); y += 6;
    setDraw(COL.line); doc.line(M, y, W-M, y); y += 16;
    doc.setFont('helvetica','normal'); doc.setFontSize(9.5); setTxt(COL.text);
    const cl = doc.splitTextToSize(pdfSafe(clusterText), CW);
    cl.forEach(line => { ensure(14); doc.text(line, M, y); y += 13; });
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for(let i=1;i<=pages;i++){
    doc.setPage(i);
    setDraw(COL.line); doc.setLineWidth(0.6); doc.line(M, H-42, W-M, H-42);
    doc.setFont('helvetica','normal'); doc.setFontSize(7.5); setTxt(COL.mute);
    doc.text('Tiers assigned by k-means clustering (k=3) over a demo dataset. Illustrative only, not a security audit.', M, H-30);
    doc.text(`Page ${i} of ${pages}`, W-M, H-30, {align:'right'});
  }

  const safeName = entry.email.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();
  doc.save(`footprint-report-${safeName}.pdf`);
}

document.getElementById('pdfBtn')?.addEventListener('click', generatePDF);
