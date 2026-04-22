import * as z from "zod";

const replyToSchema = z.preprocess(
  (val) => (typeof val !== "string" || !val.trim() ? undefined : val.trim()),
  z.string().email().optional()
);

const trackingSchema = z
  .object({
    open: z.boolean().optional(),
    click: z.boolean().optional(),
  })
  .optional();

export const sendEmailJsonSchema = z
  .object({
    from: z.string().min(1).max(320),
    to: z.array(z.string().email()).min(1),
    cc: z.array(z.string().email()).optional(),
    bcc: z.array(z.string().email()).optional(),
    subject: z.string().min(1).max(998),
    replyTo: replyToSchema,
    html: z.string().optional(),
    text: z.string().optional(),
    preheader: z.string().max(500).optional(),
    scheduledAt: z.string().datetime().optional(),
    tracking: trackingSchema,
    priority: z.enum(["high", "normal", "low"]).optional(),
    contentMode: z.enum(["raw", "react-email"]),
    reactEmail: z
      .object({
        templateId: z.string().min(1),
        props: z.record(z.string(), z.unknown()),
      })
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.contentMode === "raw") {
      const hasHtml = Boolean(val.html?.trim());
      const hasText = Boolean(val.text?.trim());
      if (!hasHtml && !hasText) {
        ctx.addIssue({
          code: "custom",
          message: "Provide HTML and/or plain text body.",
          path: ["html"],
        });
      }
    }
    if (val.contentMode === "react-email") {
      if (!val.reactEmail?.templateId) {
        ctx.addIssue({
          code: "custom",
          message: "Choose a React Email template.",
          path: ["reactEmail", "templateId"],
        });
      }
    }
  });

export type SendEmailJsonInput = z.infer<typeof sendEmailJsonSchema>;
