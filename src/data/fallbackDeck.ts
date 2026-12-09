import type { PitchDeckDocument } from "../types/deck";

export const fallbackDeck: PitchDeckDocument = {
  title: "HALCYON FIELD",
  slug: { current: "halcyon-field" },
  backgroundColor: "#060709",
  footerLeft: "HALCYON FIELD — Open Call Proposal",
  footerRight: "Rev. 2026.1 · Confidential",
  noIndex: true,

  // Tab 1: Cover
  artistName: "Evan baumbach",
  proposalTag: "Open Call Proposal · 2026",
  badges: ["Audiovisual Installation", "Generative · Spatial Audio", "Site-adaptive"],
  logline:
    "A room-scale field of light and low frequencies that breathes in response to the people moving through it.",
  coverIndexLabel: "00 // COVER",
  coordinates: "48.8566° N, 2.3522° E",

  // Tab 2: Modular Sections
  sections: [
    {
      _type: "summarySection",
      _key: "summary",
      navLabel: "Summary",
      overviewTag: "Overview · ~100 words",
      headline: "Light, sound and bodies in one shared field.",
      overviewBody:
        "Halcyon Field is a room-scale audiovisual installation in which a lattice of laser-thin light planes and an eight-channel sound environment respond to the slow movement of visitors. Depth sensors translate presence into drifting harmonic clusters and shifting luminous strata, so that no two minutes of the 24-minute loop are alike. The work asks how attention can be shared rather than directed, and is designed to adapt to black-box galleries, festival halls and repurposed industrial spaces with minimal infrastructure.",
      specsTag: "At a glance",
      specs: [
        { label: "Dimensions", value: "8.0 × 6.0 × 3.5 m" },
        { label: "Duration / Loop", value: "24 min · seamless loop" },
        { label: "Audio Channels", value: "8.1 spatial array" },
        { label: "Audience Capacity", value: "12 simultaneous" },
        { label: "Current Stage", value: "Previs complete · R&D" },
        { label: "Format", value: "Immersive, single room" },
      ],
    },
    {
      _type: "conceptSection",
      _key: "concept",
      navLabel: "Concept",
      headline: "Listening as a shared act.",
      statementAttribution: "Artist statement · Evan baumbach",
      statementTag: "Statement",
      statementParagraphs: [
        "My practice treats architecture as a score. In Halcyon Field, the threshold between listening and watching dissolves: sound is mapped as volume, light as rhythm, and the audience becomes the slowest, most unpredictable element of the composition.",
        "Rooted in field recordings from decommissioned radio observatories, the work reflects on signal, noise and the fragile act of being heard.",
      ],
      frameworkTag: "Framework",
      frameworkItems: [
        { code: "A", title: "Context", description: "Post-industrial listening, signal heritage" },
        { code: "B", title: "Method", description: "Sensor-driven generative composition" },
        { code: "C", title: "Question", description: "How do we share attention in a room?" },
        { code: "D", title: "Reference", description: "Eliasson, Ikeda, Hertzian Space Lab" },
      ],
    },
    {
      _type: "journeySection",
      _key: "journey",
      navLabel: "Journey",
      tag: "Visitor journey · 4 steps",
      headline: "From threshold to dissolution.",
      dwellNote: "Approx. visitor dwell 12–24 min",
      steps: [
        {
          title: "Threshold",
          description:
            "Visitors pass through a sound-lock corridor. Ambient noise falls away; a single low tone begins.",
          timestamp: "00:00",
        },
        {
          title: "Orientation",
          description:
            "Eyes adjust to a dark room. Light planes appear at knee height, revealing the floor grid.",
          timestamp: "00:45",
        },
        {
          title: "Interaction",
          description:
            "Movement is read by depth sensors. Harmonic clusters follow, bloom and decay around each body.",
          timestamp: "03:00",
        },
        {
          title: "Dissolution",
          description:
            "Layers merge into a slow collective pulse. Visitors settle, sit and listen as the loop resets.",
          timestamp: "12:00",
        },
      ],
    },
    {
      _type: "previsSection",
      _key: "previs",
      navLabel: "Previs",
      videoTag: "Video / Motion Test",
      videoTitle: "90-sec previs walkthrough",
      videoUrl: "https://vimeo.com/your-motion-test",
      videoPassword: "Password: halcyon25",
    },
    {
      _type: "previsDetailSection",
      _key: "previs-detail",
      navLabel: "Previs Detail",
      detailImages: [
        { label: "03.5 — ENTRANCE SOUND-LOCK", spec: "1600 × 900 · Threshold view" },
        { label: "03.6 — LIGHT PLANES, FLOOR LEVEL", spec: "1600 × 900 · Grid reveal" },
        { label: "03.7 — SENSOR ARRAY / RIGGING", spec: "1600 × 900 · Truss detail" },
        { label: "03.8 — AUDIENCE WITH CLUSTERS", spec: "1600 × 900 · Interaction view" },
      ],
    },
    {
      _type: "spatialSection",
      _key: "spatial",
      navLabel: "Spatial",
      requirementsTag: "Room requirements",
      requirements: [
        { label: "Min footprint", value: "6.0 × 5.0 m (30 m²)" },
        { label: "Max footprint", value: "12.0 × 9.0 m (108 m²)" },
        { label: "Ceiling height", value: "≥ 3.2 m clear" },
        { label: "Blackout", value: "Full · < 0.5 lux ambient" },
        { label: "Acoustics", value: "RT60 < 0.8 s · NC-25" },
        { label: "Floor", value: "Matte, dark, level ±5 mm" },
        { label: "Access", value: "Door ≥ 1.2 m · ground load-in" },
      ],
      footnote: "Footprint scales; speaker positions and sensor array are re-mapped on site.",
    },
    {
      _type: "technicalSection",
      _key: "technical",
      navLabel: "Technical",
      hardwareTag: "Hardware & software",
      hardwareRows: [
        {
          system: "Projection / Visuals",
          specification: "2× 12,000 lm laser projectors, 4K · TouchDesigner",
        },
        {
          system: "Audio",
          specification: "8.1 array · 8× active monitors, 1× sub · Ableton + Max/MSP",
        },
        {
          system: "Sensors / Compute",
          specification: "3× depth cameras · Workstation RTX 4080, 64 GB RAM",
        },
        {
          system: "Rigging / Power",
          specification: "Truss at 3.2 m · 2× 16 A circuits · DMX over Art-Net",
        },
      ],
      signalFlowTag: "System signal flow",
      protocolsNote: "NDI · OSC · Art-Net · ADAT",
    },
    {
      _type: "budgetSection",
      _key: "budget",
      navLabel: "Budget",
      tag: "Budget · Optional module",
      headline: "Transparent, high-level costs.",
      description:
        "Figures are indicative and scalable to host capacity. Detailed quotation is available on request.",
      currencyNote: "Currency EUR · Excl. VAT",
      currencySymbol: "€",
      items: [
        { item: "Materials", scope: "Rigging, cabling, enclosures", amount: 6800 },
        { item: "Hardware rental", scope: "Projectors, speakers, sensors", amount: 9500 },
        { item: "Fabrication", scope: "Custom mounts, build labour", amount: 7200 },
        { item: "Travel / Shipping", scope: "Freight, flights, per diem", amount: 4300 },
        { item: "Artist fee", scope: "Concept, programming, install", amount: 12000 },
      ],
    },
  ],

  // Tab 3: Bio & Contact
  includeBio: true,
  bioTag: "Artist bio",
  bioArtistName: "Meridian Okoye",
  bioText:
    "Berlin-based artist working with light, spatial sound and responsive environments. Their work has been shown at festivals and institutions across Europe and Asia, and supported by residencies in Linz, Tokyo and Rotterdam.",
  worksTag: "Selected past works",
  pastWorks: [
    { title: "Signal Garden", venue: "Kunsthalle Aurora, Berlin", year: "2024" },
    { title: "Low Orbit Choir", venue: "Sónar+D, Barcelona", year: "2023" },
    { title: "Quiet Array", venue: "Ars Electronica, Linz", year: "2022" },
  ],
  contactTag: "Contact",
  contacts: [
    { label: "Email", value: "studio@meridianokoye.art" },
    { label: "Web", value: "meridianokoye.art" },
    { label: "Instagram", value: "@meridian.okoye" },
    { label: "Vimeo", value: "vimeo.com/meridianokoye" },
    { label: "Phone", value: "+49 30 5550 0142" },
  ],
  closingText: "Thank you.",
};
