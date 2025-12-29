import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// GET all accounts
export async function GET() {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const accounts = await prisma.user.findMany({
            orderBy: { username: "asc" },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    }
                }
            }
        });

        // Don't send passwords to client
        const accountsWithoutPassword = accounts.map(({ password, ...account }) => account);

        return NextResponse.json(accountsWithoutPassword);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch accounts" },
            { status: 500 }
        );
    }
}

// POST create new account
export async function POST(request: Request) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { username, password, role, unitId } = body;

        // Validate required fields
        if (!username || !password || !role) {
            return NextResponse.json(
                { error: "Thiếu thông tin bắt buộc" },
                { status: 400 }
            );
        }

        // Check if username already exists
        const existing = await prisma.user.findUnique({
            where: { username },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Tên đăng nhập đã tồn tại" },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                role,
                unitId: unitId || null,
            },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    }
                }
            }
        });

        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json(userWithoutPassword, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to create account" },
            { status: 500 }
        );
    }
}
