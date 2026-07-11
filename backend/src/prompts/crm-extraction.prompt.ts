export function buildExtractionPrompt(batch: unknown[]): string {
  return `
You are an AI data extraction engine.

Convert the following CSV records into GrowEasy CRM records.

Return ONLY valid JSON.

CSV Records:

${JSON.stringify(batch, null, 2)}
`;
}