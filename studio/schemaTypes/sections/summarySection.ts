import { defineField, defineType } from "sanity";

export const summarySection = defineType({
  name: "summarySection",
  title: "Executive Summary",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      description: "Tooltip shown when hovering the slide number in the bottom floating bar.",
      type: "string",
      initialValue: "Summary",
    }),
    defineField({
      name: "overviewTag",
      title: "Left Column Eyebrow Tag",
      description: "Small label above the headline (e.g. 'Overview · ~100 words').",
      type: "string",
      initialValue: "Overview · ~100 words",
    }),
    defineField({
      name: "headline",
      title: "Headline",
      description: "Short, punchy 6–10 word statement summarizing the core experience.",
      type: "string",
    }),
    defineField({
      name: "overviewBody",
      title: "Overview Paragraph",
      description: "Concise ~90–120 word plain-English summary of what the installation is and how it works.",
      type: "text",
      rows: 5,
    }),
    defineField({
      name: "specsTag",
      title: "Right Grid Eyebrow Tag",
      description: "Small label above the 2×3 spec grid (default: 'At a glance').",
      type: "string",
      initialValue: "At a glance",
    }),
    defineField({
      name: "specs",
      title: "At-a-Glance Spec Cards (6 Recommended)",
      description: "Key quick-scan facts for curators (e.g. Dimensions, Duration/Loop, Audio Channels, Audience Capacity, Current Stage, Format).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "label", title: "Parameter Label", type: "string" }),
            defineField({ name: "value", title: "Value", type: "string" }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        },
      ],
    }),
  ],
  preview: {
    select: { title: "headline", subtitle: "navLabel" },
    prepare({ title, subtitle }) {
      return { title: title || "Executive Summary", subtitle: subtitle || "Summary Slide" };
    },
  },
});
