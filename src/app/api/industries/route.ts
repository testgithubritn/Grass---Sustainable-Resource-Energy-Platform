import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const industries = await db.industry.findMany({
      include: {
        owner: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(industries);
  } catch (error) {
    console.error('Error fetching industries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch industries' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { company, type, gst, ownerId } = body;

    if (!company || !type || !gst || !ownerId) {
      return NextResponse.json(
        { error: 'Missing required fields: company, type, gst, ownerId' },
        { status: 400 }
      );
    }

    const industry = await db.industry.create({
      data: {
        company,
        type,
        gst,
        ownerId,
      },
      include: {
        owner: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json(industry, { status: 201 });
  } catch (error) {
    console.error('Error creating industry:', error);
    return NextResponse.json(
      { error: 'Failed to create industry' },
      { status: 500 }
    );
  }
}
