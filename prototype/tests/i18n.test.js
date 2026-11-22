const test = require('node:test');
const assert = require('node:assert/strict');
global.self = global; // i18n.js attaches to self in the browser
const I = require('../js/i18n.js');
const data = require('../js/data/case-data.js');

test('every interface string exists in English, Hindi and Hinglish', () => {
  const missing = [];
  Object.keys(I._STR).forEach(k => ['en', 'hi', 'hl'].forEach(l => { if (!I._STR[k][l]) missing.push(k + ':' + l); }));
  Object.keys(I._JARGON).forEach(k => ['en', 'hi', 'hl'].forEach(l => { if (!I._JARGON[k][l]) missing.push('jargon ' + k + ':' + l); }));
  assert.deepEqual(missing, []);
});

test('placeholders are the same in every language', () => {
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(',');
  Object.keys(I._STR).forEach(k => {
    const e = ph(I._STR[k].en);
    assert.equal(ph(I._STR[k].hi), e, k + ' hi');
    assert.equal(ph(I._STR[k].hl), e, k + ' hl');
  });
});

test('case text shown on screen has all three languages', () => {
  ['title', 'station', 'status', 'summary'].forEach(f => ['en', 'hi', 'hl'].forEach(l => assert.ok(data.case[f][l], f + ':' + l)));
});

test('switching language changes output and ignores unknown codes', () => {
  I.setLang('hl'); assert.equal(I.t('kpiLoss'), 'Victim ka nuksaan');
  I.setLang('en'); assert.equal(I.t('kpiLoss'), 'Victim loss');
  I.setLang('xx'); assert.equal(I.getLang(), 'en');
  I.setLang('hi'); assert.equal(I.htmlLang(), 'hi');
  I.setLang('hl'); assert.equal(I.htmlLang(), 'hi-Latn');
});

test('helplines are real actions: tel: digits or https official .gov.in sites', () => {
  const H = require('../js/data/helplines.js');
  const want = { '1930': ['tel:1930', 'https://cybercrime.gov.in/'], chakshu: ['https://sancharsaathi.gov.in/sfc/'], ceir: ['https://www.ceir.gov.in/'],
    rbi: ['tel:14448', 'https://cms.rbi.org.in/'], '112': ['tel:112'] };
  H.list.forEach(h => {
    const got = h.actions.map(a => a.kind === 'tel' ? 'tel:' + a.value : a.url);
    assert.deepEqual(got, want[h.id], h.id);
    h.actions.forEach(a => {
      if (a.kind === 'tel') assert.match(a.value, /^\d{3,5}$/);
      else assert.match(a.url, /^https:\/\/([a-z0-9-]+\.)*(gov\.in|org\.in)\//);
    });
    ['en', 'hi', 'hl'].forEach(l => assert.ok(I._STR[h.desc][l], h.desc + ':' + l));
  });
});
