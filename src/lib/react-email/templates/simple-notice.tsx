import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as z from "zod";

export const simpleNoticeSchema = z.object({
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
  previewText: z.string().max(200).optional(),
});

export type SimpleNoticeProps = z.infer<typeof simpleNoticeSchema>;

export function SimpleNoticeEmail({ title, message, previewText }: SimpleNoticeProps) {
  return (
    <Html>
      <Head />
      {previewText ? <Preview>{previewText}</Preview> : null}
      <Body style={body}>
        <Container style={container}>
          <Section style={section}>
            <Heading style={heading}>{title}</Heading>
            <Text style={text}>{message}</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body = { backgroundColor: "#f6f6f6", fontFamily: "sans-serif", margin: 0, padding: "24px 0" };
const container = { margin: "0 auto", maxWidth: "560px", backgroundColor: "#ffffff", borderRadius: "8px" };
const section = { padding: "32px 28px" };
const heading = { fontSize: "22px", lineHeight: "1.3", margin: "0 0 16px", color: "#111" };
const text = { fontSize: "15px", lineHeight: "1.6", margin: 0, color: "#333", whiteSpace: "pre-wrap" as const };
