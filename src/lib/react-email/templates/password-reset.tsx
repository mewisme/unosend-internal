import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as z from "zod";

export const passwordResetSchema = z.object({
  userName: z.string().min(1).max(120),
  resetUrl: z.string().url().max(2000),
  previewText: z.string().max(200).optional(),
});

export type PasswordResetProps = z.infer<typeof passwordResetSchema>;

export function PasswordResetEmail({ userName, resetUrl, previewText }: PasswordResetProps) {
  return (
    <Html>
      <Head />
      {previewText ? <Preview>{previewText}</Preview> : <Preview>Reset your password</Preview>}
      <Body style={body}>
        <Container style={container}>
          <Section style={section}>
            <Heading style={heading}>Password reset</Heading>
            <Text style={text}>Hi {userName},</Text>
            <Text style={text}>We received a request to reset your password. Use the button below.</Text>
            <Section style={{ textAlign: "center" as const, marginTop: "24px" }}>
              <Button href={resetUrl} style={button}>
                Reset password
              </Button>
            </Section>
            <Text style={{ ...text, fontSize: "13px", color: "#666", marginTop: "24px" }}>
              If you did not request this, you can ignore this email.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body = { backgroundColor: "#0b0b0c", fontFamily: "sans-serif", margin: 0, padding: "32px 0" };
const container = { margin: "0 auto", maxWidth: "560px", backgroundColor: "#161618", borderRadius: "10px" };
const section = { padding: "36px 32px" };
const heading = { fontSize: "24px", lineHeight: "1.25", margin: "0 0 12px", color: "#fafafa" };
const text = { fontSize: "15px", lineHeight: "1.6", margin: "0 0 12px", color: "#e5e5e5" };
const button = {
  backgroundColor: "#fafafa",
  color: "#111",
  padding: "12px 24px",
  borderRadius: "8px",
  fontWeight: 600,
  textDecoration: "none",
};
