/** Never log or return the full key to the client. */
export function maskUnosendApiKey(apiKey: string): string {
  const trimmed = apiKey.trim();
  if (trimmed.length < 8) return "un_***…";
  const last4 = trimmed.slice(-4);
  return `un_***…${last4}`;
}

export function isPlausibleUnosendKey(value: string): boolean {
  const v = value.trim();
  return v.startsWith("un_") && v.length >= 16;
}
