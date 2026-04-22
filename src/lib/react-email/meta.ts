/** Safe to import from client components — no server-only dependencies. */

export const REACT_EMAIL_TEMPLATE_IDS = [
  "simple-notice",
  "password-reset",
  "order-receipt",
] as const;

export type ReactEmailTemplateId = (typeof REACT_EMAIL_TEMPLATE_IDS)[number];

export const REACT_EMAIL_TEMPLATES_META: Record<
  ReactEmailTemplateId,
  { label: string; description: string; defaultProps: Record<string, unknown> }
> = {
  "simple-notice": {
    label: "Simple notice",
    description: "Title + message body for internal announcements.",
    defaultProps: { title: "Hello", message: "This is a short notice.", previewText: "" },
  },
  "password-reset": {
    label: "Password reset",
    description: "Transactional reset CTA with link.",
    defaultProps: {
      userName: "there",
      resetUrl: "https://example.com/reset?token=…",
      previewText: "",
    },
  },
  "order-receipt": {
    label: "Order receipt",
    description: "Minimal receipt with order id, line items text, and total.",
    defaultProps: {
      orderId: "ord_123",
      total: "$42.00",
      itemLine: "1 × Example item    $42.00",
      previewText: "",
    },
  },
};

export function isReactEmailTemplateId(id: string): id is ReactEmailTemplateId {
  return (REACT_EMAIL_TEMPLATE_IDS as readonly string[]).includes(id);
}
