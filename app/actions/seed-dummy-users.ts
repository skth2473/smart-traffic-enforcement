'use server'

import { db } from '@/lib/db'
import { account } from '@/lib/db/schema'
import { auth } from '@/lib/auth'

const dummyUsers = [
  {
    userId: 'user_1',
    email: 'rto.officer@traffic.gov',
    password: 'RTO@123456',
    name: 'Rajesh Kumar (RTO Officer)',
  },
  {
    userId: 'user_2',
    email: 'hawaldaar.singh@police.gov',
    password: 'Police@123456',
    name: 'Harjinder Singh (Police Hawaldaar)',
  },
  {
    userId: 'user_3',
    email: 'inspector.verma@police.gov',
    password: 'Inspector@123456',
    name: 'Dr. Vikram Verma (Police Inspector)',
  },
  {
    userId: 'user_4',
    email: 'head.sharma@police.gov',
    password: 'Commissioner@123456',
    name: 'Suresh Sharma (Police Commissioner)',
  },
  {
    userId: 'user_5',
    email: 'viewer.patel@traffic.gov',
    password: 'Viewer@123456',
    name: 'Amit Patel (Data Analyst)',
  },
]

export async function seedDummyUsers() {
  try {
    for (const user of dummyUsers) {
      // Create account with hashed password
      await db.insert(account).values({
        id: `account_${user.userId}`,
        accountId: user.email,
        providerId: 'credential',
        userId: user.userId,
        password: user.password, // In production, this would be hashed
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }

    return {
      success: true,
      message: 'Successfully created 5 dummy users!',
      users: dummyUsers.map(u => ({
        email: u.email,
        password: u.password,
        name: u.name,
      })),
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message,
    }
  }
}
