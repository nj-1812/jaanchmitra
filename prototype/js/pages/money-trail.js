/* Money Trail page: full graph with view switcher, filters, search and an evidence panel. */
(function (root) {
  const I = root.JMI18N; const t = I.t;
  const S = root.JMShell; const esc = S.esc;
  const F = root.JM;
  const A = S.analyse();

  const params = new URLSearchParams(location.search);
  const levelsPresent = Array.from(new Set(Object.values(A.trail.levels))).sort();
  const state = {
    view: ['relationship', 'timeline'].indexOf(params.get('view')) !== -1 ? params.get('view') : 'layered',
    step: 0,
    method: 'FIFO',
    levels: new Set(levelsPresent),
    classes: new Set(['confirmed', 'probable', 'unresolved']),
    search: '',
    selected: params.get('focus') || null
  };
  let cy = null;
  let timer = null;
  const EVENTS = A.timeline;

  function levelCount(l) { return Object.values(A.trail.levels).filter(v => v === l).length; }
  function classCount(c) { return A.trail.edges.filter(e => e.link.cls === c).length; }
  function linkLabel(c) { return t({ confirmed: 'linkConfirmed', probable: 'linkProbable', unresolved: 'linkUnresolved', strong: 'linkStrong', infra: 'linkWeak' }[c] || c); }
  function rowText(r) { return r ? esc(r.file) + ' · ' + t('page') + ' ' + r.page + ' · ' + t('row') + ' ' + r.row : t('notAvailable'); }

  function leftPanel() {
    const opt = (name, value, checked, label, disabled, count) =>
      '<label class="opt' + (disabled ? ' disabled' : '') + '"><input type="' + (name === 'view' ? 'radio' : 'checkbox') + '" name="' + name + '" value="' + value + '"' +
      (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '> ' + label + (count !== undefined ? '<span class="count">' + count + '</span>' : '') + '</label>';
    return '<section class="card panel" aria-label="Controls">' +
      '<div><h3>' + t('viewLabel') + '</h3>' +
        opt('view', 'layered', state.view === 'layered', t('viewLayered')) +
        opt('view', 'relationship', state.view === 'relationship', t('viewRelationship')) +
        opt('view', 'sankey', false, t('viewSankey') + ' <span class="tag-next">' + t('nextBuild') + '</span>', true) +
        opt('view', 'timeline', state.view === 'timeline', t('viewTimeline')) + '</div>' +
      '<div><h3>' + t('method') + '</h3><div class="seg" role="group"><button type="button" data-method="FIFO" class="' + (state.method === 'FIFO' ? 'on' : '') + '">FIFO</button>' +
        '<button type="button" data-method="LIFO" class="' + (state.method === 'LIFO' ? 'on' : '') + '">LIFO</button></div></div>' +
      '<div><h3>' + t('filterHops') + '</h3>' + levelsPresent.map(l => opt('level', l, state.levels.has(l), 'L' + l + (l === 0 ? ' · ' + t('roleVictim') : ''), false, levelCount(l))).join('') + '</div>' +
      '<div><h3>' + t('filterLinks') + '</h3>' + ['confirmed', 'probable', 'unresolved'].map(c => opt('cls', c, state.classes.has(c), linkLabel(c), false, classCount(c))).join('') + '</div>' +
      '<div><input class="search" id="search" type="search" placeholder="' + esc(t('search')) + '" value="' + esc(state.search) + '"></div>' +
      '<div><button class="btn" id="reset" type="button">' + t('reset') + '</button></div>' +
    '</section>';
  }

  function caption() {
    if (state.view === 'relationship') return t('relCaption');
    const tot = A.alloc[state.method].totals;
    return t('caption', { loss: F.formatINR(tot.victimLoss), hops: A.trail.maxLevel, accounts: Object.keys(A.trail.levels).length - 1,
      est: F.formatINR(tot.estTraceable), method: state.method, unres: F.formatINR(tot.unresolved) });
  }

  function accountDetails(id) {
    const acct = A.trail.accountsById[id];
    const role = S.accountRole(A, id);
    const r = A.rules[id];
    const al = A.alloc[state.method].perAccount[id];
    const other = state.method === 'FIFO' ? 'LIFO' : 'FIFO';
    const alOther = A.alloc[other].perAccount[id];
    let html = '<h2 style="margin:0;font-size:17px">' + esc(acct.masked) + ' <span class="pill ' + (r ? r.band : 'low') + '">' + esc(S.roleLabel(role)) + '</span></h2>' +
      '<dl class="kv">' +
      '<dt>' + t('bank') + '</dt><dd>' + esc(acct.bank) + '</dd>' +
      '<dt><span class="jargon" data-jargon="IFSC">IFSC</span></dt><dd>' + esc(acct.ifsc) + '</dd>' +
      '<dt><span class="jargon" data-jargon="VPA">VPA</span></dt><dd>' + esc(acct.vpa || '—') + '</dd>' +
      '<dt>' + t('hop') + '</dt><dd>L' + A.trail.levels[id] + '</dd>' +
      (r ? '<dt>' + t('risk') + '</dt><dd>' + t('band' + r.band.charAt(0).toUpperCase() + r.band.slice(1)) + ' · ' + r.score + '/100</dd>' : '') +
      '</dl>';
    if (role === 'unresolved') {
      html += '<div class="note">' + esc(t('reasonNoReceiverStatement')) + '. ' + esc(t('unresolvedNext', { bank: acct.bank })) + '</div>';
      html += '<div class="fig3"><div><b>' + F.formatINR(al.victimAttributed) + '</b><span>' + t('victimAttributed') + '</span></div></div>';
      return html;
    }
    if (role !== 'victim') {
      html += '<div class="fig3"><div><b>' + F.formatINR(al.observedBalance) + '</b><span>' + t('observedBalance') + '</span></div>' +
        '<div><b>' + F.formatINR(al.victimAttributed) + '</b><span>' + t('victimAttributed') + '</span></div>' +
        '<div><b>' + F.formatINR(al.estTraceable) + '</b><span>' + t('estTraceable') + ' (' + state.method + ')</span></div></div>' +
        '<div class="ev">' + other + ': ' + F.formatINR(alOther.estTraceable) + ' · ' + t('estimateNote') + '</div>';
    }
    if (r) {
      html += '<div><h3 style="margin:4px 0 0;font-size:13px;color:var(--muted)">' + t('whyFlagged') + '</h3>' +
        (r.hits.length ? r.hits.map(h => {
          const p = Object.assign({}, h.params);
          ['in', 'out', 'amount', 'peak', 'closing'].forEach(k => { if (p[k] !== undefined) p[k] = F.formatINR(p[k]); });
          if (p.amountIn !== undefined) { p.in = F.formatINR(h.params.amountIn); p.out = F.formatINR(h.params.amountOut); }
          if (p.minutes !== undefined) p.min = p.minutes;
          return '<div class="rule"><b>' + h.rule + ' · ' + t(h.rule) + '</b> (+' + h.weight + ')<br>' + esc(t(h.rule + 'why', p)) +
            '<div class="ev">' + t('evidence') + ': ' + h.evidence.slice(0, 2).map(e => e.file ? esc(e.file) + ' ' + t('row') + ' ' + e.row : esc(e.txn)).join('; ') + (h.evidence.length > 2 ? ' …' : '') + '</div></div>';
        }).join('') : '<div class="muted small">' + t('noRules') + '</div>') + '</div>';
    }
    return html;
  }

  function edgeDetails(id) {
    const e = A.trail.edges.find(x => x.txn.id === id);
    if (!e) return linkDetails(id);
    const x = e.txn;
    const reason = e.link.reason === 'rrnInBoth' ? t('reasonRrnInBoth') : e.link.reason === 'amountAndTime' ? t('reasonAmountAndTime', { sec: Math.round(e.link.seconds) }) : t('reasonNoReceiverStatement');
    return '<h2 style="margin:0;font-size:17px">' + esc(S.masked(A, x.from)) + ' → ' + esc(S.masked(A, x.to)) + '</h2>' +
      '<dl class="kv">' +
      '<dt>' + t('amount') + '</dt><dd>' + F.formatINR(x.amount) + '</dd>' +
      '<dt>' + t('time') + '</dt><dd>' + F.istDateTime(x.time) + '<br><span class="ev">' + F.utcString(x.time) + '</span></dd>' +
      '<dt><span class="jargon" data-jargon="RRN">UTR/RRN</span></dt><dd>' + esc(x.senderRow.rrn || '—') + '</dd>' +
      '<dt>' + t('rail') + '</dt><dd>' + esc(x.rail) + '</dd>' +
      '<dt>' + t('linkClass') + '</dt><dd><span class="pill ' + e.link.cls + '">' + linkLabel(e.link.cls) + '</span><br><span class="small">' + esc(reason) + '</span></dd>' +
      '<dt>' + t('senderRow') + '</dt><dd class="small">' + rowText(x.senderRow) + '</dd>' +
      '<dt>' + t('receiverRow') + '</dt><dd class="small">' + rowText(x.receiverRow) + '</dd>' +
      '<dt>' + t('victimShare') + '</dt><dd>' + F.formatINR(A.alloc[state.method].victimShare[x.id]) + ' (' + state.method + ')</dd>' +
      '</dl><div class="ev">' + esc(x.narration) + '</div>';
  }

  function linkDetails(id) {
    const d = A.data.digital;
    const m = A.match.matches[0];
    if (id === 'L-acct-vpa' || id === 'L-web-vpa') {
      return '<h2 style="margin:0;font-size:17px">' + t('findMatch', { acct: S.masked(A, m.account) }) + '</h2>' +
        '<dl class="kv"><dt>' + t('linkClass') + '</dt><dd><span class="pill strong">' + t('linkStrong') + '</span></dd>' +
        '<dt>' + t('nodeWebsite') + '</dt><dd>' + esc(m.evidenceValue) + '<br><span class="ev">' + esc(d.websiteEvidence.file) + ' · ' + esc(I.pick(d.websiteEvidence.suppliedBy)) + '</span></dd>' +
        '<dt>' + t('senderRow') + '</dt><dd>' + esc(m.accountValue) + '<br><span class="ev">' + esc(A.trail.accountsById[m.account].statement.file) + '</span></dd></dl>' +
        '<div class="note">' + esc(t('noteLowercase')) + '</div>';
    }
    if (id === 'L-domain-ip') {
      return '<h2 style="margin:0;font-size:17px">' + esc(d.domain.name) + ' → ' + esc(d.ip.address) + '</h2>' +
        '<dl class="kv"><dt><span class="jargon" data-jargon="DNS">DNS</span></dt><dd>' + esc(t('evDnsObserved')) + '<br>' + F.istDateTime(d.dns[0].observedAt) + '</dd>' +
        '<dt>Source</dt><dd>' + esc(d.dns[0].source) + '</dd></dl>' +
        '<div class="note">' + esc(t('noteDnsObserved')) + '</div>';
    }
    return '<div class="muted small">' + esc(id) + '</div>';
  }

  function digitalDetails(id) {
    const d = A.data.digital;
    if (id === 'domain') return '<h2 style="margin:0;font-size:17px">' + esc(d.domain.name) + '</h2><dl class="kv">' +
      '<dt><span class="jargon" data-jargon="RDAP">RDAP</span></dt><dd>' + esc(d.domain.registrar) + ' · ' + esc(d.domain.reseller) + '</dd>' +
      '<dt>Created</dt><dd>' + F.istDateTime(d.domain.created.value) + '</dd>' +
      '<dt>Expires</dt><dd>' + F.istDateTime(d.domain.expires.value) + '</dd>' +
      '<dt>NS</dt><dd>' + d.domain.nameservers.map(esc).join('<br>') + '</dd>' +
      '<dt><span class="jargon" data-jargon="CT">CT</span></dt><dd>' + esc(d.certificate.issuer) + ' · valid from ' + F.istDateTime(d.certificate.validFrom.value) + '<br>' + d.certificate.sans.map(esc).join(', ') + '</dd>' +
      '<dt>Abuse</dt><dd>' + esc(d.domain.abuseContact) + '</dd>' +
      '<dt>Looked up</dt><dd>' + F.istDateTime(d.domain.lookedUpAt) + '</dd></dl>' +
      '<div class="note">' + esc(t('notePassive')) + '</div>';
    if (id === 'ip') return '<h2 style="margin:0;font-size:17px">' + esc(d.ip.address) + '</h2><dl class="kv">' +
      '<dt><span class="jargon" data-jargon="ASN">ASN</span></dt><dd>' + esc(d.ip.asn) + ' · ' + esc(d.ip.asnName) + '</dd>' +
      '<dt>Type</dt><dd>' + esc(d.ip.type) + ' · Tor: ' + (d.ip.tor ? 'yes' : 'no') + ' · VPN: ' + (d.ip.vpn ? 'yes' : 'no') + '</dd>' +
      '<dt>rDNS</dt><dd>' + esc(d.ip.reverseDns) + '</dd>' +
      '<dt>' + t('indicativeLoc') + '</dt><dd>' + esc(I.pick(d.ip.indicativeLocation.value)) + '<br><span class="ev">source: ' + esc(d.ip.indicativeLocation.source) + '</span></dd>' +
      '<dt>Abuse</dt><dd>' + esc(d.ip.abuseContact) + '</dd></dl>' +
      '<div class="note">' + esc(t('noteIpNotPerson')) + '</div>';
    if (id === 'website') return '<h2 style="margin:0;font-size:17px">' + t('nodeWebsite') + '</h2><dl class="kv">' +
      '<dt>File</dt><dd>' + esc(d.websiteEvidence.file) + '</dd><dt>By</dt><dd>' + esc(I.pick(d.websiteEvidence.suppliedBy)) + '</dd>' +
      '<dt>UPI ID</dt><dd>' + d.websiteEvidence.vpas.map(esc).join(', ') + '</dd><dt>Phone</dt><dd>' + d.websiteEvidence.phones.map(esc).join(', ') + '</dd></dl>' +
      '<div class="note">' + esc(t('noteChakshu')) + '</div>';
    return '<h2 style="margin:0;font-size:17px">' + esc(cy.getElementById(id).data('label')) + '</h2>';
  }

  function renderDetails() {
    const box = document.getElementById('details');
    if (!state.selected || !cy || cy.getElementById(state.selected).empty()) {
      box.innerHTML = '<h3>' + t('detailsTitle') + '</h3><div class="muted">' + t('detailsHint') + '</div>';
      return;
    }
    const el = cy.getElementById(state.selected);
    let html;
    if (el.isEdge()) html = edgeDetails(state.selected);
    else if (el.data('kind') === 'account') html = accountDetails(state.selected);
    else html = digitalDetails(state.selected);
    box.innerHTML = '<h3>' + t('detailsTitle') + '</h3>' + html;
    I.applyStatic(box);
  }

  function applyFilters() {
    if (!cy) return;
    cy.batch(() => {
      cy.elements().removeClass('hidden faded focus');
      cy.nodes('[kind = "account"]').forEach(n => { if (!state.levels.has(n.data('level'))) n.addClass('hidden'); });
      cy.edges('[kind = "money"]').forEach(e => {
        if (!state.classes.has(e.data('cls')) || e.source().hasClass('hidden') || e.target().hasClass('hidden')) e.addClass('hidden');
      });
      cy.edges('[kind = "link"]').forEach(e => { if (e.source().hasClass('hidden') || e.target().hasClass('hidden')) e.addClass('hidden'); });
      const q = state.search.trim().toLowerCase();
      if (q) {
        const hits = cy.elements().filter(el => {
          if (el.isNode()) {
            const a = A.trail.accountsById[el.id()];
            return (el.data('label') || '').toLowerCase().includes(q) || (a && a.vpa && a.vpa.toLowerCase().includes(q));
          }
          const e = A.trail.edges.find(x => x.txn.id === el.id());
          return !!(e && e.txn.senderRow && e.txn.senderRow.rrn && e.txn.senderRow.rrn.includes(q));
        });
        if (hits.length) { cy.elements().not(hits).not(hits.connectedNodes()).addClass('faded'); hits.addClass('focus'); }
      }
      if (state.selected && !cy.getElementById(state.selected).empty()) {
        const el = cy.getElementById(state.selected);
        el.addClass('focus');
        if (!q) cy.elements().not(el.closedNeighborhood()).not(el.connectedNodes()).not('.digital').not('[kind = "link"]').addClass('faded');
      }
    });
  }

  // ---------- Timeline replay: step through events in time order; the graph shows only money moved so far ----------
  function eventText(e) {
    const m = id => esc(S.masked(A, id));
    switch (e.type) {
      case 'domainCreated': return t('evDomainCreated') + ': ' + esc(e.ref);
      case 'certValidFrom': return t('evCertValidFrom') + ': ' + esc(e.ref);
      case 'victimPayment': return t('evVictimPayment') + ': ' + F.formatINR(e.amount) + ' → ' + m(e.to);
      case 'transfer': return (e.linkClass === 'unresolved' ? t('evUnresolved') : t('evTransfer')) + ': ' + m(e.from) + ' → ' + m(e.to) + ' · ' + F.formatINR(e.amount);
      case 'cashOut': return t('evCashOut') + ': ' + F.formatINR(e.amount) + ' · ' + m(e.from);
      case 'dnsObserved': return t('evDnsObserved') + ': ' + esc(e.ref);
      default: return esc(e.type);
    }
  }

  function replayBar() {
    const n = EVENTS.length, e = EVENTS[state.step];
    return '<div class="replay" role="group" aria-label="' + esc(t('viewTimeline')) + '">' +
      '<div class="rp-ctrl"><button class="btn" id="rp-start" type="button" aria-label="' + esc(t('rpRestart')) + '">⏮</button>' +
      '<button class="btn" id="rp-back" type="button" aria-label="' + esc(t('rpBack')) + '">◀</button>' +
      '<button class="btn primary" id="rp-play" type="button">' + (timer ? '⏸ ' + t('rpPause') : '▶ ' + t('rpPlay')) + '</button>' +
      '<button class="btn" id="rp-fwd" type="button" aria-label="' + esc(t('rpForward')) + '">▶</button></div>' +
      '<input id="rp-slider" type="range" min="0" max="' + (n - 1) + '" value="' + state.step + '" aria-label="' + esc(t('rpEventOf', { i: state.step + 1, n })) + '">' +
      '<div class="rp-event ' + (e.kind === 'observation' ? 'obs' : '') + '"><b>' + F.istDateTime(e.time) + '</b> <span class="ev">' + F.utcString(e.time) + '</span> ' +
        '<span class="pill ' + (e.kind === 'observation' ? 'probable' : 'confirmed') + '">' + (e.kind === 'observation' ? t('kindObs') : t('kindEvent')) + '</span>' +
        '<span class="ev"> · ' + esc(e.source) + ' · ' + esc(t('rpEventOf', { i: state.step + 1, n })) + '</span><br>' + eventText(e) + '</div></div>';
  }

  function applyReplay() {
    if (!cy || state.view !== 'timeline') return;
    const cur = EVENTS[state.step];
    // Only true EVENT times decide what has happened; an observation never moves money on the graph.
    const now = Date.parse(cur.time);
    const reached = new Set([A.trail.rootTxn.from]);
    cy.batch(() => {
      cy.elements().removeClass('future current');
      cy.edges('[kind = "money"]').forEach(edge => {
        const e = A.trail.edges.find(x => x.txn.id === edge.id());
        if (e && Date.parse(e.txn.time) <= now) { reached.add(e.txn.to); if (cur.txn === e.txn.id) edge.addClass('current'); }
        else edge.addClass('future');
      });
      cy.nodes('[kind = "account"]').forEach(nd => { if (!reached.has(nd.id())) nd.addClass('future'); });
      if (cur.type === 'cashOut') cy.getElementById(cur.from).addClass('current');
    });
  }

  function setStep(i) {
    state.step = Math.max(0, Math.min(EVENTS.length - 1, i));
    const bar = document.getElementById('replay');
    if (bar) { bar.innerHTML = replayBar(); wireReplay(); }
    applyReplay();
  }

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function wireReplay() {
    const g = id => document.getElementById(id);
    if (!g('rp-play')) return;
    g('rp-start').onclick = () => { stopTimer(); setStep(0); };
    g('rp-back').onclick = () => { stopTimer(); setStep(state.step - 1); };
    g('rp-fwd').onclick = () => { stopTimer(); setStep(state.step + 1); };
    g('rp-slider').oninput = ev => { stopTimer(); setStep(Number(ev.target.value)); };
    g('rp-play').onclick = () => {
      if (timer) { stopTimer(); setStep(state.step); return; }
      if (state.step >= EVENTS.length - 1) state.step = -1;
      timer = setInterval(() => { if (state.step >= EVENTS.length - 1) { stopTimer(); setStep(state.step); } else setStep(state.step + 1); }, 1300);
      setStep(state.step + 1);
    };
  }

  document.addEventListener('keydown', ev => {
    if (state.view !== 'timeline' || /input|textarea/i.test((ev.target && ev.target.tagName) || '') && ev.target.type !== 'range') return;
    if (ev.key === 'ArrowRight') { stopTimer(); setStep(state.step + 1); }
    if (ev.key === 'ArrowLeft') { stopTimer(); setStep(state.step - 1); }
  });

  function drawGraph() {
    if (cy) cy.destroy();
    cy = root.JMGraph.render(document.getElementById('cy'), A, { mode: state.view === 'relationship' ? 'relationship' : 'layered', method: state.method,
      onSelect: el => { state.selected = el ? el.id() : null; applyFilters(); renderDetails(); } });
    cy.style().selector('.hidden').style('display', 'none')
      .selector('.future').style({ 'opacity': 0.1 })
      .selector('.current').style({ 'line-color': '#0d9488', 'target-arrow-color': '#0d9488', 'border-color': '#0d9488', 'border-width': 5, 'width': 7 }).update();
    applyFilters();
    applyReplay();
    renderDetails();
  }

  function render() {
    stopTimer();
    const main = document.getElementById('main');
    main.innerHTML =
      '<div class="trail">' + leftPanel() +
        '<section class="card trail-center" aria-label="Graph">' +
          '<div class="card-h"><div><div class="breadcrumb">' + t('caseLabel') + ' ' + esc(A.data.case.id) + ' › ' + t('navTrail').replace(/^3 /, '') + (state.selected ? ' › ' + esc(state.selected.replace(/^A/, '****')) : '') + '</div>' +
          '<h2>' + (state.view === 'relationship' ? t('viewRelationship') : state.view === 'timeline' ? t('viewTimeline') : t('trailTitle')) + '</h2></div><a class="card-link" href="index.html">' + t('back') + '</a></div>' +
          '<div class="caption">' + esc(caption()) + '</div>' +
          (state.view === 'timeline' ? '<div id="replay">' + replayBar() + '</div>' : '') +
          '<div class="graph-box"><div class="cy" id="cy"></div><div class="zoom"><button class="btn" id="zin" type="button" aria-label="Zoom in">+</button><button class="btn" id="zout" type="button" aria-label="Zoom out">−</button><button class="btn" id="zfit" type="button" aria-label="Fit">⤢</button></div></div>' +
          '<div class="legend">' + root.JMGraph.legendHtml(state.view === 'relationship') + '</div>' +
        '</section>' +
        '<section class="card panel details" id="details" aria-live="polite"></section>' +
      '</div>';
    I.applyStatic(main);
    wire();
    wireReplay();
    drawGraph();
  }

  function wire() {
    document.querySelectorAll('input[name="view"]').forEach(r => r.onchange = () => { state.view = r.value; render(); });
    document.querySelectorAll('[data-method]').forEach(b => b.onclick = () => { state.method = b.getAttribute('data-method'); render(); });
    document.querySelectorAll('input[name="level"]').forEach(c => c.onchange = () => { const l = Number(c.value); c.checked ? state.levels.add(l) : state.levels.delete(l); applyFilters(); });
    document.querySelectorAll('input[name="cls"]').forEach(c => c.onchange = () => { c.checked ? state.classes.add(c.value) : state.classes.delete(c.value); applyFilters(); });
    const s = document.getElementById('search');
    s.oninput = () => { state.search = s.value; applyFilters(); };
    document.getElementById('reset').onclick = () => {
      state.levels = new Set(levelsPresent); state.classes = new Set(['confirmed', 'probable', 'unresolved']); state.search = ''; state.selected = null; render();
    };
    document.getElementById('zin').onclick = () => cy.zoom({ level: cy.zoom() * 1.2, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
    document.getElementById('zout').onclick = () => cy.zoom({ level: cy.zoom() / 1.2, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
    document.getElementById('zfit').onclick = () => cy.fit(undefined, 40);
  }

  S.renderShell('trail', render);
  render();
})(typeof self !== 'undefined' ? self : this);
