/* Fixed Hindi / English strings (no machine translation at runtime). Hindi is the default. */
(function (root) {
  const STR = {
    appName: { hi: 'जांच-मित्र', en: 'JaanchMitra' },
    appSub: { hi: 'मनी-ट्रेल और डिजिटल इन्फ्रास्ट्रक्चर जांच', en: 'Money-trail & digital infrastructure investigation' },
    protoTag: { hi: 'प्रोटोटाइप · R4C हैकाथॉन PS05 · कृत्रिम (डेमो) डेटा', en: 'Prototype · R4C Hackathon PS05 · Synthetic data' },
    helplines: { hi: 'वित्तीय साइबर धोखाधड़ी: 1930 · आपात: 112', en: 'Financial cyber fraud: 1930 · Emergency: 112' },
    langToggle: { hi: 'English', en: 'हिंदी' },
    navDashboard: { hi: 'डैशबोर्ड', en: 'Dashboard' },
    navComplaint: { hi: '1 शिकायत', en: '1 Complaint' },
    navStatements: { hi: '2 बैंक स्टेटमेंट', en: '2 Statements' },
    navTrail: { hi: '3 मनी ट्रेल', en: '3 Money Trail' },
    navWebsite: { hi: '4 वेबसाइट और नंबर', en: '4 Website & Numbers' },
    navReport: { hi: '5 रिपोर्ट और अनुरोध', en: '5 Report & Requests' },
    nextBuild: { hi: 'अगला चरण', en: 'next build' },
    caseLabel: { hi: 'केस', en: 'Case' },

    kpiLoss: { hi: 'पीड़ित का नुकसान', en: 'Victim loss' },
    kpiTraceable: { hi: 'अनुमानित ट्रेस योग्य', en: 'Est. traceable' },
    kpiHops: { hi: 'चरण (हॉप)', en: 'Hops' },
    kpiSuspected: { hi: 'संदिग्ध खाते', en: 'Suspected accounts' },
    kpiDomain: { hi: 'संदिग्ध डोमेन', en: 'Suspected domain' },
    kpiUnresolved: { hi: 'अनसुलझा', en: 'Unresolved' },
    estimateNote: { hi: 'विश्लेषणात्मक अनुमान, वसूली की गारंटी नहीं', en: 'Analytical estimate, not a recovery guarantee' },

    trailTitle: { hi: 'मनी ट्रेल — चरणबद्ध दृश्य', en: 'Money trail — layered view' },
    caption: {
      hi: '{loss} पीड़ित से निकलकर {hops} चरणों में {accounts} खातों तक पहुँचा। अनुमानित {est} अभी भी ट्रेस योग्य ({method}), {unres} अनसुलझा।',
      en: '{loss} left the victim and reached {accounts} accounts in {hops} steps. Est. {est} still traceable ({method}); {unres} unresolved.'
    },
    openFullTrail: { hi: 'पूरा मनी ट्रेल खोलें →', en: 'Open full money trail →' },

    keyFindings: { hi: 'मुख्य निष्कर्ष', en: 'Key findings' },
    findSuspected: { hi: '{n} संदिग्ध म्यूल खाते', en: '{n} suspected mule accounts' },
    findMatch: { hi: 'वेबसाइट का UPI ID = खाता {acct} का VPA', en: 'Website UPI ID = VPA of A/c {acct}' },
    findMatchSub: { hi: '{vpa} · मज़बूत कड़ी · स्रोत: स्क्रीनशॉट + स्टेटमेंट', en: '{vpa} · strong link · sources: screenshot + statement' },
    findUnresolved: { hi: '{amt} खाता {acct} को गया — स्टेटमेंट उपलब्ध नहीं', en: '{amt} went to A/c {acct} — statement missing' },
    viewAll: { hi: 'सभी देखें →', en: 'View all →' },

    actions: { hi: 'सुझाए गए अगले कदम', en: 'Recommended next steps' },
    actionsNote: { hi: 'अंतिम निर्णय जांच अधिकारी का। कुछ भी अपने-आप नहीं भेजा जाता।', en: 'The officer decides. Nothing is sent automatically.' },
    actHold: { hi: 'खाता {acct} पर होल्ड का अनुरोध तैयार करें (अनुमानित {amt}, {method})', en: 'Prepare hold request for A/c {acct} (est. {amt}, {method})' },
    actStatement: { hi: '{bank} से खाता {acct} का स्टेटमेंट मंगाने का ड्राफ्ट', en: 'Draft a statement request to {bank} for A/c {acct}' },
    actCertIn: { hi: 'फ़िशिंग डोमेन {domain} की सूचना CERT-In को (incident@cert-in.org.in)', en: 'Report phishing domain {domain} to CERT-In (incident@cert-in.org.in)' },
    moreSteps: { hi: 'और कदम — अनुरोध पेज पर →', en: 'more steps — on the Requests page →' },
    draftNext: { hi: 'ड्राफ्ट पेज: अगला चरण', en: 'Draft page: next build' },

    timelineTitle: { hi: 'घटनाक्रम (वित्तीय + डिजिटल)', en: 'Timeline (financial + digital)' },
    evDomainCreated: { hi: 'डोमेन पंजीकृत', en: 'Domain registered' },
    evCertValidFrom: { hi: 'SSL प्रमाणपत्र मान्य से', en: 'Certificate valid from' },
    evVictimPayment: { hi: 'पीड़ित ने भुगतान किया', en: 'Victim paid' },
    evTransfer: { hi: 'आगे ट्रांसफ़र', en: 'Transfer' },
    evCashOut: { hi: 'नकद निकासी', en: 'Cash withdrawal' },
    evDnsObserved: { hi: 'DNS देखा गया (अवलोकन, घटना नहीं)', en: 'DNS observed (observation, not event)' },
    evUnresolved: { hi: 'अनसुलझा ट्रांसफ़र', en: 'Unresolved transfer' },
    observed: { hi: 'अवलोकन', en: 'observed' },

    // Roles and classes
    roleVictim: { hi: 'पीड़ित', en: 'Victim' },
    roleMule: { hi: 'संदिग्ध म्यूल', en: 'Suspected mule' },
    roleOnTrail: { hi: 'ट्रेल पर खाता', en: 'On trail' },
    roleCashout: { hi: 'नकद निकासी खाता', en: 'Cash-out account' },
    roleUnresolved: { hi: 'स्टेटमेंट उपलब्ध नहीं', en: 'Statement missing' },
    linkConfirmed: { hi: 'पुष्ट', en: 'Confirmed' },
    linkProbable: { hi: 'संभावित', en: 'Probable' },
    linkUnresolved: { hi: 'अनसुलझा', en: 'Unresolved' },
    linkStrong: { hi: 'मज़बूत', en: 'Strong' },
    linkWeak: { hi: 'कमज़ोर', en: 'Weak' },
    reasonRrnInBoth: { hi: 'एक ही संदर्भ संख्या (RRN) दोनों बैंक स्टेटमेंट में', en: 'Same reference number (RRN) in both bank statements' },
    reasonAmountAndTime: { hi: 'राशि समान, समय {sec} सेकंड के अंदर; प्राप्तकर्ता की पंक्ति में RRN नहीं', en: 'Same amount within {sec} s; receiver row shows no RRN' },
    reasonNoReceiverStatement: { hi: 'प्राप्तकर्ता खाते का स्टेटमेंट उपलब्ध नहीं', en: "Receiver's statement not available" },
    bandLow: { hi: 'कम', en: 'Low' }, bandMedium: { hi: 'मध्यम', en: 'Medium' },
    bandHigh: { hi: 'उच्च', en: 'High' }, bandCritical: { hi: 'गंभीर', en: 'Critical' },

    // Rules
    R1: { hi: 'तेज़ आना-जाना', en: 'Rapid in-out' },
    R2: { hi: 'पास-थ्रू', en: 'Pass-through' },
    R3: { hi: 'खाता खाली', en: 'Balance drained' },
    R4: { hi: 'पूरे हज़ार की राशियाँ', en: 'Round figures' },
    R5: { hi: 'पीड़ित से जुड़ा', en: 'Victim-linked' },
    R6: { hi: 'तुरंत नकद निकासी', en: 'Quick cash-out' },
    R1why: { hi: '{in} आया और {min} मिनट में {out} आगे भेजा गया', en: '{in} came in and {out} went out within {min} minutes' },
    R2why: { hi: 'जितना आया लगभग उतना ही निकला (अनुपात {ratio})', en: 'Almost all money in went out (ratio {ratio})' },
    R3why: { hi: 'खाता खाली: अधिकतम {peak} से घटकर {closing}', en: 'Emptied: from a peak of {peak} down to {closing}' },
    R4why: { hi: '{total} में से {round} लेन-देन पूरे हज़ार में', en: '{round} of {total} transactions are exact thousands' },
    R5why: { hi: 'पीड़ित के पैसे की कड़ी में चरण {level} पर', en: "On the victim's money trail at hop {level}" },
    R6why: { hi: 'पैसा आने के {min} मिनट में {amount} नकद निकाला', en: '{amount} withdrawn in cash {min} minutes after money arrived' },

    // Requests page
    reqTitle: { hi: 'अनुरोध ड्राफ्ट', en: 'Request drafts' },
    reqDraftsList: { hi: 'ड्राफ्ट सूची', en: 'Drafts' },
    reqTypeBankHold: { hi: 'बैंक: होल्ड पर विचार + रिकॉर्ड', en: 'Bank: consider hold + records' },
    reqTypeBankStatement: { hi: 'बैंक: स्टेटमेंट और KYC', en: 'Bank: statement & KYC' },
    reqTypeRegistrar: { hi: 'रजिस्ट्रार: डोमेन रिकॉर्ड', en: 'Registrar: domain records' },
    reqTypeHost: { hi: 'होस्टिंग: सर्वर रिकॉर्ड', en: 'Host: server records' },
    officer: { hi: 'जारी करने वाले अधिकारी', en: 'Issuing officer' },
    officerName: { hi: 'नाम', en: 'Name' },
    officerDesignation: { hi: 'पद', en: 'Designation' },
    deadlineLabel: { hi: 'जवाब की अंतिम तिथि', en: 'Reply deadline' },
    provisionLabel: { hi: 'मैंने कानूनी प्रावधान की जाँच कर ली है', en: 'I have verified the legal provision' },
    sourcePortLabel: { hi: 'सोर्स पोर्ट (CGNAT हेतु अनिवार्य)', en: 'Source port (mandatory for CGNAT)' },
    print: { hi: 'प्रिंट / PDF सहेजें', en: 'Print / Save PDF' },
    letterLangNote: { hi: 'पत्र का मसौदा अंग्रेज़ी में (बैंक/कंपनी के लिए)। कुछ भी भेजा नहीं जाता।', en: 'Letter drafted in English for the bank/company. Nothing is sent.' },
    checkerTitle: { hi: 'पूर्णता जाँच', en: 'Completeness check' },
    complete: { hi: 'पूर्ण', en: 'Complete' },
    incomplete: { hi: 'अधूरा', en: 'Incomplete' },
    missingN: { hi: '{n} कमी', en: '{n} missing' },
    chk_caseRef: { hi: 'FIR / NCRP संदर्भ', en: 'FIR / NCRP reference' },
    chk_recipient: { hi: 'प्राप्तकर्ता', en: 'Recipient' },
    chk_recipientContact: { hi: 'प्राप्तकर्ता का संपर्क (सार्वजनिक न हो तो अधिकारी भरें)', en: 'Recipient contact (officer fills if not public)' },
    chk_identifiers: { hi: 'सटीक पहचानकर्ता (खाता, IFSC, RRN, डोमेन, IP)', en: 'Exact identifiers (account, IFSC, RRN, domain, IP)' },
    chk_timeZone: { hi: 'हर समय के साथ टाइम-ज़ोन', en: 'Time zone on every time' },
    chk_records: { hi: 'माँगे गए रिकॉर्ड', en: 'Records requested' },
    chk_provision: { hi: 'कानूनी प्रावधान सत्यापित', en: 'Legal provision verified' },
    chk_deadline: { hi: 'जवाब की अंतिम तिथि', en: 'Reply deadline' },
    chk_officerName: { hi: 'अधिकारी का नाम', en: 'Officer name' },
    chk_officerDesignation: { hi: 'अधिकारी का पद', en: 'Officer designation' },
    chk_cgnatPort: { hi: 'साझा IP (CGNAT): सोर्स पोर्ट + सटीक समय', en: 'Shared IP (CGNAT): source port + exact time' },
    routing: { hi: 'किसे भेजें — कैसे तय हुआ', en: 'How the recipient was chosen' },
    routedBy: { hi: '{input} से {by} द्वारा तय', en: 'Chosen by {by} from {input}' },
    contactSource: { hi: 'संपर्क का स्रोत', en: 'Contact source' },
    cgnatNo: { hi: 'IP प्रकार: {type} — साझा कैरियर IP नहीं, पोर्ट अनिवार्य नहीं', en: 'IP type: {type} — not a shared carrier IP, port not mandatory' },
    cgnatYes: { hi: 'साझा कैरियर IP — सोर्स पोर्ट और सटीक समय (टाइम-ज़ोन सहित) अनिवार्य', en: 'Shared carrier IP — source port and exact time with time zone are mandatory' },
    officerDecides: { hi: 'अधिकारी जाँचकर, हस्ताक्षर करके, उचित माध्यम से स्वयं जारी करेंगे।', en: 'The officer checks, signs and issues it through the proper channel.' },
    reportTab: { hi: 'केस रिपोर्ट', en: 'Case report' },
    // Money trail page
    viewLabel: { hi: 'दृश्य', en: 'View' },
    viewLayered: { hi: 'चरणबद्ध ग्राफ़ (डिफ़ॉल्ट)', en: 'Layered graph (default)' },
    viewRelationship: { hi: 'संबंध ग्राफ़', en: 'Relationship graph' },
    viewSankey: { hi: 'सैंकी प्रवाह', en: 'Sankey flow' },
    viewTimeline: { hi: 'समय-रेखा व रीप्ले', en: 'Timeline & replay' },
    method: { hi: 'आवंटन विधि', en: 'Allocation method' },
    filterHops: { hi: 'चरण (हॉप)', en: 'Hop level' },
    filterLinks: { hi: 'कड़ी का प्रकार', en: 'Link type' },
    search: { hi: 'खाता / VPA / RRN खोजें', en: 'Search account / VPA / RRN' },
    reset: { hi: 'रीसेट', en: 'Reset' },
    detailsTitle: { hi: 'विवरण', en: 'Details' },
    detailsHint: { hi: 'किसी खाते या तीर पर क्लिक करें — उसका कारण और सबूत यहाँ दिखेंगे।', en: 'Click an account or an arrow — its reason and evidence appear here.' },
    bank: { hi: 'बैंक', en: 'Bank' },
    hop: { hi: 'चरण', en: 'Hop' },
    risk: { hi: 'जोखिम', en: 'Risk' },
    observedBalance: { hi: 'स्टेटमेंट में शेष', en: 'Observed balance' },
    victimAttributed: { hi: 'पीड़ित का आया पैसा', en: 'Victim-attributed' },
    estTraceable: { hi: 'अनुमानित ट्रेस योग्य', en: 'Est. traceable' },
    whyFlagged: { hi: 'क्यों चिह्नित', en: 'Why flagged' },
    noRules: { hi: 'कोई नियम लागू नहीं हुआ', en: 'No rule fired' },
    evidence: { hi: 'सबूत', en: 'Evidence' },
    amount: { hi: 'राशि', en: 'Amount' },
    time: { hi: 'समय', en: 'Time' },
    rail: { hi: 'माध्यम', en: 'Rail' },
    linkClass: { hi: 'कड़ी', en: 'Link' },
    senderRow: { hi: 'भेजने वाले का स्टेटमेंट', en: 'Sender statement' },
    receiverRow: { hi: 'पाने वाले का स्टेटमेंट', en: 'Receiver statement' },
    notAvailable: { hi: 'उपलब्ध नहीं', en: 'not available' },
    victimShare: { hi: 'इसमें पीड़ित का पैसा', en: 'Victim money in it' },
    page: { hi: 'पृष्ठ', en: 'p.' },
    row: { hi: 'पंक्ति', en: 'row' },
    legend: { hi: 'संकेत', en: 'Legend' },
    nodeWebsite: { hi: 'वेबसाइट सबूत', en: 'Website evidence' },
    nodeDomain: { hi: 'संदिग्ध डोमेन', en: 'Suspected domain' },
    nodeIp: { hi: 'IP (संकेतात्मक)', en: 'IP (indicative)' },
    relCaption: { hi: 'वेबसाइट पर दिखा UPI ID उसी VPA से मिलता है जिसने पीड़ित का पैसा प्राप्त किया। IP/होस्टिंग सिर्फ़ संकेत है, पहचान नहीं।', en: 'The UPI ID shown on the website matches the VPA that received the victim money. IP/hosting is an indicator, not identity.' },
    unresolvedNext: { hi: 'अगला कदम: {bank} से इस खाते का स्टेटमेंट मंगाएँ (ड्राफ्ट — अगला चरण)', en: 'Next: request this account’s statement from {bank} (draft — next build)' },
    back: { hi: '← डैशबोर्ड', en: '← Dashboard' }
  };

  const JARGON = {
    RRN: { hi: 'RRN/UTR: हर बैंक ट्रांसफ़र की संदर्भ संख्या। दोनों बैंकों के स्टेटमेंट में एक ही नंबर हो तो कड़ी पुष्ट होती है।', en: 'RRN/UTR: the reference number of a bank transfer. The same number in both banks’ statements confirms the link.' },
    VPA: { hi: 'VPA: UPI ID, जैसे name@bank, जो किसी बैंक खाते से जुड़ा होता है।', en: 'VPA: a UPI ID such as name@bank, linked to a bank account.' },
    IFSC: { hi: 'IFSC: 11 अक्षरों का बैंक शाखा कोड।', en: 'IFSC: 11-character bank branch code.' },
    ASN: { hi: 'ASN: इंटरनेट नेटवर्क चलाने वाली कंपनी का नंबर (जैसे होस्टिंग कंपनी)। यह व्यक्ति की पहचान नहीं है।', en: 'ASN: the number of the company running a network (e.g. a host). It does not identify a person.' },
    RDAP: { hi: 'RDAP: डोमेन पंजीकरण की सार्वजनिक जानकारी (रजिस्ट्रार, तारीखें)।', en: 'RDAP: public domain registration data (registrar, dates).' },
    CT: { hi: 'CT लॉग: SSL प्रमाणपत्रों का सार्वजनिक रिकॉर्ड।', en: 'CT log: public record of SSL certificates.' },
    DNS: { hi: 'DNS: डोमेन किस IP पर चल रहा है — जिस समय देखा गया।', en: 'DNS: which IP a domain points to — at the time it was observed.' }
  };

  let lang = 'hi';
  try { const saved = localStorage.getItem('jm-lang'); if (saved === 'hi' || saved === 'en') lang = saved; } catch (e) { /* storage unavailable */ }

  function t(key, params) {
    const entry = STR[key];
    let s = entry ? (entry[lang] || entry.en) : key;
    if (params) Object.keys(params).forEach(k => { s = s.split('{' + k + '}').join(params[k]); });
    return s;
  }
  function pick(obj) { return obj && typeof obj === 'object' ? (obj[lang] || obj.en) : obj; }
  function jargon(key) { return JARGON[key] ? JARGON[key][lang] : ''; }
  function getLang() { return lang; }
  function setLang(l) {
    lang = l;
    try { localStorage.setItem('jm-lang', l); } catch (e) { /* ignore */ }
    document.documentElement.lang = l;
  }
  function applyStatic(rootEl) {
    (rootEl || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
    (rootEl || document).querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-placeholder')); });
    (rootEl || document).querySelectorAll('[data-jargon]').forEach(el => { el.title = jargon(el.getAttribute('data-jargon')); });
  }

  root.JMI18N = { t, pick, jargon, getLang, setLang, applyStatic };
})(typeof self !== 'undefined' ? self : this);
