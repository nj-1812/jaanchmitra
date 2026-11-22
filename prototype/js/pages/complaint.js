/* Complaint page: the victim complaint, reporting delay, evidence received / still needed, and helplines in context. */
(function (root) {
  const I = root.JMI18N; const t = I.t;
  const S = root.JMShell; const esc = S.esc;
  const F = root.JM;
  const A = S.analyse();

  function dur(mins) { return t('durHM', { h: Math.floor(mins / 60), m: mins % 60 }); }
  const row = (k, v) => '<dt>' + k + '</dt><dd>' + v + '</dd>';
  const check = (ok, text, extra) => '<li class="' + (ok ? 'ok' : 'bad') + '"><span aria-hidden="true">' + (ok ? '✓' : '✗') + '</span> <span>' + text + (extra || '') + '</span></li>';

  function render() {
    const c = A.data.case;
    const root0 = A.trail.rootTxn;
    const victim = A.trail.accountsById[root0.from];
    const st = F.intakeStatus(A.data, A.trail);
    const ev = A.data.digital.websiteEvidence;

    const details = '<section class="card panel"><div class="breadcrumb">' + t('caseLabel') + ' ' + esc(c.id) + ' › ' + t('cpTitle') + '</div>' +
      '<h2 style="margin:0;font-size:18px">' + esc(I.pick(c.title)) + ' <span class="pill status">' + esc(I.pick(c.status)) + '</span></h2>' +
      '<div class="small">' + esc(I.pick(c.summary)) + '</div>' +
      '<dl class="kv">' + row(t('stationLabel'), esc(I.pick(c.station))) + row('FIR', esc(c.firNo)) + row('NCRP', esc(c.ncrpAck) + ' <span class="pill ok">' + t('cpRecorded') + '</span>') +
        row(t('cpReceived'), F.istDateTime(c.complaintReceived)) + row(t('kpiLoss'), '<b>' + F.formatINR(root0.amount) + '</b>') +
        row(t('cpPaidAt'), F.istDateTime(root0.time)) + row('<span class="jargon" data-jargon="RRN">UTR/RRN</span>', esc(root0.senderRow.rrn)) +
        row(t('cpVictimAcct'), esc(victim.masked) + ' · ' + esc(victim.bank) + ' · <span class="jargon" data-jargon="IFSC">IFSC</span> ' + esc(victim.ifsc)) +
        row(t('upiOnSite'), esc(ev.vpas.join(', '))) + row(t('phoneOnSite'), esc(ev.phones.join(', '))) +
        row(t('kpiDomain'), esc(A.data.digital.domain.name)) + '</dl>' +
      '<div class="age">' + esc(t('cpDelay', { t: dur(st.delayMinutes) })) + '</div>' +
      '<div class="small muted">' + esc(t('cpGolden')) + '</div>' +
      '<a class="btn primary" href="money-trail.html">' + t('cpStart') + '</a></section>';

    const inputs = '<section class="card panel"><h3>' + t('cpInputs') + '</h3><ul class="checks big">' +
      check(st.missing.length === 0, esc(t('cpStmtCount', { r: st.received.length, n: st.trailAccounts })), ' <a href="statements.html">›</a>') +
      st.missing.map(id => check(false, esc(t('cpStmtMissing', { acct: S.masked(A, id), bank: A.trail.accountsById[id].bank })),
        ' <a href="requests.html?id=REQ-STMT-' + S.masked(A, id).slice(-4) + '">' + t('stRequest') + '</a>')).join('') +
      check(st.hasWebsiteEvidence, esc(t('cpWebsite')) + ' · ' + esc(ev.file), ' <a href="website.html">›</a>') +
      check(st.hasDomain, esc(t('cpDomain')), ' <a href="website.html">›</a>') + '</ul></section>';

    const helps = ['h1930', 'hChakshu', 'hCeir', 'hRbi', 'h112'];
    const help = '<section class="card panel"><h3>' + t('cpHelp') + '</h3><ul class="help">' + helps.map(k => '<li>' + esc(t(k)) + '</li>').join('') + '</ul>' +
      '<div class="note">' + esc(t('hNote')) + '</div></section>';

    const main = document.getElementById('main');
    main.innerHTML = '<div class="cp">' + details + '<div class="cp-right">' + inputs + help + '</div></div>';
    I.applyStatic(main);
  }

  S.renderShell('complaint', render);
  render();
})(typeof self !== 'undefined' ? self : this);
