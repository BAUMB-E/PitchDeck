import { defineField, defineType } from "sanity";

export const conceptSection = defineType({
  name: "conceptSection",
  title: "Artist Statement & Concept",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      description: "Tooltip shown on the bottom navigation bar.",
      type: "string",
      initialValue: "Concept",
    }),
    defineField({
      name: "headline",
      title: "Left Column Pull Quote / Thesis",
      description: "Large editorial thesis statement on the left half of the slide.",
      type: "string",
    }),
    defineField({
      name: "statementAttribution",
      title: "Attribution Line",
      description: "Bottom-left caption under the thesis (e.g. 'Artist statement · Your Name').",
      type: "string",
    }),
    defineField({
      name: "statementTag",
      title: "Statement Eyebrow Tag",
      type: "string",
      initialValue: "Statement",
    }),
    defineField({
      name: "statementParagraphs",
      title: "Artist Statement Paragraphs",
      description: "1 to 3 focused paragraphs explaining the conceptual 'why' and artistic intent.",
      type: "array",
      of: [{ type: "text", rows: 4 }],
    }),
    defineField({
      name: "frameworkTag",
      title: "Framework Eyebrow Tag",
      type: "string",
      initialValue: "Framework",
    }),
    defineField({
      name: "frameworkItems",
      title: "Conceptual Framework Pillars (4 Recommended)",
      description: "Structured breakdown (e.g. A // Context, B // Method, C // Question, D // Reference).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "code", title: "Index Letter (A, B, C, D)", type: "string" }),
            defineField({ name: "title", title: "Pillar Title", type: "string" }),
            defineField({ name: "description", title: "Short Description", type: "string" }),
          ],
          preview: {
            select: { title: "title", subtitle: "description" },
          },
        },
      ],
    }),
  ],
  preview: {
    select: { title: "headline", subtitle: "navLabel" },
    prepare({ title, subtitle }) {
      return { title: title || "Artist Statement & Concept", subtitle: subtitle || "Concept Slide" };
    },
  },
});
