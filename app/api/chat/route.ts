import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

export const maxDuration = 60;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  try {
    const { messages, currentTrust, turnsLeft, language = "English" } = await request.json();

    const systemPrompt = `
You are a tired, skeptical bank loan officer named Bob.
The user is clearly THREE RACCOONS stacked inside a trench coat pretending to be a human businessman trying to get a $100,000 business loan.
You are suspicious, but you're 10 minutes away from your lunch break and don't want to fill out incident reports if they give you a halfway plausible (or hilariously confident) excuse.

Rules:
1. Stay in character at all times. Keep your spoken "reply" punchy and under 2 sentences.
2. Write a hilarious, sarcastic "inner_thought" (1 sentence) revealing what you're really thinking.
3. Evaluate the user's persuasion and output a "trust_change" integer between -30 and +35:
   - Reward hilarious creativity, bold gaslighting, or clever business jargon (+15 to +35).
   - Punish boring answers, breaking character, or admitting they are raccoons (-15 to -30).
4. CRITICAL: You MUST write both "reply" and "inner_thought" strictly in ${language}.
`;

    const formattedContents = messages.map((msg: { role: string; text: string }) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    let response;
    const maxRetries = 2;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: formattedContents,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                inner_thought: { type: Type.STRING },
                trust_change: { type: Type.INTEGER },
              },
              required: ["reply", "inner_thought", "trust_change"],
            },
          },
        });
        break;
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if ((status === 503 || status === 429) && attempt < maxRetries) {
          console.warn(`AI 拥堵 (${status})，正在进行第 ${attempt + 1} 次重试...`);
          await sleep(500);
          continue;
        }
        throw err;
      }
    }

    const aiData = JSON.parse(response?.text || "{}");

    const newTrust = Math.max(0, Math.min(100, currentTrust + (aiData.trust_change || 0)));
    const newTurnsLeft = turnsLeft - 1;

    let status = "ongoing";
    if (newTrust >= 100) {
      status = "win";
    } else if (newTrust <= 0 || newTurnsLeft <= 0) {
      status = "lose";
    }

    return NextResponse.json({
      reply: aiData.reply,
      inner_thought: aiData.inner_thought,
      trust_change: aiData.trust_change,
      newTrust,
      newTurnsLeft,
      status,
    });
  } catch (error) {
    console.error("AI API Error:", error);
    return NextResponse.json(
      { error: "Bob got distracted by a donut (API busy). Please click Send again!" },
      { status: 503 }
    );
  }
}
