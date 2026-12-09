import { defineField, defineType } from "sanity";

export const technicalSection = defineType({
  name: "technicalSection",
  title: "Technical Specs & Signal Flow",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      type: "string",
      initialValue: "Technical",
    }),
    defineField({
      name: "hardwareTag",
      title: "Left Table Eyebrow Tag",
      type: "string",
      initialValue: "Hardware & software",
    }),
    defineField({
      name: "hardwareRows",
      title: "Hardware & Software Rider Rows",
      description: "Breakdown by subsystem (Projection/Visuals, Audio, Sensors/Compute, Rigging/Power).",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "system", title: "Subsystem (e.g. Audio)", type: "string" }),
            defineField({ name: "specification", title: "Equipment & Software Spec", type: "string" }),
          ],
          preview: {
            select: { title: "system", subtitle: "specification" },
          },
        },
      ],
    }),
    defineField({
      name: "signalFlowTag",
      title: "Right Diagram Eyebrow Tag",
      type: "string",
      initialValue: "System signal flow",
    }),
    defineField({
      name: "signalFlowImage",
      title: "Custom Signal Flow Diagram (SVG / PNG)",
      description: "Upload a custom routing diagram if desired. Leave empty to display the built-in Input → Compute → Output schematic.",
      type: "image",
    }),
    defineField({
      name: "protocolsNote",
      title: "Protocols Footer Note",
      description: "Shown at the bottom of the built-in signal flow box (e.g. 'NDI · OSC · Art-Net · ADAT').",
      type: "string",
      initialValue: "NDI · OSC · Art-Net · ADAT",
    }),
  ],
  preview: {
    select: { subtitle: "navLabel", media: "signalFlowImage" },
    prepare({ subtitle, media }) {
      return { title: "Technical Specs & Signal Flow", subtitle: subtitle || "Technical Slide", media };
    },
  },
});
