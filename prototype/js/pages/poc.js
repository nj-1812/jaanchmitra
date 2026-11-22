/* POC results page: shows only numbers measured by poc/run_poc.py (loaded from poc/results.js). */
(function (root) {
  const I = root.JMI18N; const t = I.t;
  const S = root.JMShell; const esc = S.esc;
  const R = root.JM_POC;
  const H = R.held_out;
  const LAYOUT_NAMES = { XLSX_A: 'Excel A (Bank A)', XLSX_B: 'Excel B (Bank B)', PDF_C: 'PDF C (Banks C, E)', PDF_D: 'PDF D (Bank D, minute-only times)' };

  function tile(value, label, sub, cls) {
    return '<div class="card kpi ' + (cls || '') + '"><div class="l">' + esc(label) + '</div><div class="v">' + value + '</div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div>';
  }
  function pct(x) { return String(x).replace(/\.0+$/, '') + '%'; }

  function render() {
    const d = H.detection;
    const perCaseS = (H.timing.median_parse_s_per_scenario + H.timing.median_engine_ms / 1000).toFixed(2);
    const errs = H.errors.map(e => '<li>' + esc(e.type === 'false_flag'
      ? t('errFalseFlag', { seed: e.seed, hits: e.hits.join(', '), score: e.score })
      : t('errMissed', { seed: e.seed, score: e.score })) + '</li>').join('');
    document.getElementById('main').innerHTML =
      '<div class="poc">' +
        '<section class="card poc-head"><div><h2>' + t('pocTitle') + '</h2>' +
          '<div class="small">' + esc(t('pocLead', { n: H.scenarios, s: H.statements, r: H.rows.toLocaleString('en-IN') })) + '</div>' +
          '<div class="small muted">' + esc(t('reportedOn', { a: R.held_out_seeds[0], b: R.held_out_seeds[1] })) + ' ' + esc(t('syntheticOnly')) + '</div></div>' +
          '<div class="poc-repro"><b>' + t('reproduce') + ':</b> <code>python poc/run_poc.py</code></div></section>' +
        '<div class="poc-grid">' +
          '<div class="poc-tiles">' +
            tile(pct(H.parser_row_accuracy_all), t('mParser'), H.rows.toLocaleString('en-IN') + ' rows', 'teal') +
            tile(pct(H.balance_continuity_pct), t('mBalance'), '', 'teal') +
            tile(pct(H.trace_recall_pct), t('mTrace'), H.edges_found + ' / ' + H.edges_planted, 'teal') +
            tile(pct(H.link_class_accuracy_pct), t('mClass'), t('linkConfirmed') + ' / ' + t('linkProbable') + ' / ' + t('linkUnresolved')) +
            tile(pct(d.precision_pct), t('mPrecision'), d.tp + ' / ' + (d.tp + d.fp)) +
            tile(pct(d.recall_pct), t('mRecall'), d.tp + ' / ' + (d.tp + d.fn)) +
            tile(pct(d.false_positive_rate_pct), t('mFpr'), d.fp + ' / ' + (d.fp + d.tn), d.fp ? 'red' : '') +
            tile(H.money_conserved_scenarios + ' / ' + H.scenarios, t('mMoney'), 'FIFO + LIFO') +
            tile(perCaseS + ' s', t('mSpeed'), H.statements / H.scenarios < 20 ? '≈' + Math.round(H.statements / H.scenarios) + ' statements/case' : '') +
          '</div>' +
          '<section class="card panel"><h3>' + t('pocPipeline') + '</h3><ol class="steps">' +
            ['pocStep1', 'pocStep2', 'pocStep3', 'pocStep4', 'pocStep5'].map(k => '<li>' + esc(t(k)) + '</li>').join('') + '</ol></section>' +
        '</div>' +
        '<div class="poc-bottom">' +
          '<section class="card panel"><h3>' + t('byLayout') + '</h3><table class="tbl"><thead><tr><th>' + t('layout') + '</th><th>' + t('rowsOk') + '</th><th>%</th></tr></thead><tbody>' +
            Object.keys(H.parser_row_accuracy).map(k => { const v = H.parser_row_accuracy[k]; return '<tr><td>' + esc(LAYOUT_NAMES[k] || k) + '</td><td>' + v.ok + ' / ' + v.total + '</td><td>' + pct(v.pct) + '</td></tr>'; }).join('') +
          '</tbody></table></section>' +
          '<section class="card panel"><h3>' + t('confusion') + '</h3><div class="cm">' +
            '<div class="cm-c good"><b>' + d.tp + '</b>' + t('cmTp') + '</div><div class="cm-c bad"><b>' + d.fn + '</b>' + t('cmFn') + '</div>' +
            '<div class="cm-c bad"><b>' + d.fp + '</b>' + t('cmFp') + '</div><div class="cm-c good"><b>' + d.tn + '</b>' + t('cmTn') + '</div></div></section>' +
          '<section class="card panel poc-honest"><h3>' + t('honest') + '</h3><ul>' + errs + '</ul>' +
            '<h3>' + t('earlierRuns') + '</h3><ul class="muted"><li>' + esc(t('earlier101')) + '</li><li>' + esc(t('earlier201')) + '</li><li>' + esc(t('earlier301')) + '</li></ul></section>' +
        '</div>' +
      '</div>';
  }

  S.renderShell('poc', render);
  render();
})(typeof self !== 'undefined' ? self : this);
