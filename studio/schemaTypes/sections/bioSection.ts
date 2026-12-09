import { defineField, defineType } from "sanity";

export const bioSection = defineType({
  name: "bioSection",
  title: "10 // Artist Bio, Past Works & Contact",
  type: "object",
  fields: [
    defineField({ name: "navLabel", title: "Nav Label", type: "string", initialValue: "Bio" }),
    defineField({ name: "bioTag", title: "Bio Tag", type: "string", initialValue: "Artist bio" }),
    defineField({ name: "portrait", title: "Artist Portrait", type: "image", options: { hotspot: true } }),
    defineField({ name: "artistName", title: "Artist Name", type: "string" }),
    defineField({ name: "bioText", title: "Bio", type: "text", rows: 4 }),
    defineField({ name: "worksTag", title: "Past Works Tag", type: "string", initialValue: "Selected past works" }),
    defineField({
      name: "pastWorks",
      title: "Selected Past Works",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "title", title: "Work Title", type: "string" }),
            defineField({ name: "venue", title: "Venue / Festival", type: "string" }),
            defineField({ name: "year", title: "Year", type: "string" }),
            defineField({ name: "image", title: "Thumbnail", type: "image", options: { hotspot: true } }),
          ],
        },
      ],
    }),
    defineField({ name: "contactTag", title: "Contact Tag", type: "string", initialValue: "Contact" }),
    defineField({
      name: "contacts",
      title: "Contact Details",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "label", title: "Label (Email, Web, etc.)", type: "string" }),
            defineField({ name: "value", title: "Value", type: "string" }),
          ],
        },
      ],
    }),
    defineField({ name: "closingText", title: "Closing Text", type: "string", initialValue: "Thank you." }),
  ],
});
