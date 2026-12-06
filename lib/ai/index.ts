// AI artwork provider abstraction. Implement a provider (Replicate, OpenAI, Stability...) here.
// The AI output is only ever used as a REFERENCE image for the fusion engine, never as the QR itself.
export interface AiRequest { prompt: string; referenceImage?: Buffer; style: string }
export async function generateArtwork(_req: AiRequest): Promise<Buffer> {
  if (!process.env.AI_API_KEY) throw new Error("AI_API_KEY is not configured on the server.");
  throw new Error("AI provider not implemented yet (Phase 4).");
}
