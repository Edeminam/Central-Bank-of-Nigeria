/**
 * The CBN organogram, transcribed from the official chart
 * (https://www.cbn.gov.ng/Images/cbnorganogram.png). Unit names, order, sides and
 * reporting lines are exactly as published; do not edit them here.
 *
 * `holder` names the matching entry in the CBN's own "Departmental Directors" and
 * "The Board" lists (matched on the part of the title after the comma).
 */
export type OrgUnit = { id: string; name: string; holder: string }
export type Directorate = { id: string; title: string; area: string; holder: string; group: string; units: OrgUnit[] }

export const BOARD = { id: 'board', name: 'Board of Directors' }
export const GOVERNOR = { id: 'governor', name: 'Governor' }

/** Offices reporting directly to the Governor, on the side of the spine where the chart places them. */
export const GOVERNOR_OFFICES: { left: OrgUnit[]; right: OrgUnit[] } = {
  left: [
    { id: 'corporate-secretariat', name: 'Corporate Secretariat', holder: 'Corporate Secretariat' },
    { id: 'internal-audit', name: 'Internal Audit', holder: 'Internal Audit' },
    { id: 'compliance', name: 'Compliance Department', holder: 'Compliance' },
    { id: 'development-finance-advisory', name: 'Development Finance Advisory', holder: 'Development Finance Advisory' },
  ],
  right: [
    { id: 'special-duties', name: 'Special Duties', holder: 'Special Duties' },
    { id: 'corporate-communications', name: 'Corporate Communications & Investor Relations', holder: 'Corporate Communications and Investor Relations' },
    { id: 'strategy-innovation', name: 'Strategy & Innovation Management', holder: 'Strategy & Innovation Management' },
  ],
}

export const DIRECTORATES: Directorate[] = [
  {
    id: 'cs',
    title: 'Deputy Governor',
    area: 'Corporate Services',
    holder: 'Corporate Services',
    group: 'Corporate Services Directorate',
    units: [
      { id: 'hrm', name: 'Human Resources Management', holder: 'Human Resources Management' },
      { id: 'legal', name: 'Legal Services', holder: 'Legal Services' },
      { id: 'procurement', name: 'Procurement & Support Services', holder: 'Procurement and Support Services' },
      { id: 'medical', name: 'Medical Services', holder: 'Medical Services' },
      { id: 'security', name: 'Security Services', holder: 'Security Services' },
      { id: 'stakeholder', name: 'Stakeholder Engagement & Institutional Relations', holder: 'Stakeholder Engagement and Institutional Relations' },
    ],
  },
  {
    id: 'ep',
    title: 'Deputy Governor',
    area: 'Economic Policy',
    holder: 'Economic Policy',
    group: 'Economic Policy Directorate',
    units: [
      { id: 'financial-markets', name: 'Financial Markets', holder: 'Financial Market' },
      { id: 'reserve-management', name: 'Reserve Management', holder: 'Reserve Management' },
      { id: 'research', name: 'Research', holder: 'Research' },
      { id: 'statistics', name: 'Statistics', holder: 'Statistics' },
      { id: 'monetary-policy', name: 'Monetary Policy', holder: 'Monetary Policy' },
      { id: 'payments-system-policy', name: 'Payments System Policy', holder: 'Payments System Policy' },
      { id: 'trade-exchange', name: 'Trade & Exchange', holder: 'Trade and Exchange' },
    ],
  },
  {
    id: 'fss',
    title: 'Deputy Governor',
    area: 'Financial System Stability',
    holder: 'Financial System Stability',
    group: 'Financial System Stability Directorate',
    units: [
      { id: 'banking-supervision', name: 'Banking Supervision', holder: 'Banking Supervision' },
      { id: 'ofisd', name: 'Other Financial Institutions Supervision (MFBs & PMBs)', holder: 'Other Financial Institutions Supervision' },
      { id: 'dfisd', name: 'Development and Finance Institutions Supervision (DFIs FCs & BDCs)', holder: 'Development and Finance Institutions Supervision' },
      { id: 'fpr', name: 'Financial Policy & Regulation', holder: 'Financial Policy and Regulation' },
      { id: 'pss', name: 'Payments System Supervision', holder: 'Payments System Supervision' },
      { id: 'cpfi', name: 'Consumer Protection & Financial Inclusion', holder: 'Consumer Protection and Financial Inclusion' },
    ],
  },
  {
    id: 'ops',
    title: 'Deputy Governor',
    area: 'Operations',
    holder: 'Operations',
    group: 'Operations Directorate',
    units: [
      { id: 'banking-services', name: 'Banking Services', holder: 'Banking Services' },
      { id: 'currency-operations', name: 'Currency Operations & Branch Management', holder: 'Currency Operations and Branch Management' },
      { id: 'it', name: 'Information Technology', holder: 'Information Technology' },
      { id: 'finance', name: 'Finance', holder: 'Finance' },
      { id: 'risk', name: 'Risk Management', holder: 'Risk Management' },
    ],
  },
]
