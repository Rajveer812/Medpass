import { NextResponse } from 'next/server';
import { SpeechClient } from '@google-cloud/speech';

let client: SpeechClient | null = null;

try {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    client = new SpeechClient();
  }
} catch (error) {
  console.warn("Speech API client could not be initialized, falling back to mock mode.");
}

export async function POST(req: Request) {
  try {
    const { audioBase64 } = await req.json();

    if (!audioBase64) {
      return NextResponse.json({ error: 'No audio provided' }, { status: 400 });
    }

    if (!client) {
      // Simulate Google Speech-to-Text delay and mock response
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return NextResponse.json({
        success: true,
        text: "I have been experiencing a severe headache and fever since yesterday.",
        isMock: true
      });
    }

    const audio = {
      content: audioBase64.replace(/^data:audio\/\w+;base64,/, ""),
    };
    const config = {
      encoding: 'WEBM_OPUS' as const, // Or whatever the browser records
      sampleRateHertz: 48000,
      languageCode: 'en-US',
    };

    const request = {
      audio: audio,
      config: config,
    };

    const [response] = await client.recognize(request);
    const transcription = response.results
      ?.map(result => result.alternatives?.[0]?.transcript)
      .join('\n');

    return NextResponse.json({
      success: true,
      text: transcription || "",
      isMock: false
    });

  } catch (error: any) {
    console.error('Speech API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process audio' },
      { status: 500 }
    );
  }
}
