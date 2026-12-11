/**
 * Main navigation, mirroring the structure and labels of the menu on www.cbn.gov.ng
 * (its /header.html). Pages this site has are linked internally (`to`); every other
 * page links to its existing address on cbn.gov.ng (`href`, a CBN path).
 */
import { byCbnPath } from '../content'

export type NavLeaf = { label: string; to?: string; href?: string }
export type NavGroup = { title: string; to?: string; href?: string; items: NavLeaf[] }
export type NavFeature =
  | { kind: 'image'; image: string; title: string; text: string; to: string }
  | { kind: 'rate'; title: string; text: string; to: string }
  | { kind: 'help'; title: string; text: string; to: string }
export type NavSection = {
  key: string
  label: string
  intro: string
  landing?: { label: string; to?: string; href?: string }
  /** The largest group, shown in two columns. */
  primary: NavGroup
  /** Smaller groups, flowed into the remaining columns. */
  secondary: NavGroup[]
  feature: NavFeature
  /** Internal routes that make this section "active". */
  match: string[]
}
export type TopLink = { key: string; label: string; to: string }
export type TopItem = ({ type: 'link' } & TopLink) | ({ type: 'menu' } & NavSection)

export const mainNav: TopItem[] = [
  { type: 'link', key: 'home', label: 'Home', to: '/' },
  {
    type: 'menu',
    key: 'about',
    label: 'About Us',
    intro: 'Who we are, how the Bank is governed, and how to reach us.',
    landing: { label: 'About the Bank', to: '/about' },
    match: ['/about', '/contact'],
    feature: { kind: 'image', image: '/assets/about/cbn-hq-800.jpg', title: 'Our mandate & leadership', text: 'From the CBN Act of 1958 to the Bank today.', to: '/about' },
    primary: {
      title: 'About Us',
      to: '/about',
      items: [
        { label: 'Mandate', to: '/about' },
        { label: 'Reforms & Initiatives', href: '/AboutCBN/Reforms.html' },
        { label: 'History', href: '/AboutCBN/History.html' },
        { label: 'Mission, Vision & Core Values', href: '/AboutCBN/Mission.html' },
        { label: 'Organogram', href: '/AboutCBN/Organogram.html' },
        { label: 'The Board', href: '/AboutCBN/TheList.html' },
        { label: 'Directorates & Departments', href: '/AboutCBN/Departments.html' },
        { label: 'Departmental Directors', href: '/AboutCBN/TheListDirectors.html' },
        { label: 'Branches', href: '/AboutCBN/Branches.html' },
        { label: 'International Training Institute', href: '/AboutCBN/ITI.html' },
        { label: 'Past Governors', href: '/AboutCBN/AllGovernors.html' },
        { label: 'Freedom of Information Office', href: '/FOI/' },
        { label: 'The CBN Service Charter', href: '/AboutCBN/Charter.html' },
        { label: 'Our Information Security Policy', href: '/Out/2024/CCD/INFORMATION SECURITY POLICY_240507_132422 (1).pdf' },
        { label: 'CBN Act 2007 (Audio Version)', href: '/Audios/cbnact/playcbnact.html' },
      ],
    },
    secondary: [
      {
        title: 'Freedom of Information',
        href: '/FOI/',
        items: [
          { label: 'FOI Office', href: '/FOI/' },
          { label: 'FOI Act', href: '/FOI/Freedom Of Information Act.pdf' },
          { label: 'Service Charter on FOI Act', href: '/FOI/Service Charter on FOIA.pdf' },
          { label: 'FAQ on FOI Office', href: '/FOI/FAQonFOIOffice.html' },
        ],
      },
      {
        title: 'Help & Contact',
        items: [
          { label: 'Contact Us', to: '/contact' },
          { label: 'Educational Resources', href: '/educational.html' },
          { label: 'Frequently Asked Questions (FAQs)', href: '/FAQS/' },
          { label: 'Site Map', href: '/SiteMap.html' },
        ],
      },
    ],
  },
  {
    type: 'menu',
    key: 'economic',
    label: 'Economic Policy',
    intro: 'Monetary policy, markets, reserves and the payments system policy that keep the economy stable.',
    landing: { label: 'Monetary policy', to: '/monetary-policy' },
    match: ['/monetary-policy', '/statistics', '/economic-policy'],
    feature: { kind: 'rate', title: 'Monetary Policy Rate', text: 'Set by the Monetary Policy Committee', to: '/monetary-policy' },
    primary: {
      title: 'Monetary Policy',
      to: '/monetary-policy',
      items: [
        { label: 'MPC Mandate', to: '/monetary-policy' },
        { label: 'Activities of MPC', href: '/MonetaryPolicy/Activities.html' },
        { label: 'Monetary Policy Reforms', href: '/MonetaryPolicy/MP_Reforms.html' },
        { label: 'Committees', href: '/MonetaryPolicy/Committees.html' },
        { label: 'Calendar of Meetings', href: '/MonetaryPolicy/calendar.html' },
        { label: 'Policy Decisions', href: '/MonetaryPolicy/decisions.html' },
        { label: 'Policy Communiques', href: '/Documents/mpc.html' },
        { label: 'Educational Resources', href: '/educational.html' },
        { label: 'Monetary Policy FAQs', href: '/FAQS/FAQS.html?Category=MonetaryPolicy' },
        { label: 'Intl. Economic Cooperations', href: '/MonetaryPolicy/IntOps.html' },
        { label: 'Monetary Policy Review', href: '/Documents/policyreview.html' },
        { label: 'Monetary, Credit, Foreign Trade and Exchange Policy Guidelines', href: '/Documents/Monetarycreditguide.html' },
        { label: 'AfCFTA', href: '/MonetaryPolicy/AfCFTA.html' },
        { label: 'Understanding Mon. Pol. Series', href: '/Documents/UMPseries.html' },
      ],
    },
    secondary: [
      {
        title: 'Financial Markets',
        href: '/intops/FXMarket.html',
        items: [
          { label: 'FX Market', href: '/intops/FXMarket.html' },
          { label: 'FX Structure & Management', href: '/intops/FXStructureAndManagement.html' },
        ],
      },
      {
        title: 'Reserves Management',
        href: '/intops/',
        items: [
          { label: 'Reserves', href: '/intops/' },
          { label: 'Movement in Reserves', href: '/intops/reserve.html' },
          { label: 'External Reserves Management FAQs', href: '/intops/ExtReservesFAQs.html' },
        ],
      },
      {
        title: 'Payments System Policy',
        items: [
          { label: 'PSV2020', href: '/PaymentsSystem/PSV2020.html' },
          { label: 'PSV2025', href: '/PaymentsSystem/PSV2025.html' },
          { label: 'PSV2028', href: '/PaymentsSystem/PSV2028.html' },
          { label: 'Payments Guidelines', href: '/Documents/PaymentsSystemGuidelines.html' },
        ],
      },
      {
        title: 'Trade & Exchange',
        items: [{ label: 'International Money Transfer Operators', href: '/PaymentsSystem/InternationalMoneyTransferOperators.html' }],
      },
      {
        title: 'Research & Statistics',
        items: [
          { label: 'Research', href: '/Research/' },
          { label: 'Statistics', to: '/statistics' },
        ],
      },
    ],
  },
  {
    type: 'menu',
    key: 'operations',
    label: 'Operations',
    intro: 'Issuing the Naira and running the payments that move money across Nigeria and abroad.',
    landing: { label: 'The Naira', to: '/currency' },
    match: ['/currency', '/operations'],
    feature: { kind: 'image', image: '/assets/naira-notes.jpg', title: 'The journey of the Naira', text: 'From cowries to the eNaira.', to: '/currency' },
    primary: {
      title: 'Currency',
      to: '/currency',
      items: [
        { label: 'Currency Operations', href: '/currency/' },
        { label: 'History of Nigerian Currency', to: '/currency' },
        { label: 'Legal Tender', href: '/currency/legaltender.html' },
        { label: 'Currency Gallery', href: '/currency/gallery.html' },
        { label: 'Security Features', href: '/currency/SecurityFeatures.html' },
        { label: 'Features of Nigerian Currency', href: '/currency/FeaturesCoins.html' },
        { label: 'Clean Notes Policy', href: '/currency/cleanpolicy.html' },
        { label: 'eNaira', href: '/currency/eNaira.html' },
        { label: 'Banknote Handling Practices', href: '/currency/banknoteHandling.html' },
      ],
    },
    secondary: [
      {
        title: 'International Payments',
        href: '/intops/payments.html',
        items: [{ label: 'International Payments', href: '/intops/payments.html' }],
      },
      {
        title: 'Domestic Payments',
        items: [
          { label: 'Monthly Statistics: Wholesale RTGS Transactions', href: '/intops/MonthlyRTGSstats.html' },
          { label: 'Yearly Accredited Cheque Printers & Personalizers', href: '/intops/AccredCheqPrinters.html' },
        ],
      },
    ],
  },
  {
    type: 'menu',
    key: 'stability',
    label: 'Financial Stability',
    intro: 'Supervising banks and payment providers, and protecting the people who use them.',
    landing: { label: 'Supervision', href: '/supervision/' },
    match: ['/financial-stability'],
    feature: { kind: 'help', title: 'Have a complaint about your bank?', text: 'Our Consumer Protection team can help.', to: '/contact' },
    primary: {
      title: 'Supervision',
      href: '/supervision/',
      items: [
        { label: 'Supervision', href: '/supervision/' },
        { label: 'Supervision Framework', href: '/supervision/framework2.html' },
        { label: 'Consumer Protection', href: '/supervision/cpd.html' },
        { label: 'Anti-Money Laundering and Counter Financing Terrorism', href: '/supervision/AML-CFT/' },
        { label: 'Credit Risk Management', href: '/supervision/crms.html' },
        { label: 'Financial Institutions', href: '/supervision/finstitutions.html' },
        { label: 'F.S.R.C.C', href: '/supervision/fsrcc.html' },
        { label: 'Microfinance Monthly Returns Guide', href: '/supervision/mfbreturns.html' },
        { label: 'Supervision Circulars & Guidelines', href: '/Documents/bsdcirculars.html' },
        { label: 'Supervision Publications', href: '/Documents/bsdpublications.html' },
      ],
    },
    secondary: [
      {
        title: 'Payments System Supervision',
        href: '/PaymentsSystem/',
        items: [
          { label: 'Introduction', href: '/PaymentsSystem/' },
          { label: 'Retail Payments', href: '/PaymentsSystem/RetailPayments.html' },
          { label: 'Payment Modes', href: '/PaymentsSystem/modes.html' },
          { label: 'Large Value Payments', href: '/PaymentsSystem/LargeValuePayments.html' },
          { label: 'Oversight', href: '/PaymentsSystem/Oversight.html' },
          { label: 'Payments Service Providers', href: '/PaymentsSystem/PSPs.html' },
          { label: 'BVN', href: '/PaymentsSystem/BVN.html' },
          { label: 'Payments Circulars', href: '/Documents/BODcirculars.html' },
          { label: 'e-Payments Statistics', href: '/PaymentsSystem/ePaymentStatistics.html' },
        ],
      },
    ],
  },
  { type: 'link', key: 'publications', label: 'Publications', to: '/news' },
]

/**
 * Every CBN page that has a redesigned page on this site links internally;
 * the rest (PDFs) keep their cbn.gov.ng address.
 */
function internalise<T extends { to?: string; href?: string }>(item: T): T {
  if (item.href && !item.to) {
    const page = byCbnPath.get(item.href)
    if (page) return { ...item, to: page.route, href: undefined }
  }
  return item
}
for (const item of mainNav) {
  if (item.type !== 'menu') continue
  if (item.landing) item.landing = internalise(item.landing)
  for (const g of [item.primary, ...item.secondary]) {
    Object.assign(g, internalise(g))
    g.items = g.items.map(internalise)
  }
}

/** Where a route sits in the menu: its section, its group and the group's pages. */
export function locate(route: string) {
  for (const item of mainNav) {
    if (item.type !== 'menu') continue
    for (const g of [item.primary, ...item.secondary]) {
      if (g.items.some((i) => i.to === route)) return { section: item, group: g }
    }
  }
  return null
}

/** The CBN site search (same form target as cbn.gov.ng). */
export const CBN_SEARCH_URL = 'https://www.cbn.gov.ng/search.html'
