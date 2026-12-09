import { defineField, defineType } from "sanity";

export const previsDetailSection = defineType({
  name: "previsDetailSection",
  title: "Previs Detail Gallery",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      type: "string",
      initialValue: "Previs Detail",
    }),
    defineField({
      name: "overviewImage",
      title: "Right-Half Elevated Overview Render",
      description: "Large vertical/square room overview on the right side of the grid (2880 × 1620 px).",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "detailImages",
      title: "4 Detail Grid Cards (Left Half)",
      description: "2×2 grid of secondary angles, sensor/rigging views, or shader tests (1600 × 900 px each).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "label", title: "Caption / Slot Label", type: "string" }),
            defineField({ name: "spec", title: "Technical Sub-caption", type: "string" }),
            defineField({ name: "image", title: "Render Image", type: "image", options: { hotspot: true } }),
          ],
          preview: {
            select: { title: "label", subtitle: "spec", media: "image" },
          },
        },
      ],
    }),
  ],
  preview: {
    select: { subtitle: "navLabel", media: "overviewImage" },
    prepare({ subtitle, media }) {
      return { title: "Previs Detail Gallery", subtitle: subtitle || "Gallery Slide", media };
    },
  },
});
