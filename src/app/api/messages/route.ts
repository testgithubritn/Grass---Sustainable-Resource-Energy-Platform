import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { error: 'Missing required query param: email' },
        { status: 400 }
      );
    }

    const messages = await db.message.findMany({
      where: { toEmail: email },
      select: {
        id: true,
        fromName: true,
        fromEmail: true,
        toEmail: true,
        listingTitle: true,
        text: true,
        read: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromName, fromEmail, toEmail, listingTitle, text } = body;

    if (!fromName || !fromEmail || !toEmail || !text) {
      return NextResponse.json(
        { error: 'Missing required fields: fromName, fromEmail, toEmail, text' },
        { status: 400 }
      );
    }

    const message = await db.message.create({
      data: {
        fromName,
        fromEmail,
        toEmail,
        listingTitle: listingTitle || null,
        text,
      },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { error: 'Failed to create message' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing required field: id' },
        { status: 400 }
      );
    }

    const message = await db.message.update({
      where: { id },
      data: { read: true },
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error('Error updating message:', error);
    return NextResponse.json(
      { error: 'Failed to update message' },
      { status: 500 }
    );
  }
}
