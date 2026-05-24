import { NextResponse } from 'next/server';
import { getFirebaseAdmin } from '@/lib/firebase';
import * as admin from 'firebase-admin';
import { addMockTicket } from '../admin/tickets/route';

// Mock Roster Simulation
const doctorRoster: Record<string, { name: string, room: string }[]> = {
  "Cardiology": [{ name: "Dr. Sharma", room: "301" }, { name: "Dr. Iyer", room: "302" }],
  "Neurology": [{ name: "Dr. Gupta", room: "405" }],
  "Orthopedics": [{ name: "Dr. Reddy", room: "112" }],
  "General Medicine": [{ name: "Dr. Mehta", room: "204" }, { name: "Dr. Singh", room: "205" }],
};

export async function POST(req: Request) {
  try {
    const ticketData = await req.json();
    const app = getFirebaseAdmin();

    if (!ticketData || !ticketData.name) {
      return NextResponse.json({ error: 'Invalid ticket data' }, { status: 400 });
    }

    const ticketNumber = Math.floor(Math.random() * 1000) + 1;
    const department = ticketData.triage?.primaryDepartment || "General Medicine";

    // Assign a doctor based on department
    const availableDoctors = doctorRoster[department] || doctorRoster["General Medicine"];
    const assignedDoctor = availableDoctors[Math.floor(Math.random() * availableDoctors.length)];

    let queuePosition = Math.floor(Math.random() * 5) + 1; // Default mock queue
    let estimatedWaitMins = queuePosition * 4; // Mock 4 mins per patient

    let finalTicket: any = {
      ...ticketData,
      ticketNumber,
      department,
      assignedDoctor: assignedDoctor.name,
      roomNumber: assignedDoctor.room,
      estimatedWaitMins,
      createdAt: new Date().toISOString(),
      status: "WAITING"
    };

    if (app && admin.firestore) {
      finalTicket.createdAt = admin.firestore.FieldValue.serverTimestamp();
      const db = app.firestore();
      
      const snapshot = await db.collection("tickets")
        .where("assignedDoctor", "==", assignedDoctor.name)
        .where("status", "==", "WAITING")
        .count()
        .get();
      
      queuePosition = snapshot.data().count + 1;
      estimatedWaitMins = queuePosition * 5; // 5 mins per patient wait
      
      finalTicket.estimatedWaitMins = estimatedWaitMins;

      const docRef = await db.collection("tickets").add(finalTicket);
      finalTicket.id = docRef.id;
    } else {
      console.log("Firebase not configured, using mock response.");
      finalTicket.id = "MOCK-" + ticketNumber;
      finalTicket.createdAt = new Date().toISOString();
      addMockTicket(finalTicket);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: finalTicket.id,
        ticketNumber,
        department,
        assignedDoctor: assignedDoctor.name,
        roomNumber: assignedDoctor.room,
        queuePosition,
        estimatedWaitMins
      }
    });

  } catch (error: any) {
    console.error('Ticket Generation Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate ticket' },
      { status: 500 }
    );
  }
}
