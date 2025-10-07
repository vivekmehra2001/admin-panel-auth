import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { verifyAccessToken } from '@/utils/jwt';

const prisma = new PrismaClient();

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const { role, granted } = await request.json();


    const token = request.cookies.get('access_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }


    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }


    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    return NextResponse.json({
      message: 'Permission updated successfully',
      permissionId: id,
      role,
      granted
    });

  } catch (error) {
    console.error('Error toggling permission:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
