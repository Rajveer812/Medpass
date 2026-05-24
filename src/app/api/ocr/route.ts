import { NextResponse } from 'next/server';
import { ImageAnnotatorClient } from '@google-cloud/vision';

let client: ImageAnnotatorClient | null = null;

try {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    client = new ImageAnnotatorClient();
  }
} catch (error) {
  console.warn("Vision API client could not be initialized, falling back to mock mode.", error);
}

export async function POST(req: Request) {
  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const useMock = !client;
    
    if (useMock) {
      console.log("Using Mock OCR Response...");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return NextResponse.json({
        success: true,
        data: {
          name: "Rajveer Jain",
          dob: "1990-01-01",
          idNumber: "1234-5678-9012"
        },
        isMock: true
      });
    }

    const [result] = await client!.textDetection({
      image: { content: base64Data },
    });

    const detections = result.textAnnotations;
    const text = detections && detections.length > 0 ? detections[0].description : '';
    
    let name = "Patient (Parsed)";
    let dob = "Unknown";
    let idNumber = "Unknown";

    if (text) {
      const dobMatch = text.match(/(?:DOB|Date of Birth|YOB)[\s:]*([\d/]+)/i);
      if (dobMatch) dob = dobMatch[1];

      const idMatch = text.match(/\b\d{4}\s?\d{4}\s?\d{4}\b/);
      if (idMatch) idNumber = idMatch[0];
    }

    return NextResponse.json({
      success: true,
      data: {
        name,
        dob,
        idNumber,
        rawText: text 
      },
      isMock: false
    });

  } catch (error: any) {
    console.error('OCR Error:', error);
    return NextResponse.json(
      { error: 'Failed to process image', details: error.message },
      { status: 500 }
    );
  }
}
