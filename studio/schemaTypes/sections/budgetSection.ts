import { defineField, defineType } from "sanity";

export const budgetSection = defineType({
  name: "budgetSection",
  title: "Budget Overview",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      type: "string",
      initialValue: "Budget",
    }),
    defineField({
      name: "tag",
      title: "Eyebrow Tag",
      type: "string",
      initialValue: "Budget · Optional module",
    }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
    }),
    defineField({
      name: "description",
      title: "Budget Context Note",
      description: "Clarify whether costs are indicative, co-production scalable, or excl. VAT.",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "currencyNote",
      title: "Bottom-Left Currency / Tax Note",
      type: "string",
      initialValue: "Currency EUR · Excl. VAT",
    }),
    defineField({
      name: "currencySymbol",
      title: "Currency Symbol",
      description: "Symbol prefixed to numbers (e.g. €, $, £).",
      type: "string",
      initialValue: "€",
    }),
    defineField({
      name: "items",
      title: "Budget Line Items (Auto-calculates Total & % Share)",
      description: "Enter numeric amounts; the table automatically sums the total and calculates percentage shares.",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "item", title: "Category (e.g. Materials)", type: "string" }),
            defineField({ name: "scope", title: "Scope Description", type: "string" }),
            defineField({ name: "amount", title: "Amount (number only)", type: "number" }),
          ],
          preview: {
            select: { title: "item", subtitle: "amount" },
          },
        },
      ],
    }),
  ],
  preview: {
    select: { title: "headline", subtitle: "navLabel" },
    prepare({ title, subtitle }) {
      return { title: title || "Budget Overview", subtitle: subtitle || "Budget Slide" };
    },
  },
});
