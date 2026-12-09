import { defineField, defineType } from "sanity";

export const journeySection = defineType({
  name: "journeySection",
  title: "Visitor Journey",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      type: "string",
      initialValue: "Journey",
    }),
    defineField({
      name: "tag",
      title: "Eyebrow Tag",
      type: "string",
      initialValue: "Visitor journey · 4 steps",
    }),
    defineField({
      name: "headline",
      title: "Headline",
      description: "Describes the arc of the visitor's time inside the space.",
      type: "string",
    }),
    defineField({
      name: "dwellNote",
      title: "Top-Right Dwell Time Note",
      description: "Estimated average time a visitor spends inside (e.g. 'Approx. visitor dwell 12–24 min').",
      type: "string",
    }),
    defineField({
      name: "steps",
      title: "Journey Steps (4 Columns)",
      description: "Sequential 4-step walkthrough of what happens as a visitor enters, interacts, and exits.",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "title", title: "Phase Title (e.g. Threshold)", type: "string" }),
            defineField({ name: "description", title: "What happens in this phase", type: "text", rows: 3 }),
            defineField({ name: "timestamp", title: "Timestamp (e.g. 00:45)", type: "string" }),
            defineField({
              name: "image",
              title: "Storyboard Frame (4:3 ratio · 800 × 600 px)",
              type: "image",
              options: { hotspot: true },
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "timestamp", media: "image" },
          },
        },
      ],
    }),
  ],
  preview: {
    select: { title: "headline", subtitle: "navLabel" },
    prepare({ title, subtitle }) {
      return { title: title || "Visitor Journey", subtitle: subtitle || "Journey Slide" };
    },
  },
});
