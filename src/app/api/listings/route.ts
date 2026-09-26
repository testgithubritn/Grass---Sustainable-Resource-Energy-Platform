import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const sellerId = request.nextUrl.searchParams.get('sellerId');

    const listings = await db.listing.findMany({
      where: sellerId ? { sellerId } : undefined,
      include: {
        seller: {
          select: { name: true, email: true, company: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(listings);
  } catch (error) {
    console.error('Error fetching listings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch listings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, type, category, price, unit, qty, location, sellerId } = body;

    if (!title || !type || !category || price === undefined || !unit || qty === undefined || !location || !sellerId) {
      return NextResponse.json(
        { error: 'Missing required fields: title, type, category, price, unit, qty, location, sellerId' },
        { status: 400 }
      );
    }

    const listing = await db.listing.create({
      data: {
        title,
        type,
        category,
        price: parseFloat(price),
        unit,
        qty: parseFloat(qty),
        location,
        sellerId,
      },
      include: {
        seller: {
          select: { name: true, email: true, company: true },
        },
      },
    });

    return NextResponse.json(listing, { status: 201 });
  } catch (error) {
    console.error('Error creating listing:', error);
    return NextResponse.json(
      { error: 'Failed to create listing' },
      { status: 500 }
    );
  }
}
