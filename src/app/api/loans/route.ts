import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const loans = await db.loan.findMany({
      include: {
        applicant: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(loans);
  } catch (error) {
    console.error('Error fetching loans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, tenure, applicantId } = body;

    if (!amount || !tenure || !applicantId) {
      return NextResponse.json(
        { error: 'Missing required fields: amount, tenure, applicantId' },
        { status: 400 }
      );
    }

    const loan = await db.loan.create({
      data: {
        amount: parseFloat(amount),
        tenure,
        date: new Date().toISOString().split('T')[0],
        applicantId,
      },
      include: {
        applicant: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json(loan, { status: 201 });
  } catch (error) {
    console.error('Error creating loan:', error);
    return NextResponse.json(
      { error: 'Failed to create loan' },
      { status: 500 }
    );
  }
}
