import { NextResponse } from 'next/server';
import { ImageAnnotatorClient } from '@google-cloud/vision';
import { GoogleGenerativeAI } from '@google/generative-ai';

let client: ImageAnnotatorClient | null = null;
try {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    client = new ImageAnnotatorClient();
  }
} catch (error) {
  console.warn("Vision API client could not be initialized.");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    
    let rawText = "";

    if (!client) {
      // Mock Vision API extraction
      await new Promise(r => setTimeout(r, 1500));
      rawText = "Patient Name: John Doe. Date: 12/04/2025. Rx: Metoprolol 50mg OD. Diagnosis: Hypertension, mild asthmatic symptoms.";
    } else {
      const [result] = await client.textDetection({
        image: { content: base64Data },
      });
      const detections = result.textAnnotations;
      rawText = detections && detections.length > 0 ? detections[0].description || "" : "";
    }

    if (!rawText.trim()) {
      return NextResponse.json({ success: false, error: "No text found in document." });
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: "You are a medical summarization AI. Extract the most important medical history, prescriptions, and diagnoses from the raw OCR text. Provide a highly concise summary in exactly 2 sentences. Do not include introductory text."
    });
    
    const result = await model.generateContent(rawText);
    const summary = result.response.text();

    return NextResponse.json({
      success: true,
      data: {
        summary: summary.trim(),
        rawText: rawText
      }
    });

  } catch (error: any) {
    console.error('History OCR Error:', error);
    return NextResponse.json(
      { error: 'Failed to process document' },
      { status: 500 }
    );
  }
}
