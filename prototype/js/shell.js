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

  const LOGO = '<svg width="30" height="34" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 1 L28 6 V16 C28 25 22 31 15 33 C8 31 2 25 2 16 V6 Z" fill="#0f766e" stroke="#ccfbf1" stroke-width="1.5"/><path d="M9 17 L13.5 21.5 L21.5 12.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderShell(activePage, onLangChange) {
    const header = document.getElementById('app-header');
    header.innerHTML =
      '<div class="brand">' + LOGO + '<div><div class="brand-name">' + t('appName') + ' <span class="brand-alt">' + (root.JMI18N.getLang() === 'hi' ? 'JaanchMitra' : 'जांच-मित्र') + '</span></div>' +
      '<div class="brand-sub">' + t('appSub') + '</div></div></div>' +
      '<div class="proto-tag">' + t('protoTag') + '</div>' +
      '<div class="header-right"><span class="helpline" title="cybercrime.gov.in">' + t('helplines') + '</span>' +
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

  root.JMShell = { analyse, renderShell, accountRole, roleLabel, masked, esc };
})(typeof self !== 'undefined' ? self : this);
