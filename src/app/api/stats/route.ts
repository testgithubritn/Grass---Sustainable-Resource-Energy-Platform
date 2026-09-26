import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get('email');

    const [
      totalListings,
      totalIndustries,
      totalLands,
      totalLoans,
      totalMessages,
      unreadMessages,
    ] = await Promise.all([
      db.listing.count(),
      db.industry.count(),
      db.land.count(),
      db.loan.count(),
      db.message.count(),
      email
        ? db.message.count({ where: { toEmail: email, read: false } })
        : db.message.count({ where: { read: false } }),
    ]);

    return NextResponse.json({
      totalListings,
      totalIndustries,
      totalLands,
      totalLoans,
      totalMessages,
      unreadMessages,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
