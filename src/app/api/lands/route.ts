import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const lands = await db.land.findMany({
      include: {
        owner: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(lands);
  } catch (error) {
    console.error('Error fetching lands:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lands' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { area, size, usage, rent, ownerId } = body;

    if (!area || size === undefined || !usage || rent === undefined || !ownerId) {
      return NextResponse.json(
        { error: 'Missing required fields: area, size, usage, rent, ownerId' },
        { status: 400 }
      );
    }

    const land = await db.land.create({
      data: {
        area,
        size: parseFloat(size),
        usage,
        rent: parseFloat(rent),
        ownerId,
      },
      include: {
        owner: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json(land, { status: 201 });
  } catch (error) {
    console.error('Error creating land:', error);
    return NextResponse.json(
      { error: 'Failed to create land' },
      { status: 500 }
    );
  }
}
