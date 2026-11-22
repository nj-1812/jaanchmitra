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
    cashShort: { hi: 'नकद', en: 'Cash' },
    estShort: { hi: 'अनु.', en: 'Est.' },
    onScreenshot: { hi: 'स्क्रीनशॉट में', en: 'on screenshot' },
    siteLabel: { hi: 'साइट', en: 'site' },
    indicativeLoc: { hi: 'संकेतात्मक नेटवर्क स्थान', en: 'Indicative network location' },
    noteLowercase: { hi: 'तुलना से पहले UPI ID को छोटे अक्षरों में बदला गया। यह मज़बूत कड़ी है, पर व्यक्ति की पहचान का प्रमाण नहीं।', en: 'UPI IDs were lower-cased before comparing. A strong link, but not proof of a person\u2019s identity.' },
    noteDnsObserved: { hi: 'आज देखा गया DNS यह साबित नहीं करता कि डोमेन पहली बार आज इस IP पर गया।', en: 'DNS observed today does not prove the domain first pointed to this IP today.' },
    notePassive: { hi: 'सिर्फ़ सार्वजनिक (पैसिव) रिकॉर्ड — संदिग्ध सर्वर से कोई संपर्क नहीं। डेमो डेटा।', en: 'Passive public records only — no contact with the suspect server. Demo data.' },
    noteIpNotPerson: { hi: 'IP से सिर्फ़ नेटवर्क/होस्टिंग कंपनी पता चलती है, व्यक्ति नहीं। उपयोगकर्ता की जानकारी केवल कानूनी प्रक्रिया से।', en: 'An IP identifies a network/host company, not a person. User details only through legal process.' },
    noteChakshu: { hi: 'Chakshu (sancharsaathi.gov.in/sfc) पर फ़ोन नंबर की सूचना दी जा सकती है।', en: 'The phone number can be reported on Chakshu (sancharsaathi.gov.in/sfc).' },
    langLabel: { hi: 'भाषा', en: 'Language' },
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


  // Hinglish: Hindi in Roman script with everyday English terms, as many officers write it.
  const HL = {
    appName: 'JaanchMitra', appSub: 'Money-trail aur digital infrastructure jaanch',
    protoTag: 'Prototype · R4C Hackathon PS05 · Synthetic (demo) data',
    helplines: 'Financial cyber fraud: 1930 · Emergency: 112', langToggle: 'Hinglish', langLabel: 'Bhasha',
    navDashboard: 'Dashboard', navComplaint: '1 Shikayat', navStatements: '2 Bank Statements', navTrail: '3 Money Trail',
    navWebsite: '4 Website aur Numbers', navReport: '5 Report aur Requests', nextBuild: 'agla step', caseLabel: 'Case',
    kpiLoss: 'Victim ka nuksaan', kpiTraceable: 'Anumanit traceable', kpiHops: 'Hops (charan)', kpiSuspected: 'Sandigdh accounts',
    kpiDomain: 'Sandigdh domain', kpiUnresolved: 'Unresolved', estimateNote: 'Analytical anumaan hai, recovery ki guarantee nahi',
    trailTitle: 'Money trail — layered view',
    caption: '{loss} victim se nikal kar {hops} steps mein {accounts} accounts tak pahuncha. Anumanit {est} abhi bhi traceable ({method}), {unres} unresolved.',
    openFullTrail: 'Poora money trail kholein →', keyFindings: 'Mukhya findings',
    findSuspected: '{n} sandigdh mule accounts', findMatch: 'Website ka UPI ID = A/c {acct} ka VPA',
    findMatchSub: '{vpa} · strong link · source: screenshot + statement', findUnresolved: '{amt} A/c {acct} ko gaya — statement uplabdh nahi',
    viewAll: 'Sab dekhein →', actions: 'Agle suggested kadam', actionsNote: 'Faisla officer ka. Kuch bhi apne-aap nahi bheja jaata.',
    actHold: 'A/c {acct} par hold request taiyaar karein (anumanit {amt}, {method})', actStatement: '{bank} se A/c {acct} ka statement maangne ka draft',
    actCertIn: 'Phishing domain {domain} ki report CERT-In ko (incident@cert-in.org.in)', moreSteps: 'aur kadam — Requests page par →',
    draftNext: 'Draft page: agla step', timelineTitle: 'Timeline (financial + digital)',
    evDomainCreated: 'Domain register hua', evCertValidFrom: 'Certificate valid from', evVictimPayment: 'Victim ne payment kiya',
    evTransfer: 'Aage transfer', evCashOut: 'Cash nikala gaya', evDnsObserved: 'DNS dekha gaya (observation, event nahi)',
    evUnresolved: 'Unresolved transfer', observed: 'dekha gaya',
    roleVictim: 'Victim', roleMule: 'Sandigdh mule', roleOnTrail: 'Trail par account', roleCashout: 'Cash-out account', roleUnresolved: 'Statement uplabdh nahi',
    linkConfirmed: 'Pakka (confirmed)', linkProbable: 'Sambhavit (probable)', linkUnresolved: 'Unresolved', linkStrong: 'Strong', linkWeak: 'Kamzor (weak)',
    reasonRrnInBoth: 'Wahi reference number (RRN) dono bank statements mein', reasonAmountAndTime: 'Same amount, {sec} second ke andar; receiver row mein RRN nahi',
    reasonNoReceiverStatement: 'Receiver account ka statement uplabdh nahi',
    bandLow: 'Kam', bandMedium: 'Madhyam', bandHigh: 'Uchch', bandCritical: 'Gambhir',
    R1: 'Tez aana-jaana', R2: 'Pass-through', R3: 'Account khaali', R4: 'Poore hazaar ki rakam', R5: 'Victim se juda', R6: 'Turant cash nikasi',
    R1why: '{in} aaya aur {min} minute mein {out} aage bhej diya', R2why: 'Jitna aaya lagbhag utna hi nikla (ratio {ratio})',
    R3why: 'Account khaali: peak {peak} se ghat kar {closing}', R4why: '{total} mein se {round} transactions poore hazaar mein',
    R5why: 'Victim ke paise ki trail mein hop {level} par', R6why: 'Paisa aane ke {min} minute mein {amount} cash nikala',
    reqTitle: 'Request drafts', reqDraftsList: 'Drafts', reqTypeBankHold: 'Bank: hold par vichar + records', reqTypeBankStatement: 'Bank: statement aur KYC',
    reqTypeRegistrar: 'Registrar: domain records', reqTypeHost: 'Hosting: server records', officer: 'Jaari karne wale officer',
    officerName: 'Naam', officerDesignation: 'Pad (designation)', deadlineLabel: 'Jawab ki antim tithi', provisionLabel: 'Maine legal provision check kar liya hai',
    sourcePortLabel: 'Source port (CGNAT ke liye zaroori)', print: 'Print / PDF save karein',
    letterLangNote: 'Letter English mein draft hai (bank/company ke liye). Kuch bhi bheja nahi jaata.',
    checkerTitle: 'Completeness check', complete: 'Poora', incomplete: 'Adhoora', missingN: '{n} kami',
    chk_caseRef: 'FIR / NCRP reference', chk_recipient: 'Recipient', chk_recipientContact: 'Recipient contact (public na ho to officer bharein)',
    chk_identifiers: 'Sahi identifiers (account, IFSC, RRN, domain, IP)', chk_timeZone: 'Har time ke saath time zone', chk_records: 'Maange gaye records',
    chk_provision: 'Legal provision verify kiya', chk_deadline: 'Jawab ki antim tithi', chk_officerName: 'Officer ka naam', chk_officerDesignation: 'Officer ka pad',
    chk_cgnatPort: 'Shared IP (CGNAT): source port + exact time', routing: 'Kise bhejein — kaise tay hua', routedBy: '{input} se {by} dwara tay',
    contactSource: 'Contact ka source', cgnatNo: 'IP type: {type} — shared carrier IP nahi, port zaroori nahi',
    cgnatYes: 'Shared carrier IP — source port aur exact time (time zone ke saath) zaroori', officerDecides: 'Officer check karke, sign karke, sahi channel se khud jaari karenge.',
    reportTab: 'Case report', viewLabel: 'View', viewLayered: 'Layered graph (default)', viewRelationship: 'Relationship graph', viewSankey: 'Sankey flow',
    viewTimeline: 'Timeline aur replay', method: 'Allocation method', filterHops: 'Hop level', filterLinks: 'Link ka type', search: 'Account / VPA / RRN khojein',
    reset: 'Reset', detailsTitle: 'Details', detailsHint: 'Kisi account ya arrow par click karein — uska kaaran aur saboot yahan dikhega.',
    bank: 'Bank', hop: 'Hop', risk: 'Risk', observedBalance: 'Statement mein balance', victimAttributed: 'Victim ka aaya paisa', estTraceable: 'Anumanit traceable',
    whyFlagged: 'Kyon flag hua', noRules: 'Koi rule laagu nahi hua', evidence: 'Saboot', amount: 'Rakam', time: 'Samay', rail: 'Rail', linkClass: 'Link',
    senderRow: 'Bhejne wale ka statement', receiverRow: 'Paane wale ka statement', notAvailable: 'uplabdh nahi', victimShare: 'Ismein victim ka paisa',
    page: 'p.', row: 'row', legend: 'Legend', nodeWebsite: 'Website saboot', nodeDomain: 'Sandigdh domain', nodeIp: 'IP (sanketik)',
    relCaption: 'Website par dikha UPI ID usi VPA se match karta hai jisne victim ka paisa liya. IP/hosting sirf sanket hai, pehchaan nahi.',
    unresolvedNext: 'Agla kadam: {bank} se is account ka statement maangein (Requests page par draft)', back: '← Dashboard',
    cashShort: 'Cash', estShort: 'Anu.', onScreenshot: 'screenshot mein', siteLabel: 'site', indicativeLoc: 'Sanketik network location',
    noteLowercase: 'Compare karne se pehle UPI ID ko small letters mein badla gaya. Yeh strong link hai, par kisi vyakti ki pehchaan ka saboot nahi.',
    noteDnsObserved: 'Aaj dekha gaya DNS yeh saabit nahi karta ki domain pehli baar aaj is IP par gaya.',
    notePassive: 'Sirf public (passive) records — sandigdh server se koi sampark nahi. Demo data.',
    noteIpNotPerson: 'IP se sirf network/hosting company pata chalti hai, vyakti nahi. User ki jaankari sirf kanooni prakriya se.',
    noteChakshu: 'Phone number ki report Chakshu (sancharsaathi.gov.in/sfc) par ki ja sakti hai.'
  };
  Object.keys(HL).forEach(k => { if (STR[k]) STR[k].hl = HL[k]; });
  const JARGON_HL = {
    RRN: 'RRN/UTR: bank transfer ka reference number. Dono banks ke statement mein same number ho to link pakka hota hai.',
    VPA: 'VPA: UPI ID, jaise name@bank, jo kisi bank account se juda hota hai.',
    IFSC: 'IFSC: 11 character ka bank branch code.',
    ASN: 'ASN: network chalane wali company ka number (jaise hosting company). Yeh vyakti ki pehchaan nahi hai.',
    RDAP: 'RDAP: domain registration ki public jaankari (registrar, dates).',
    CT: 'CT log: SSL certificates ka public record.',
    DNS: 'DNS: domain kis IP par chal raha hai — jis samay dekha gaya.'
  };
  Object.keys(JARGON_HL).forEach(k => { JARGON[k].hl = JARGON_HL[k]; });

  const LANGS = ['en', 'hi', 'hl'];
  let lang = 'hi';
  try { const saved = localStorage.getItem('jm-lang'); if (LANGS.indexOf(saved) !== -1) lang = saved; } catch (e) { /* storage unavailable */ }

  function t(key, params) {
    const entry = STR[key];
    let s = entry ? (entry[lang] || entry.en) : key;
    if (params) Object.keys(params).forEach(k => { s = s.split('{' + k + '}').join(params[k]); });
    return s;
  }
  function pick(obj) { return obj && typeof obj === 'object' ? (obj[lang] || obj.en) : obj; }
  function htmlLang() { return lang === 'hl' ? 'hi-Latn' : lang; }
  function jargon(key) { return JARGON[key] ? (JARGON[key][lang] || JARGON[key].en) : ''; }
  function getLang() { return lang; }
  function setLang(l) {
    if (LANGS.indexOf(l) === -1) return;
    lang = l;
    try { localStorage.setItem('jm-lang', l); } catch (e) { /* ignore */ }
    if (typeof document !== 'undefined') document.documentElement.lang = htmlLang();
  }
  function applyStatic(rootEl) {
    (rootEl || document).querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
    (rootEl || document).querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-placeholder')); });
    (rootEl || document).querySelectorAll('[data-jargon]').forEach(el => { el.title = jargon(el.getAttribute('data-jargon')); });
  }

  root.JMI18N = { t, pick, jargon, getLang, setLang, applyStatic, htmlLang, LANGS, _STR: STR, _JARGON: JARGON };
  if (typeof module === 'object' && module.exports) module.exports = root.JMI18N;
})(typeof self !== 'undefined' ? self : this);
