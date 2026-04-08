/**
 * Prisma client singleton with connection pooling
 * @packageDocumentation
 */
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool, PoolConfig } from 'pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  pool: Pool | undefined
}

/**
 * Create Prisma client with pg adapter and connection pooling
 * Falls back to mock client if DATABASE_URL is not set
 */
function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    console.warn('DATABASE_URL not set, using mock Prisma client')
    return createMockPrismaClient()
  }

  try {
    const poolConfig: PoolConfig = {
      connectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    }

    const pool = new Pool(poolConfig)
    const adapter = new PrismaPg(pool)

    const client = new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    })

    globalForPrisma.pool = pool

    return client
  } catch (error) {
    console.warn('Failed to create Prisma client:', error)
    return createMockPrismaClient()
  }
}

/**
 * Create mock Prisma client for development without database
 * Returns empty arrays/nulls to allow UI testing
 */
function createMockPrismaClient() {
  return {
    report: {
      findMany: async () => [],
      count: async () => 0,
      findUnique: async () => null,
      create: async (data: unknown) => data,
      update: async (data: unknown) => data,
    },
    property: {
      findMany: async () => [],
      count: async () => 0,
      findUnique: async () => null,
      create: async (data: unknown) => data,
      update: async (data: unknown) => data,
    },
    user: {
      findUnique: async () => null,
      findMany: async () => [],
      create: async (data: unknown) => data,
      update: async (data: unknown) => data,
    },
    $connect: async () => {},
    $disconnect: async () => {},
  } as unknown as PrismaClient
}

/**
 * Prisma client singleton - reuse in development to avoid connection exhaustion
 */
export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
