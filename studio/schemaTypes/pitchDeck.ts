import { defineArrayMember, defineField, defineType } from "sanity";

export const pitchDeck = defineType({
  name: "pitchDeck",
  title: "Pitch Deck",
  type: "document",
  groups: [
    { name: "cover", title: "01 · Cover & Setup", default: true },
    { name: "sections", title: "02 · Modular Sections" },
    { name: "bio", title: "03 · Bio & Contact" },
  ],
  fields: [
    /* ---------------- TAB 1: COVER & SETUP ---------------- */
    defineField({
      name: "title",
      title: "Project Title",
      description: "Main installation title shown in giant display type on Slide 01 and in the browser tab.",
      type: "string",
      group: "cover",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "slug",
      title: "URL Slug",
      description:
        "Unique URL path for this pitch deck (e.g. 'halcyon-field' -> pitch.yourdomain.com/halcyon-field). Click Generate after typing the title.",
      type: "slug",
      group: "cover",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "backgroundColor",
      title: "Background Color (Hex)",
      description:
        "Hex color code for the page canvas, vault loader, and PDF export background (default: #060709). Examples: #060709, #0B0C0E, #101216.",
      type: "string",
      group: "cover",
      initialValue: "#060709",
      validation: (r) =>
        r.regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, {
          name: "hex color",
          invert: false,
        }).warning("Use a valid 3- or 6-digit hex code starting with # (e.g. #060709)."),
    }),
    defineField({
      name: "artistName",
      title: "Cover Header Left (Artist / Studio Name)",
      description: "Appears in the top-left corner of the Cover slide.",
      type: "string",
      group: "cover",
    }),
    defineField({
      name: "proposalTag",
      title: "Cover Header Right (Proposal / Year Tag)",
      description: "Appears in the top-right corner of the Cover slide (e.g. 'Open Call Proposal · 2026').",
      type: "string",
      group: "cover",
    }),
    defineField({
      name: "badges",
      title: "Format / Medium Badges",
      description: "2 to 3 short tags above the main title (e.g. 'Audiovisual Installation', 'Spatial Audio', 'Site-adaptive').",
      type: "array",
      group: "cover",
      of: [{ type: "string" }],
    }),
    defineField({
      name: "logline",
      title: "1-Sentence Logline",
      description: "Plain-English elevator pitch directly below the hero title (keep under ~25 words).",
      type: "text",
      rows: 2,
      group: "cover",
    }),
    defineField({
      name: "heroImage",
      title: "Cover Hero Previs Render",
      description: "Full-bleed 16:9 background render for Slide 01. Recommended: 3840 × 2160 JPG/PNG (include human scale figures).",
      type: "image",
      group: "cover",
      options: { hotspot: true },
    }),
    defineField({
      name: "coverIndexLabel",
      title: "Cover Corner Index Label",
      description: "Small technical label in the bottom-right corner of Slide 01 (default: '00 // COVER').",
      type: "string",
      group: "cover",
      initialValue: "00 // COVER",
    }),
    defineField({
      name: "coordinates",
      title: "Coordinates / Origin Metadata",
      description: "Optional geographic coordinates or studio city shown under the corner index (e.g. '48.8566° N, 2.3522° E').",
      type: "string",
      group: "cover",
    }),
    defineField({
      name: "footerLeft",
      title: "Final Slide Footer (Left)",
      description: "Document title / proposal label printed at the bottom-left of the final slide.",
      type: "string",
      group: "cover",
      initialValue: "HALCYON FIELD — Open Call Proposal",
    }),
    defineField({
      name: "footerRight",
      title: "Final Slide Footer (Right)",
      description: "Version or confidentiality note printed at the bottom-right of the final slide.",
      type: "string",
      group: "cover",
      initialValue: "Rev. 2026.1 · Confidential",
    }),
    defineField({
      name: "noIndex",
      title: "Hide from Search Engines (noindex)",
      description: "Keep enabled so open-call pitch decks stay unlisted on Google.",
      type: "boolean",
      group: "cover",
      initialValue: true,
    }),

    /* ---------------- TAB 2: MODULAR SECTIONS ---------------- */
    defineField({
      name: "sections",
      title: "Modular Slides",
      description:
        "Build the body of this pitch deck. Add as many slides as needed, drag to reorder, or duplicate existing slides.",
      type: "array",
      group: "sections",
      of: [
        defineArrayMember({ type: "summarySection" }),
        defineArrayMember({ type: "conceptSection" }),
        defineArrayMember({ type: "journeySection" }),
        defineArrayMember({ type: "previsSection" }),
        defineArrayMember({ type: "previsDetailSection" }),
        defineArrayMember({ type: "spatialSection" }),
        defineArrayMember({ type: "technicalSection" }),
        defineArrayMember({ type: "budgetSection" }),
      ],
    }),

    /* ---------------- TAB 3: BIO & CONTACT ---------------- */
    defineField({
      name: "includeBio",
      title: "Include Bio & Contact Slide at End of Deck",
      description: "Turn OFF if an open call requires an anonymous jury submission.",
      type: "boolean",
      group: "bio",
      initialValue: true,
    }),
    defineField({
      name: "bioTag",
      title: "Bio Column Eyebrow Tag",
      description: "Small label above your portrait (default: 'Artist bio').",
      type: "string",
      group: "bio",
      initialValue: "Artist bio",
    }),
    defineField({
      name: "portrait",
      title: "Artist / Studio Portrait",
      description: "Square 1:1 photo (800 × 800 px recommended).",
      type: "image",
      group: "bio",
      options: { hotspot: true },
    }),
    defineField({
      name: "bioArtistName",
      title: "Artist / Studio Name",
      description: "Large heading below your portrait.",
      type: "string",
      group: "bio",
    }),
    defineField({
      name: "bioText",
      title: "Short Biography",
      description: "Concise 50–80 word artist bio highlighting relevant media art / exhibition background.",
      type: "text",
      rows: 4,
      group: "bio",
    }),
    defineField({
      name: "worksTag",
      title: "Past Works Column Eyebrow Tag",
      description: "Small label above the selected works list (default: 'Selected past works').",
      type: "string",
      group: "bio",
      initialValue: "Selected past works",
    }),
    defineField({
      name: "pastWorks",
      title: "Selected Past Works (2–3 Recommended)",
      description: "Proof of execution: previous installations, festivals, or prototypes.",
      type: "array",
      group: "bio",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "title", title: "Work Title", type: "string" }),
            defineField({ name: "venue", title: "Venue / Festival & City", type: "string" }),
            defineField({ name: "year", title: "Year", type: "string" }),
            defineField({
              name: "image",
              title: "Thumbnail (8:5 ratio · 640 × 400 px)",
              type: "image",
              options: { hotspot: true },
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "venue", media: "image" },
          },
        },
      ],
    }),
    defineField({
      name: "contactTag",
      title: "Contact Column Eyebrow Tag",
      description: "Small label above your contact details (default: 'Contact').",
      type: "string",
      group: "bio",
      initialValue: "Contact",
    }),
    defineField({
      name: "contacts",
      title: "Contact Details",
      description:
        "Email & Phone automatically copy to clipboard when clicked. Web & @handles automatically open as links.",
      type: "array",
      group: "bio",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "label", title: "Channel (e.g. Email, Web, Instagram, Vimeo, Phone)", type: "string" }),
            defineField({ name: "value", title: "Display Text / Handle / Address", type: "string" }),
            defineField({
              name: "url",
              title: "Custom Link URL (Optional)",
              description: "Leave empty to auto-resolve from Display Text (e.g. '@handle' or 'domain.com').",
              type: "url",
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        },
      ],
    }),
    defineField({
      name: "closingText",
      title: "Closing Sign-off",
      description: "Large accent sign-off at the bottom right (default: 'Thank you.').",
      type: "string",
      group: "bio",
      initialValue: "Thank you.",
    }),
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug.current",
      media: "heroImage",
    },
    prepare({ title, slug, media }) {
      return {
        title: title || "Untitled Pitch Deck",
        subtitle: slug ? `/${slug}` : "No slug set",
        media,
      };
    },
  },
});
