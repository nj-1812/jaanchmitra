/* Money Trail page: full graph with view switcher, filters, search and an evidence panel. */
(function (root) {
  const I = root.JMI18N; const t = I.t;
  const S = root.JMShell; const esc = S.esc;
  const F = root.JM;
  const A = S.analyse();

  const params = new URLSearchParams(location.search);
  const levelsPresent = Array.from(new Set(Object.values(A.trail.levels))).sort();
  const state = {
    view: ['relationship', 'timeline', 'sankey'].indexOf(params.get('view')) !== -1 ? params.get('view') : 'layered',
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
  const linkLabel = S.linkLabel;
  function rowText(r) { return r ? esc(r.file) + ' · ' + t('page') + ' ' + r.page + ' · ' + t('row') + ' ' + r.row : t('notAvailable'); }

  function leftPanel() {
    const opt = (name, value, checked, label, disabled, count) =>
      '<label class="opt' + (disabled ? ' disabled' : '') + '"><input type="' + (name === 'view' ? 'radio' : 'checkbox') + '" name="' + name + '" value="' + value + '"' +
      (checked ? ' checked' : '') + (disabled ? ' disabled' : '') + '> ' + label + (count !== undefined ? '<span class="count">' + count + '</span>' : '') + '</label>';
    return '<section class="card panel" aria-label="Controls">' +
      '<div><h3>' + t('viewLabel') + '</h3>' +
        opt('view', 'layered', state.view === 'layered', t('viewLayered')) +
        opt('view', 'relationship', state.view === 'relationship', t('viewRelationship')) +
        opt('view', 'sankey', state.view === 'sankey', t('viewSankey')) +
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
    if (state.view === 'sankey') { const tt = A.alloc[state.method].totals;
      return t('skCaption', { loss: F.formatINR(tt.victimLoss), cash: F.formatINR(tt.withdrawn), held: F.formatINR(tt.estTraceable), unres: F.formatINR(tt.unresolved), method: state.method }); }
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
      html += '<div class="note">' + esc(t('reasonNoReceiverStatement')) + '. ' + esc(t('unresolvedNext2', { bank: acct.bank })) + ' <a href="requests.html?id=REQ-STMT-' + acct.masked.slice(-4) + '">' + t('stRequest') + '</a>' + '</div>';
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
          return '<div class="rule"><b>' + h.rule + ' · ' + t(h.rule) + '</b> (+' + h.weight + ')<br>' + esc(S.ruleWhy(h)) +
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
    if (state.view === 'sankey') {
      const id = state.selected; let html = null;
      if (id && A.trail.accountsById[id]) html = accountDetails(id);
      else if (id && A.trail.edges.some(e => e.txn.id === id)) html = edgeDetails(id);
      else if (id && /^(cash|held|unres)(:|$)/.test(id)) html = sinkDetails(id.split(':')[0]);
      box.innerHTML = '<h3>' + t('detailsTitle') + '</h3>' + (html || '<div class="muted">' + t('skHint') + '</div>');
      I.applyStatic(box); return;
    }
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
    if (state.view === 'sankey') return applySankeyFilters();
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
  const eventText = e => S.eventText(A, e);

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

  /* ---------- Sankey: where the victim's money went (drawn as SVG from the allocation; no new figures) ---------- */
  let sk = null, skRO = null;
  const SK_COLORS = S.SK_COLORS;
  const sinkLabel = id => t({ cash: 'skCash', held: 'skHeld', unres: 'skUnres' }[id]);
  function sinkDetails(kind) {
    const m = sk && sk.model; if (!m) return '';
    const ls = m.links.filter(l => l.target === kind);
    const text = { cash: t('skSinkCashText'), held: t('skSinkHeldText', { method: state.method }), unres: t('skSinkUnresText') }[kind];
    return '<h2 style="margin:0;font-size:17px">' + esc(sinkLabel(kind)) + ' · ' + F.formatINR(ls.reduce((a, l) => a + l.value, 0)) + '</h2>' +
      '<div class="small">' + esc(text) + '</div><dl class="kv">' + ls.map(l => '<dt>' + esc(S.masked(A, l.source)) + '</dt><dd>' + F.formatINR(l.value) +
        (l.txnIds.length ? ' <span class="ev">' + esc(l.txnIds.join(', ')) + '</span>' : '') + '</dd>').join('') + '</dl>' +
      (kind === 'held' ? '<div class="ev">' + esc(t('estimateNote')) + '</div>' : '');
  }
  function drawSankey() {
    const box = document.getElementById('sk-box'); if (!box) return;
    const model = F.buildSankey(A.data, A.trail, A.alloc[state.method]);
    const W = Math.max(box.clientWidth, 680), H = Math.max(box.clientHeight - 4, 300);
    F.layoutSankey(model, { width: W, height: H, gap: 22, labelRoom: 160, padTop: 16, padBottom: 16 });
    sk = { model };
    box.innerHTML = S.sankeySvg(A, model, W, H, caption(), true);
    const pick = id => { state.selected = id; applySankeyFilters(); renderDetails();
      if (typeof matchMedia === 'function' && matchMedia('(max-width: 699px)').matches) S.revealOnSmall(document.getElementById('details')); };
    box.querySelectorAll('[data-id]').forEach(el => {
      el.addEventListener('click', e => { e.stopPropagation(); pick(el.getAttribute('data-id')); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el.getAttribute('data-id')); } });
    });
    box.querySelector('svg').addEventListener('click', () => { state.selected = null; applySankeyFilters(); renderDetails(); });
    applySankeyFilters(); renderDetails();
    if (skRO && skRO.box !== box) { skRO.disconnect(); skRO = null; }
    if (!skRO && typeof ResizeObserver === 'function') {
      let last = box.clientWidth + 'x' + box.clientHeight, tmr = null;
      skRO = new ResizeObserver(() => { const b = document.getElementById('sk-box'); if (!b || state.view !== 'sankey') return;
        const now = b.clientWidth + 'x' + b.clientHeight; if (now === last) return; last = now; clearTimeout(tmr); tmr = setTimeout(drawSankey, 120); });
      skRO.observe(box); skRO.box = box;
    }
  }
  function applySankeyFilters() {
    const box = document.getElementById('sk-box'); if (!box || !sk) return;
    const q = state.search.trim().toLowerCase();
    const levelOf = id => (sk.model.nodes.find(n => n.id === id) || {}).level;
    const hitNode = id => { const a = A.trail.accountsById[id]; return !!q && !!a && (a.masked.toLowerCase().includes(q) || (a.vpa || '').toLowerCase().includes(q)); };
    box.querySelectorAll('.sk-band').forEach(p => {
      const cls = p.getAttribute('data-cls'), src = p.getAttribute('data-src'), id = p.getAttribute('data-id');
      const lvlOk = state.levels.has(levelOf(src));
      const clsOk = !p.classList.contains('k-transfer') || state.classes.has(cls);
      const sel = state.selected && (state.selected === id || state.selected === src || (p.classList.contains('k-transfer') && state.selected === (sk.model.links.find(l => l.id === id) || {}).target));
      p.classList.toggle('dim', !(lvlOk && clsOk) || (!!state.selected && !sel) || (!!q && !hitNode(src)));
      p.classList.toggle('sel', !!sel);
    });
    box.querySelectorAll('.sk-node').forEach(g => {
      const id = g.getAttribute('data-id'), lvl = +g.getAttribute('data-level');
      const lvlOk = !A.trail.accountsById[id] || state.levels.has(lvl);
      g.classList.toggle('dim', !lvlOk || (!!q && A.trail.accountsById[id] && !hitNode(id)));
      g.classList.toggle('sel', state.selected === id);
    });
  }

  function drawGraph() {
    if (state.view === 'sankey') { if (cy) { cy.destroy(); cy = null; } drawSankey(); return; }
    if (cy) cy.destroy();
    cy = root.JMGraph.render(document.getElementById('cy'), A, { mode: state.view === 'relationship' ? 'relationship' : 'layered', method: state.method,
      onSelect: el => { state.selected = el ? el.id() : null; applyFilters(); renderDetails();
        if (el && typeof matchMedia === 'function' && matchMedia('(max-width: 699px)').matches) S.revealOnSmall(document.getElementById('details')); } });
    cy.style().selector('.hidden').style('display', 'none')
      .selector('.future').style({ 'opacity': 0.1 })
      .selector('.current').style({ 'line-color': '#0d9488', 'target-arrow-color': '#0d9488', 'border-color': '#0d9488', 'border-width': 5, 'width': 7 }).update();
    applyFilters();
    applyReplay();
    renderDetails();
  }

  function sankeyFrame() {
    const tt = A.alloc[state.method].totals, m = F.buildSankey(A.data, A.trail, A.alloc[state.method]);
    const diff = tt.victimLoss - m.sinkTotal;
    const sw = (c, txt, extra) => '<span class="lg"><i class="lg-node" style="background:' + c + (extra || '') + '"></i>' + esc(txt) + '</span>';
    return '<div class="sk-check ' + (Math.abs(diff) < 0.5 && !m.imbalance.length ? 'ok' : 'bad') + '">' + (Math.abs(diff) < 0.5 && !m.imbalance.length
        ? esc(t('skAdds', { cash: F.formatINR(tt.withdrawn), held: F.formatINR(tt.estTraceable), unres: F.formatINR(tt.unresolved), loss: F.formatINR(tt.victimLoss) }))
        : '✗ ' + esc(t('skNotAdds', { diff: F.formatINR(Math.abs(diff)) }))) + '</div>' +
      '<div class="sk-hint small muted">' + esc(t('skScroll')) + '</div>' +
      '<div class="graph-box sk-wrap" data-hscroll><div class="sk-box" id="sk-box"></div></div>' +
      '<div class="legend">' + sw('#64748b', t('skBandTransfer')) + '<span class="lg"><i class="lg-node sk-hatch-sw"></i>' + esc(t('skBandProbable')) + '</span>' +
        sw(SK_COLORS.cash, t('skCash')) + sw(SK_COLORS.held, t('skHeld')) + sw(SK_COLORS.unres, t('skUnres'), ';border:1px dashed #334155') +
        sw(SK_COLORS.victim, t('roleVictim')) + sw(SK_COLORS.mule, t('roleMule')) + sw(SK_COLORS.onTrail, t('roleOnTrail')) + '</div>';
  }

  function render() {
    stopTimer();
    const main = document.getElementById('main');
    main.innerHTML =
      '<div class="trail">' + leftPanel() +
        '<section class="card trail-center" aria-label="Graph">' +
          '<div class="card-h"><div><div class="breadcrumb">' + t('caseLabel') + ' ' + esc(A.data.case.id) + ' › ' + t('navTrail').replace(/^3 /, '') + (state.selected ? ' › ' + esc(state.selected.replace(/^A/, '****')) : '') + '</div>' +
          '<h2>' + (state.view === 'relationship' ? t('viewRelationship') : state.view === 'timeline' ? t('viewTimeline') : state.view === 'sankey' ? t('skTitle') : t('trailTitle')) + '</h2></div><a class="card-link" href="index.html">' + t('back') + '</a></div>' +
          '<div class="caption">' + esc(caption()) + '</div>' +
          (state.view === 'timeline' ? '<div id="replay">' + replayBar() + '</div>' : '') +
          (state.view === 'sankey' ? sankeyFrame() :
          '<div class="graph-box"><div class="cy" id="cy"></div><div class="zoom"><button class="btn" id="zin" type="button" aria-label="Zoom in">+</button><button class="btn" id="zout" type="button" aria-label="Zoom out">−</button><button class="btn" id="zfit" type="button" aria-label="Fit">⤢</button></div></div>' +
          '<div class="legend">' + root.JMGraph.legendHtml(state.view === 'relationship') + '</div>') +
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
    if (state.view === 'sankey') return;
    document.getElementById('zin').onclick = () => cy.zoom({ level: cy.zoom() * 1.2, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
    document.getElementById('zout').onclick = () => cy.zoom({ level: cy.zoom() / 1.2, renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
    document.getElementById('zfit').onclick = () => cy.fit(undefined, 40);
  }

  S.renderShell('trail', render);
  render();
})(typeof self !== 'undefined' ? self : this);
