import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Row,
  Column,
  Section,
  Text,
} from "@react-email/components";
import * as z from "zod";

export const orderReceiptSchema = z.object({
  orderId: z.string().min(1).max(80),
  total: z.string().min(1).max(40),
  itemLine: z.string().min(1).max(500),
  previewText: z.string().max(200).optional(),
});

export type OrderReceiptProps = z.infer<typeof orderReceiptSchema>;

export function OrderReceiptEmail({ orderId, total, itemLine, previewText }: OrderReceiptProps) {
  return (
    <Html>
      <Head />
      {previewText ? <Preview>{previewText}</Preview> : <Preview>Order {orderId}</Preview>}
      <Body style={body}>
        <Container style={container}>
          <Section style={section}>
            <Heading style={heading}>Receipt</Heading>
            <Text style={text}>Order <strong>{orderId}</strong></Text>
            <Hr style={hr} />
            <Text style={{ ...text, whiteSpace: "pre-wrap" as const }}>{itemLine}</Text>
            <Hr style={hr} />
            <Row>
              <Column>
                <Text style={{ ...text, margin: 0 }}>Total</Text>
              </Column>
              <Column align="right">
                <Text style={{ ...text, margin: 0, fontWeight: 700 }}>{total}</Text>
              </Column>
            </Row>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body = { backgroundColor: "#f4f4f5", fontFamily: "sans-serif", margin: 0, padding: "24px 0" };
const container = { margin: "0 auto", maxWidth: "560px", backgroundColor: "#ffffff", borderRadius: "8px" };
const section = { padding: "28px 24px" };
const heading = { fontSize: "22px", margin: "0 0 8px", color: "#111" };
const text = { fontSize: "15px", lineHeight: "1.55", margin: "0 0 12px", color: "#333" };
const hr = { borderColor: "#e4e4e7", margin: "16px 0" };
