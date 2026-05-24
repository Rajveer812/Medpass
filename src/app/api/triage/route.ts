import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || "");

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!apiKey) {
      console.warn("No GEMINI_API_KEY found, using mock.");
      await new Promise(r => setTimeout(r, 1500));
      if (messages.length >= 6) {
        return NextResponse.json({
          role: "assistant",
          content: JSON.stringify({
            symptomsSummary: "Mock severe headache and fever",
            primaryDepartment: "General Medicine",
            emergencyPriorityScore: 3
          }),
          isFinal: true
        });
      }
      return NextResponse.json({
        role: "assistant",
        content: "Mock: How long have you been experiencing this symptom?",
        isFinal: false
      });
    }

    const isFinalTurn = messages.length >= 6; // User said hi (1), AI asked Q1 (2), User A1 (3), AI Q2 (4), User A2 (5), AI Q3 (6), User A3 (7). Actually:
    // M0: AI: "Hi..." (1)
    // M1: User A1 (2)
    // M2: AI Q2 (3)
    // M3: User A2 (4)
    // M4: AI Q3 (5)
    // M5: User A3 (6) -> Now we need final JSON.

    const systemPrompt = isFinalTurn
      ? `You are an administrative hospital OPD triage assistant. You have asked 3 questions. Now, based on the conversation, output ONLY a valid structured JSON object containing exactly these fields: { "symptomsSummary": string, "primaryDepartment": string, "emergencyPriorityScore": number (1-5) }. IMPORTANT: Translate the patient's native responses into standard medical English terms for the symptomsSummary. Do NOT wrap in markdown blocks, just return raw JSON.`
      : `You are an administrative hospital OPD triage assistant. Ask exactly 3 targeted questions one by one to understand the patient's current symptoms. You understand multiple languages, but reply in the language the patient uses. You are currently on question ${(messages.length / 2) + 1}. Do NOT provide any medical diagnoses or advice. Remain conversational but concise.`;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: systemPrompt 
    });

    const formattedHistory = messages
      .slice(0, -1)
      .filter((msg: any, index: number) => !(index === 0 && msg.role === 'assistant'))
      .map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        temperature: 0.2,
      }
    });

    const latestUserMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage(latestUserMessage);
    const responseText = result.response.text();

    return NextResponse.json({
      role: "assistant",
      content: responseText,
      isFinal: isFinalTurn
    });

  } catch (error: any) {
    console.error('Triage AI Error:', error);
    return NextResponse.json(
      { error: 'Failed to process triage' },
      { status: 500 }
    );
  }
}
