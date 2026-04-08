import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { registerSchema, parseWithZod, formatZodErrors } from "@/lib/validations"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const validation = parseWithZod(registerSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: "Datos de registro inválidos",
          details: formatZodErrors(validation.errors)
        },
        { status: 400 }
      )
    }

    const { name, email, password } = validation.data

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "Este email ya está registrado" },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "user",
        savedZones: [],
      },
    })

    return NextResponse.json({
      message: "Usuario registrado exitosamente",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Error al registrar el usuario" },
      { status: 500 }
    )
  }
}
