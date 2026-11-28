import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { LEVELS } from "@/app/lib/levels";

export const maxDuration = 60;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  try {
    const {
      messages,
      currentTrust,
      turnsLeft,
      language = "English",
      levelId = "raccoon-bank",
    } = await request.json();

    const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];

    const systemPrompt = `
${level.systemPrompt}

Strict Output Rules:
1. Stay in character at all times. Keep your spoken "reply" punchy and under 2 sentences.
2. Write a hilarious, sarcastic "inner_thought" (1 sentence) revealing what you're really thinking.
3. Output a "trust_change" integer between -35 and +35 based on how convincing or funny the user is.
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
      { error: "The NPC got distracted (API busy). Please click Send again!" },
      { status: 503 }
    );
  }
}
