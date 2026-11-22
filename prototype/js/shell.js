/* Shared page shell: header, navigation, language toggle, and the one shared analysis of the case. */
(function (root) {
  const { t } = root.JMI18N;

  // One analysis of the case, shared by every page and view (same data everywhere).
  function analyse() {
    const data = root.JM_CASE;
    const trail = root.JM.buildTrail(data);
    const alloc = { FIFO: root.JM.allocate(data, trail, 'FIFO'), LIFO: root.JM.allocate(data, trail, 'LIFO') };
    const rulesList = root.JM.evaluateAll(data, trail);
    const rules = {}; rulesList.forEach(r => { rules[r.account] = r; });
    const match = root.JM.crossTrailMatches(data);
    const timeline = root.JM.buildTimeline(data, trail);
    return { data, trail, alloc, rules, rulesList, match, timeline };
  }

  function accountRole(A, id) {
    const base = root.JM.trailRole(A.trail, id);
    if (base === 'onTrail' && A.rules[id] && A.rules[id].suspected) return 'mule';
    return base;
  }
  function roleLabel(role) {
    return t({ victim: 'roleVictim', mule: 'roleMule', onTrail: 'roleOnTrail', cashout: 'roleCashout', unresolved: 'roleUnresolved' }[role] || 'roleOnTrail');
  }
  function masked(A, id) { return A.trail.accountsById[id].masked; }

  // Three interface languages; each button is labelled in its own language.
  const LANG_OPTS = [{ code: 'en', label: 'English', htmlLang: 'en' }, { code: 'hi', label: 'हिंदी', htmlLang: 'hi' }, { code: 'hl', label: 'Hinglish', htmlLang: 'hi-Latn' }];

  const NAV = [
    { key: 'navDashboard', href: 'index.html', page: 'dashboard' },
    { key: 'navComplaint', href: 'complaint.html', page: 'complaint' },
    { key: 'navStatements', href: 'statements.html', page: 'statements' },
    { key: 'navTrail', href: 'money-trail.html', page: 'trail' },
    { key: 'navWebsite', href: 'website.html', page: 'website' },
    { key: 'navReport', href: 'requests.html', page: 'report' }
  ];

  // Original JaanchMitra crest (not an official or government emblem). Large version: assets/jaanchmitra-crest.svg
  const LOGO = '<svg width="44" height="44" viewBox="0 0 120 120" role="img" aria-label="JaanchMitra crest"><circle cx="60" cy="60" r="57" fill="#0b1f3a" stroke="#c9a227" stroke-width="3"/><circle cx="60" cy="60" r="44" fill="#102a4c" stroke="#c9a227" stroke-width="1.2"/><path d="M60 24 L85 33 V57 C85 75 74 88 60 95 C46 88 35 75 35 57 V33 Z" fill="#0f766e" stroke="#ccfbf1" stroke-width="1.6"/><g stroke="#ffffff" stroke-linecap="round" fill="none"><circle cx="57" cy="55" r="13" stroke-width="3"/><path d="M66.5 64.5 L77 75" stroke-width="5"/><path d="M50 58 L56 49 L64 56" stroke-width="1.6"/></g><g fill="#ffffff"><circle cx="50" cy="58" r="2.4"/><circle cx="56" cy="49" r="2.4"/><circle cx="64" cy="56" r="2.4"/></g><g fill="#c9a227"><circle cx="60" cy="16" r="1.6"/><circle cx="60" cy="104" r="1.6"/><circle cx="16" cy="60" r="1.6"/><circle cx="104" cy="60" r="1.6"/></g></svg>';

  function renderShell(activePage, onLangChange) {
    const header = document.getElementById('app-header');
    header.innerHTML =
      '<div class="brand">' + LOGO + '<div><div class="brand-name">' + t('appName') + ' <span class="brand-alt">' + (root.JMI18N.getLang() === 'hi' ? 'JaanchMitra' : 'जांच-मित्र') + '</span></div>' +
      '<div class="brand-sub">' + t('appSub') + '</div></div></div>' +
      '<div class="proto-tag">' + t('protoTag') + '</div>' +
      '<div class="header-right"><span class="helpline">' + t('hlFraud') + ' <a href="tel:1930" aria-label="' + esc(t('hlCallAria', { n: '1930' })) + '">1930</a> · ' +
        t('hlEmergency') + ' <a href="tel:112" aria-label="' + esc(t('hlCallAria', { n: '112' })) + '">112</a></span>' +
      '<div class="lang-seg" role="group" aria-label="' + t('langLabel') + ' / Language">' +
        LANG_OPTS.map(o => '<button type="button" data-lang="' + o.code + '" lang="' + o.htmlLang + '" aria-pressed="' + (root.JMI18N.getLang() === o.code) + '"' +
          (root.JMI18N.getLang() === o.code ? ' class="on"' : '') + '>' + o.label + '</button>').join('') + '</div></div>';

    const nav = document.getElementById('app-nav');
    nav.innerHTML = NAV.map(n => {
      if (!n.href) return '<span class="nav-item disabled" aria-disabled="true" title="' + t('nextBuild') + '">' + t(n.key) + ' <small>' + t('nextBuild') + '</small></span>';
      return '<a class="nav-item' + (n.page === activePage ? ' active' : '') + '" href="' + n.href + '"' + (n.page === activePage ? ' aria-current="page"' : '') + '>' + t(n.key) + '</a>';
    }).join('');

    header.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
      if (b.getAttribute('data-lang') === root.JMI18N.getLang()) return;
      root.JMI18N.setLang(b.getAttribute('data-lang'));
      renderShell(activePage, onLangChange);
      root.JMI18N.applyStatic();
      onLangChange();
    });
    document.documentElement.lang = root.JMI18N.htmlLang();
  }

  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }


  // Shared wording (money-trail page and case report use the same sentences).
  function linkLabel(c) { return t({ confirmed: 'linkConfirmed', probable: 'linkProbable', unresolved: 'linkUnresolved', strong: 'linkStrong', infra: 'linkWeak' }[c] || c); }
  function ruleWhy(h) {
    const F = root.JM; const p = Object.assign({}, h.params);
    ['in', 'out', 'amount', 'peak', 'closing'].forEach(k => { if (p[k] !== undefined) p[k] = F.formatINR(p[k]); });
    if (p.amountIn !== undefined) { p.in = F.formatINR(h.params.amountIn); p.out = F.formatINR(h.params.amountOut); }
    if (p.minutes !== undefined) p.min = p.minutes;
    return t(h.rule + 'why', p);
  }
  function eventText(A, e) {
    const F = root.JM; const m = id => esc(masked(A, id));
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

  // Helplines with real actions: tel: opens the dialler (the person places the call); sites open in a new tab.
  function helplinesHtml() {
    const H = root.JM_HELPLINES; if (!H) return '';
    const d = H.checkedOn.split('-').reverse().join('-');
    return '<ul class="hl-list">' + H.list.map(h => '<li class="hl' + (h.urgent ? ' urgent' : '') + '"><div class="hl-text"><b>' + esc(h.name) + '</b><span>' + esc(t(h.desc)) + '</span></div>' +
      '<div class="hl-acts">' + h.actions.map(a => a.kind === 'tel'
        ? '<a class="btn hl-call" href="tel:' + esc(a.value) + '" aria-label="' + esc(t('hlCallAria', { n: a.value })) + '"><span aria-hidden="true">📞</span> ' + esc(t('hlCall', { n: a.value })) + '</a>'
        : '<a class="btn hl-web" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(t('hlOpenAria', { site: a.label })) + '">' + esc(a.label) + ' <span aria-hidden="true">↗</span></a>').join('') + '</div></li>').join('') + '</ul>' +
      '<div class="small muted">' + esc(t('hlChecked', { d })) + '</div>';
  }
  root.JMShell = { analyse, renderShell, accountRole, roleLabel, masked, esc, linkLabel, ruleWhy, eventText, helplinesHtml };
})(typeof self !== 'undefined' ? self : this);
