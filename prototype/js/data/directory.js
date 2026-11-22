/*
 * FICTIONAL routing directory for the demo.
 * In a real deployment: IFSC -> bank from the public IFSC dataset; UPI handle -> bank from a maintained,
 * verified table; nodal-officer contacts from an editable directory with source notes.
 * Contacts that are not public stay as placeholders — never invented.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.JM_DIRECTORY = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    ifscPrefix: { BANKA: 'Bank A', BANKB: 'Bank B', BANKC: 'Bank C', BANKD: 'Bank D', BANKE: 'Bank E' },
    upiHandle: { banka: 'Bank A', bankb: 'Bank B', bankc: 'Bank C', bankd: 'Bank D', banke: 'Bank E' },
    nodal: {
      'Bank A': { contact: 'nodal.cyber@bank-a.example', source: 'Demo directory' },
      'Bank B': { contact: 'nodal.cyber@bank-b.example', source: 'Demo directory' },
      'Bank C': { contact: null, source: 'Not public — officer to fill' },
      'Bank D': { contact: 'nodal.cyber@bank-d.example', source: 'Demo directory' },
      'Bank E': { contact: 'nodal.cyber@bank-e.example', source: 'Demo directory' }
    },
    // Carrier ASNs whose IPs are typically shared by many subscribers (CGNAT). Fictional numbers.
    carrierAsns: ['AS64510', 'AS64511'],
    verifiedOn: '2026-11-21'
  };
});
