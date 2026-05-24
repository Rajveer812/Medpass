import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { aadhaarNumber, name, dob } = await req.json();

    if (!aadhaarNumber || aadhaarNumber.replace(/\s/g, '').length !== 12) {
      return NextResponse.json({ error: 'Invalid Aadhaar Number format' }, { status: 400 });
    }

    // SIMULATED e-KYC SANDBOX API
    // We simulate a network call to a provider like Setu/Surepass
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // Zero-storage policy: We do NOT log the Aadhaar number anywhere.
    // In a real app, you would pass it directly to the e-KYC provider in an encrypted payload.

    // Mock verification logic: let's say all 12-digit numbers are valid for the sandbox.
    // We return a mock verification response.
    const isVerified = true;

    return NextResponse.json({
      success: true,
      data: {
        verified: isVerified,
        message: "e-KYC Verification Successful",
        // Notice we do NOT return the Aadhaar number back.
        patientRefId: "REF-" + Math.floor(Math.random() * 1000000)
      }
    });

  } catch (error: any) {
    console.error('Verification Error:', error.message);
    return NextResponse.json(
      { error: 'Failed to verify identity' },
      { status: 500 }
    );
  }
}
