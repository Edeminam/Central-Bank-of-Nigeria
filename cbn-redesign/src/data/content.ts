export const CBN_ORIGIN = 'https://www.cbn.gov.ng'

/** Turn a CBN relative document path into an absolute, URL-encoded link. */
export const cbnUrl = (path: string) =>
  /^https?:/i.test(path) ? path : CBN_ORIGIN + encodeURI(path.trim().startsWith('/') ? path.trim() : '/' + path.trim())

export type NavItem = { label: string; to: string; description?: string }

export const primaryNav: NavItem[] = [
  { label: 'About', to: '/about' },
  { label: 'The Naira', to: '/currency' },
  { label: 'Monetary Policy', to: '/monetary-policy' },
  { label: 'Data & Statistics', to: '/statistics' },
  { label: 'News & Documents', to: '/news' },
  { label: 'Contact', to: '/contact' },
]

export const mandate = [
  { title: 'Monetary & price stability', body: 'Set and carry out monetary policy that keeps prices stable and supports sustainable growth.' },
  { title: 'Issue legal tender', body: 'The sole issuer of Naira banknotes and coins under Section 2(b) of the CBN Act, 2007.' },
  { title: 'Safeguard external reserves', body: 'Hold and manage reserves to protect the international value of the Naira.' },
  { title: 'A sound financial system', body: 'License and supervise banks and other financial institutions under BOFIA 2020.' },
  { title: 'Banker to Government', body: 'Act as banker to the Federal Government and give it economic and financial advice.' },
]

/** The journey of Nigeria's currency, from colonial coinage to the digital Naira. */
export type JourneyEntry = { year: string; title: string; body: string; highlight?: boolean; artifact?: import('../components/Artifacts').ArtifactKind; artifactLabel?: string }

export const currencyJourney: JourneyEntry[] = [
  {
    year: 'Pre-1900',
    title: 'Cowries & manillas',
    body: 'Long before coins and notes, trade across the region ran on cowrie shells, brass manillas and other commodity currencies.',
    artifact: 'cowries',
    artifactLabel: 'Cowrie shells',
  },
  {
    year: '1912',
    title: 'West African Currency Board',
    body: 'Notes and coins of the West African Currency Board circulate across British West Africa, including Nigeria.',
    artifact: 'penny',
    artifactLabel: 'Holed West African penny',
  },
  {
    year: '1959',
    title: 'The Central Bank opens',
    body: 'Established by the CBN Act of 1958, the Bank opens on 1 July 1959 and issues the first Nigerian pound notes and coins.',
  },
  {
    year: '1968',
    title: 'Notes changed in wartime',
    body: 'New banknote designs are issued during the civil war to protect the integrity of the currency.',
    artifact: 'pound-note',
    artifactLabel: 'Nigerian pound note',
  },
  {
    year: '1973',
    title: 'Birth of the Naira',
    body: 'On 1 January 1973 Nigeria goes decimal. The Naira (₦) replaces the pound at ₦2 to £1, with 100 kobo to the Naira.',
    artifact: 'naira-note',
    artifactLabel: 'The first ₦1 note',
    highlight: true,
  },
  {
    year: '1977',
    title: 'The ₦20 note',
    body: 'The ₦20 note is introduced. It is the first Nigerian banknote to carry the portrait of a Nigerian, General Murtala Mohammed.',
  },
  {
    year: '1984',
    title: 'Colour change',
    body: 'Banknote colours are changed to curb currency trafficking and restore confidence in the Naira.',
  },
  {
    year: '1991–2005',
    title: 'Higher denominations',
    body: '50 kobo and ₦1 coins arrive in 1991, alongside the ₦50 note. The ₦100 (1999), ₦200 (2000), ₦500 (2001) and ₦1,000 (2005) notes are issued as the economy grows.',
    artifact: 'coins',
    artifactLabel: 'Kobo and Naira coins',
  },
  {
    year: '2007',
    title: 'Polymer arrives',
    body: 'The ₦20 note is reissued on polymer for durability, and ₦1 and ₦2 coins are introduced. ₦5, ₦10 and ₦50 follow on polymer.',
  },
  {
    year: '2014',
    title: 'Centenary ₦100',
    body: 'A commemorative ₦100 note marks 100 years of Nigeria’s amalgamation, with a QR code on the note.',
  },
  {
    year: '2021',
    title: 'The eNaira',
    body: 'On 25 October 2021 Nigeria launches the eNaira, a central bank digital currency issued by the CBN.',
    artifact: 'enaira',
    artifactLabel: 'The eNaira',
    highlight: true,
  },
  {
    year: '2022',
    title: 'Redesigned notes',
    body: 'Redesigned ₦200, ₦500 and ₦1,000 notes enter circulation in December 2022 with upgraded security features.',
  },
]

export type Banknote = {
  value: string
  words: string
  portrait: string
  material: 'Paper' | 'Polymer'
  since: string
  redesigned?: string
  image: string
  focus: string
  tone: string
}

/** Current banknotes. Images are details cropped from the CBN’s own banknote photograph. */
export const banknotes: Banknote[] = [
  { value: '₦1,000', words: 'One Thousand Naira', portrait: 'Aliyu Mai-Bornu & Clement Isong', material: 'Paper', since: '2005', redesigned: '2022', image: '/assets/notes/n1000.jpg', focus: '35% 40%', tone: '#3d6fd1' },
  { value: '₦500', words: 'Five Hundred Naira', portrait: 'Nnamdi Azikiwe', material: 'Paper', since: '2001', redesigned: '2022', image: '/assets/notes/n500.jpg', focus: '45% 30%', tone: '#007345' },
  { value: '₦200', words: 'Two Hundred Naira', portrait: 'Ahmadu Bello', material: 'Paper', since: '2000', redesigned: '2022', image: '/assets/notes/n200.jpg', focus: '30% 35%', tone: '#d04b5b' },
  { value: '₦100', words: 'One Hundred Naira', portrait: 'Obafemi Awolowo', material: 'Paper', since: '1999', image: '/assets/notes/n100.jpg', focus: '45% 35%', tone: '#9566c4' },
  { value: '₦50', words: 'Fifty Naira', portrait: 'Four Nigerians, a symbol of national unity', material: 'Polymer', since: '1991', image: '/assets/notes/n50.jpg', focus: '30% 35%', tone: '#6f8fae' },
  { value: '₦20', words: 'Twenty Naira', portrait: 'Murtala Mohammed', material: 'Polymer', since: '1977', image: '/assets/notes/n20.jpg', focus: '92% 55%', tone: '#005C37' },
  { value: '₦10', words: 'Ten Naira', portrait: 'Alvan Ikoku', material: 'Polymer', since: '1973', image: '/assets/notes/n10.jpg', focus: '55% 45%', tone: '#e0604f' },
  { value: '₦5', words: 'Five Naira', portrait: 'Abubakar Tafawa Balewa', material: 'Polymer', since: '1973', image: '/assets/notes/n5.jpg', focus: '55% 45%', tone: '#c99a4b' },
]

export const coins = ['50 kobo', '₦1', '₦2']

export const quickLinks = [
  { label: 'CBN Service Suite', href: 'https://servicesuite.cbn.gov.ng/', logo: 'CBN_SERVICE_SUITE.png' },
  { label: 'Statistics Database', href: 'https://statistics.cbn.gov.ng/shop', logo: 'statistics.png' },
  { label: 'Bank Verification Number', href: `${CBN_ORIGIN}/PaymentsSystem/BVN.html`, logo: 'bvn.png' },
  { label: 'Financial Inclusion', href: `${CBN_ORIGIN}/FinInc/`, logo: 'FinancialInclusion1.png' },
  { label: 'Financial Literacy', href: `${CBN_ORIGIN}/FinInc/FinLit/`, logo: 'financialliteracy.png' },
  { label: 'Development Finance', href: `${CBN_ORIGIN}/DFD/`, logo: 'dfd.png' },
  { label: 'Cashless Nigeria', href: `${CBN_ORIGIN}/Cashless/`, logo: 'Cashless1.png' },
  { label: 'CBN e-Library', href: 'https://library.cbn.gov.ng/elibrary/', logo: 'cbnelibrary.png' },
  { label: 'CBN Journal of Applied Statistics', href: 'https://dc.cbn.gov.ng/jas/', logo: 'jas.png' },
  { label: 'SabiMoney', href: 'https://www.sabimoni.org.ng/', logo: 'sabimoney.png' },
  { label: 'CBN Museum', href: `${CBN_ORIGIN}/museum/index.aspx`, logo: 'museuem.png' },
  { label: 'Report Gov.ng (PEBEC)', href: 'https://www.pebec.gov.ng/reportgov-ng', logo: 'reportgovng.png' },
]

export const mpcBriefings = [
  { title: '308th MPC press briefing', date: 'November 24, 2026', href: 'https://www.youtube.com/watch?v=QEpNs2OSibw', image: '/assets/308MPC.jpg' },
  { title: '307th MPC press briefing', date: 'September 22, 2026', href: 'https://youtu.be/eIBYTMWGFmo', image: '/assets/307MPC.jpg' },
  { title: '306th MPC press briefing', date: 'July 21, 2026', href: 'https://youtube.com/live/xx9XzK_OrMc', image: '/assets/306MPC.jpg' },
]

export const statisticsLinks: { group: string; items: { label: string; path: string }[] }[] = [
  {
    group: 'Rates',
    items: [
      { label: 'Money market indicators', path: '/rates/mnymktind.html' },
      { label: 'Inflation', path: '/rates/inflrates.html' },
      { label: 'Exchange rates', path: '/rates/ExchRateByCurrency.html' },
      { label: 'Monthly average exchange rates', path: '/rates/exrate.html' },
      { label: 'Inter-bank rates', path: '/rates/interbankrates.html' },
      { label: 'Nigerian Overnight Financing Rate', path: '/rates/NOF_Rates.html' },
      { label: 'Discount window', path: '/rates/DiscWindow.html' },
    ],
  },
  {
    group: 'Economy',
    items: [
      { label: 'Economic & macro indicators', path: '/rates/MacroIndicators.html' },
      { label: 'GDP (nominal)', path: '/rates/NominalGDP.html' },
      { label: 'GDP (real)', path: '/rates/RealGDP.html' },
      { label: 'Crude oil price', path: '/rates/crudeoil.html' },
      { label: 'Money & credit statistics', path: '/rates/mnycredit.html' },
      { label: 'Movement in foreign reserves', path: '/IntOps/Reserve.html' },
    ],
  },
  {
    group: 'Markets & the Bank',
    items: [
      { label: 'Government securities', path: '/rates/GovtSecurities.html' },
      { label: 'Financial data', path: '/rates/FinancialData.html' },
      { label: 'Statement of assets & liabilities', path: '/rates/Assets.html' },
      { label: 'International payments', path: '/IntOps/payments.html' },
      { label: 'Statistical bulletins', path: '/documents/Statbulletin.html' },
      { label: 'Purchasing Managers’ Index', path: '/documents/PurchManIndex.html' },
    ],
  },
]

export const documentSections = [
  { label: 'Publications', path: '/Documents/publications.html' },
  { label: 'Speeches', path: '/Documents/speeches.html' },
  { label: 'Press releases', path: '/Documents/PressReleases.html' },
  { label: 'Circulars', path: '/Documents/circulars.html' },
  { label: 'Notices', path: '/Documents/Notices.html' },
  { label: 'Monetary policy', path: '/Documents/MonetaryPolicy.html' },
  { label: 'Development finance', path: '/Documents/DevelopmentFinance.html' },
  { label: 'Consumer protection', path: '/Documents/ConsumerProtection.html' },
]

export const contact = {
  address: ['Central Bank of Nigeria', 'Plot 33, Abubakar Tafawa Balewa Way', 'Central Business District, Cadastral Zone', 'Abuja, Federal Capital Territory'],
  phone: '0700 225 5226',
  email: 'contactcbn@cbn.gov.ng',
  social: [
    { label: 'X (Twitter)', href: 'https://x.com/cenbank' },
    { label: 'Facebook', href: 'https://www.facebook.com/centralbankofnigeria' },
    { label: 'Instagram', href: 'https://www.instagram.com/centralbankng' },
    { label: 'YouTube', href: 'https://www.youtube.com/@centralbankofnigeria' },
    { label: 'Flickr', href: 'http://www.flickr.com/photos/78609336@N02/' },
  ],
}
