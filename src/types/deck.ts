export interface SanityImageAsset {
  _type?: "image";
  asset?: {
    _ref?: string;
    _type?: "reference";
    url?: string;
  };
  alt?: string;
}

export interface CoverSectionData {
  _type: "coverSection";
  _key: string;
  navLabel?: string;
  artistName: string;
  proposalTag: string;
  badges: string[];
  title: string;
  logline: string;
  coverIndexLabel: string;
  coordinates: string;
  heroImage?: SanityImageAsset;
}

export interface SummarySectionData {
  _type: "summarySection";
  _key: string;
  navLabel?: string;
  overviewTag: string;
  headline: string;
  overviewBody: string;
  specsTag: string;
  specs: { label: string; value: string }[];
}

export interface ConceptSectionData {
  _type: "conceptSection";
  _key: string;
  navLabel?: string;
  headline: string;
  statementAttribution: string;
  statementTag: string;
  statementParagraphs: string[];
  frameworkTag: string;
  frameworkItems: { code: string; title: string; description: string }[];
}

export interface JourneySectionData {
  _type: "journeySection";
  _key: string;
  navLabel?: string;
  tag: string;
  headline: string;
  dwellNote: string;
  steps: {
    title: string;
    description: string;
    timestamp: string;
    image?: SanityImageAsset;
  }[];
}

export interface PrevisSectionData {
  _type: "previsSection";
  _key: string;
  navLabel?: string;
  heroRender?: SanityImageAsset;
  lightingDetail?: SanityImageAsset;
  materialDetail?: SanityImageAsset;
  videoTag: string;
  videoTitle: string;
  videoUrl: string;
  videoPassword?: string;
  qrImage?: SanityImageAsset;
}

export interface PrevisDetailSectionData {
  _type: "previsDetailSection";
  _key: string;
  navLabel?: string;
  overviewImage?: SanityImageAsset;
  detailImages: {
    label: string;
    spec: string;
    image?: SanityImageAsset;
  }[];
}

export interface SpatialSectionData {
  _type: "spatialSection";
  _key: string;
  navLabel?: string;
  floorPlanImage?: SanityImageAsset;
  elevationImage?: SanityImageAsset;
  requirementsTag: string;
  requirements: { label: string; value: string }[];
  footnote: string;
}

export interface TechnicalSectionData {
  _type: "technicalSection";
  _key: string;
  navLabel?: string;
  hardwareTag: string;
  hardwareRows: { system: string; specification: string }[];
  signalFlowTag: string;
  signalFlowImage?: SanityImageAsset;
  protocolsNote: string;
}

export interface BudgetSectionData {
  _type: "budgetSection";
  _key: string;
  navLabel?: string;
  tag: string;
  headline: string;
  description: string;
  currencyNote: string;
  currencySymbol: string;
  items: { item: string; scope: string; amount: number }[];
}

export interface ContactItem {
  label: string;
  value: string;
  url?: string;
}

export interface BioSectionData {
  _type: "bioSection";
  _key: string;
  navLabel?: string;
  bioTag: string;
  portrait?: SanityImageAsset;
  artistName: string;
  bioText: string;
  worksTag: string;
  pastWorks: {
    title: string;
    venue: string;
    year: string;
    image?: SanityImageAsset;
  }[];
  contactTag: string;
  contacts: ContactItem[];
  closingText: string;
}

export type ModularSection =
  | SummarySectionData
  | ConceptSectionData
  | JourneySectionData
  | PrevisSectionData
  | PrevisDetailSectionData
  | SpatialSectionData
  | TechnicalSectionData
  | BudgetSectionData;

export type DeckSection = CoverSectionData | ModularSection | BioSectionData;

export interface PitchDeckDocument {
  title: string;
  slug?: { current?: string };
  backgroundColor?: string;
  footerLeft: string;
  footerRight: string;
  noIndex?: boolean;

  // Tab 1: Cover fields
  artistName: string;
  proposalTag: string;
  badges: string[];
  logline: string;
  coverIndexLabel: string;
  coordinates: string;
  heroImage?: SanityImageAsset;

  // Tab 2: Modular middle slides
  sections: ModularSection[];

  // Tab 3: Bio & Contact fields
  includeBio?: boolean;
  bioTag: string;
  portrait?: SanityImageAsset;
  bioArtistName: string;
  bioText: string;
  worksTag: string;
  pastWorks: {
    title: string;
    venue: string;
    year: string;
    image?: SanityImageAsset;
  }[];
  contactTag: string;
  contacts: ContactItem[];
  closingText: string;
}
