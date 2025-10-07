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

   const permissions = [
      {
        id: '1',
        name: 'Create Users',
        description: 'Create new user accounts',
        category: 'USER_MANAGEMENT',
        granted: true
      },
      {
        id: '2',
        name: 'Edit Users',
        description: 'Edit existing user accounts',
        category: 'USER_MANAGEMENT',
        granted: true
      },
      {
        id: '3',
        name: 'Delete Users',
        description: 'Delete user accounts',
        category: 'USER_MANAGEMENT',
        granted: false
      },
      {
        id: '4',
        name: 'View All Users',
        description: 'View all user accounts',
        category: 'USER_MANAGEMENT',
        granted: true
      },
      {
        id: '5',
        name: 'Create Entries',
        description: 'Create new content entries',
        category: 'CONTENT_MANAGEMENT',
        granted: true
      },
      {
        id: '6',
        name: 'Edit Entries',
        description: 'Edit existing content entries',
        category: 'CONTENT_MANAGEMENT',
        granted: true
      },
      {
        id: '7',
        name: 'Delete Entries',
        description: 'Delete content entries',
        category: 'CONTENT_MANAGEMENT',
        granted: false
      },
      {
        id: '8',
        name: 'Publish Entries',
        description: 'Publish content entries',
        category: 'CONTENT_MANAGEMENT',
        granted: true
      },
      {
        id: '9',
        name: 'System Settings',
        description: 'Modify system configuration',
        category: 'SYSTEM_ADMIN',
        granted: false
      },
      {
        id: '10',
        name: 'Database Access',
        description: 'Direct database access',
        category: 'SYSTEM_ADMIN',
        granted: false
      },
      {
        id: '11',
        name: 'View Analytics',
        description: 'View system analytics and reports',
        category: 'ANALYTICS',
        granted: true
      },
      {
        id: '12',
        name: 'Export Data',
        description: 'Export system data',
        category: 'ANALYTICS',
        granted: true
      },
      {
        id: '13',
        name: 'Security Logs',
        description: 'View security logs',
        category: 'SECURITY',
        granted: false
      },
      {
        id: '14',
        name: 'Permission Management',
        description: 'Manage user permissions',
        category: 'SECURITY',
        granted: true
      }
    ];

    return NextResponse.json(permissions);
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
