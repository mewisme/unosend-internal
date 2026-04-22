import "server-only";

import { createElement, type ReactElement } from "react";
import { render } from "@react-email/render";
import * as z from "zod";
import type { ReactEmailTemplateId } from "@/lib/react-email/meta";
import {
  OrderReceiptEmail,
  orderReceiptSchema,
  type OrderReceiptProps,
} from "@/lib/react-email/templates/order-receipt";
import {
  PasswordResetEmail,
  passwordResetSchema,
  type PasswordResetProps,
} from "@/lib/react-email/templates/password-reset";
import {
  SimpleNoticeEmail,
  simpleNoticeSchema,
  type SimpleNoticeProps,
} from "@/lib/react-email/templates/simple-notice";

export type { ReactEmailTemplateId } from "@/lib/react-email/meta";

function buildElement(id: ReactEmailTemplateId, props: unknown): ReactElement {
  switch (id) {
    case "simple-notice": {
      const p = simpleNoticeSchema.parse(props) as SimpleNoticeProps;
      return createElement(SimpleNoticeEmail, p);
    }
    case "password-reset": {
      const p = passwordResetSchema.parse(props) as PasswordResetProps;
      return createElement(PasswordResetEmail, p);
    }
    case "order-receipt": {
      const p = orderReceiptSchema.parse(props) as OrderReceiptProps;
      return createElement(OrderReceiptEmail, p);
    }
    default: {
      const _exhaustive: never = id;
      throw new Error(`Unknown template: ${_exhaustive}`);
    }
  }
}

export async function renderReactEmailTemplate(
  id: ReactEmailTemplateId,
  props: unknown
): Promise<{ html: string; text: string }> {
  const el = buildElement(id, props);
  const [html, text] = await Promise.all([
    render(el, { pretty: true }),
    render(el, { plainText: true }),
  ]);
  return { html, text };
}

export function parseReactEmailProps(id: ReactEmailTemplateId, raw: unknown): unknown {
  const base = z.record(z.string(), z.unknown()).parse(raw);
  switch (id) {
    case "simple-notice":
      return simpleNoticeSchema.parse(base);
    case "password-reset":
      return passwordResetSchema.parse(base);
    case "order-receipt":
      return orderReceiptSchema.parse(base);
    default: {
      const _exhaustive: never = id;
      return _exhaustive;
    }
  }
}
