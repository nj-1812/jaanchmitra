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
