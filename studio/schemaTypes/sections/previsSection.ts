import { defineField, defineType } from "sanity";

export const previsSection = defineType({
  name: "previsSection",
  title: "Previs & Motion Test",
  type: "object",
  fields: [
    defineField({
      name: "navLabel",
      title: "Navigation Pill Label",
      type: "string",
      initialValue: "Previs",
    }),
    defineField({
      name: "heroRender",
      title: "Large Left Hero Render",
      description: "Primary wide-angle spatial render (16:9 · 2880 × 1620 px recommended).",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "lightingDetail",
      title: "Top-Right Detail Shot",
      description: "Close-up of lighting, projection, or atmospheric effect (16:9 · 1600 × 900 px).",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "materialDetail",
      title: "Middle-Right Detail Shot",
      description: "Close-up of hardware, speakers, sensors, or custom fabrication (16:9 · 1600 × 900 px).",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "videoTag",
      title: "Video Callout Eyebrow Tag",
      type: "string",
      initialValue: "Video / Motion Test",
    }),
    defineField({
      name: "videoTitle",
      title: "Video Title",
      description: "Short label for your reel/prototype capture (e.g. '90-sec previs walkthrough').",
      type: "string",
    }),
    defineField({
      name: "videoUrl",
      title: "Unlisted Vimeo / YouTube URL",
      description: "Clickable link for web viewers.",
      type: "url",
    }),
    defineField({
      name: "videoPassword",
      title: "Password Note (Optional)",
      description: "Include if your Vimeo link is password-protected (e.g. 'Password: halcyon25').",
      type: "string",
    }),
    defineField({
      name: "qrImage",
      title: "QR Code Image (Optional)",
      description: "Upload a real QR code pointing to your video URL so PDF print readers can scan it. Leave empty to show the geometric placeholder.",
      type: "image",
    }),
  ],
  preview: {
    select: { title: "videoTitle", subtitle: "navLabel", media: "heroRender" },
    prepare({ title, subtitle, media }) {
      return { title: title || "Previs & Motion Test", subtitle: subtitle || "Previs Slide", media };
    },
  },
});
