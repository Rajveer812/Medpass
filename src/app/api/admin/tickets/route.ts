import { NextResponse } from 'next/server';
import { getFirebaseAdmin } from '@/lib/firebase';

// In-memory fallback if Firebase isn't configured
const mockTicketsStore: any[] = [];

// Helper to allow kiosk to push mock tickets here if firebase fails
export function addMockTicket(ticket: any) {
  mockTicketsStore.unshift(ticket);
}

export async function GET(req: Request) {
  try {
    const app = getFirebaseAdmin();

    if (!app) {
      return NextResponse.json({
        success: true,
        data: mockTicketsStore
      });
    }

    const db = app.firestore();
    const snapshot = await db.collection("tickets")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();
      
    const tickets = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return NextResponse.json({
      success: true,
      data: tickets
    });

  } catch (error: any) {
    console.error('Admin Tickets Fetch Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tickets' },
      { status: 500 }
    );
  }
}
