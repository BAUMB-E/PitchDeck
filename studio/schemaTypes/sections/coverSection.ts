import { defineField, defineType } from "sanity";

export const coverSection = defineType({
  name: "coverSection",
  title: "01 // Cover",
  type: "object",
  fields: [
    defineField({ name: "navLabel", title: "Nav Label", type: "string", initialValue: "Cover" }),
    defineField({ name: "artistName", title: "Artist / Studio Name", type: "string" }),
    defineField({ name: "proposalTag", title: "Proposal Tag", type: "string" }),
    defineField({ name: "badges", title: "Format Badges", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "title", title: "Hero Title", type: "string" }),
    defineField({ name: "logline", title: "Logline", type: "text", rows: 2 }),
    defineField({ name: "coverIndexLabel", title: "Corner Index Label", type: "string", initialValue: "00 // COVER" }),
    defineField({ name: "coordinates", title: "Coordinates / Metadata", type: "string" }),
    defineField({ name: "heroImage", title: "Hero Previs Image", type: "image", options: { hotspot: true } }),
  ],
});
