import { User } from '@prisma/client'

export type UserWithPassword = User & { password: string | null }
