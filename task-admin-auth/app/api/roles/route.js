import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { verifyToken } from '@/utils/jwt';

const prisma = new PrismaClient();

export async function GET(request) {
  try {
  
    const token = request.cookies.get('access_token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const roles = [
      {
        id: 'ADMIN',
        name: 'Admin',
        description: 'Full system access and control',
        permissions: ['all']
      },
      {
        id: 'MANAGER',
        name: 'Manager',
        description: 'Team management and content oversight',
        permissions: ['user_management', 'content_management', 'analytics']
      },
      {
        id: 'USER',
        name: 'User',
        description: 'Basic access to create and manage own content',
        permissions: ['content_creation', 'profile_management']
      }
    ];

    return NextResponse.json(roles);
  } catch (error) {
    console.error('Error fetching roles:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
