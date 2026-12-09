import { defineField, defineType } from "sanity";

export const spatialSection = defineType({
  name: "spatialSection",
  title: "Spatial & Architectural Plan",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      type: "string",
      initialValue: "Spatial",
    }),
    defineField({
      name: "floorPlanImage",
      title: "Top-Down Floor Plan (SVG / PNG)",
      description: "Upload a clean architectural top-down plan showing dimensions, speaker/projector layout, and audience zone. Leave empty to use the built-in vector schematic.",
      type: "image",
    }),
    defineField({
      name: "elevationImage",
      title: "Side Elevation / Section Drawing (SVG / PNG)",
      description: "Side-view height/throw diagram (2400 × 560 px recommended).",
      type: "image",
    }),
    defineField({
      name: "requirementsTag",
      title: "Right Sidebar Eyebrow Tag",
      type: "string",
      initialValue: "Room requirements",
    }),
    defineField({
      name: "requirements",
      title: "Architectural & Room Requirements Table",
      description: "Key venue specs (Min/Max footprint, Ceiling height, Blackout level, Acoustics, Floor, Load-in access).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "label", title: "Parameter (e.g. Ceiling height)", type: "string" }),
            defineField({ name: "value", title: "Requirement (e.g. ≥ 3.2 m clear)", type: "string" }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        },
      ],
    }),
    defineField({
      name: "footnote",
      title: "Bottom-Right Adaptability Footnote",
      description: "Brief note explaining how the work scales to different venue dimensions.",
      type: "text",
      rows: 2,
    }),
  ],
  preview: {
    select: { subtitle: "navLabel", media: "floorPlanImage" },
    prepare({ subtitle, media }) {
      return { title: "Spatial & Architectural Plan", subtitle: subtitle || "Spatial Slide", media };
    },
  },
});
