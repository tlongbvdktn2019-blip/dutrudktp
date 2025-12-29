import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// PUT update account
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { username, password, role, unitId } = body;

        // Check if username is being changed and already exists
        if (username) {
            const existing = await prisma.user.findFirst({
                where: {
                    username,
                    NOT: { id },
                },
            });

            if (existing) {
                return NextResponse.json(
                    { error: "Tên đăng nhập đã tồn tại" },
                    { status: 400 }
                );
            }
        }

        const updateData: any = {
            username,
            role,
            unitId: unitId || null,
        };

        // Only update password if provided
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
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

        return NextResponse.json(userWithoutPassword);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to update account" },
            { status: 500 }
        );
    }
}

// DELETE account
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        await prisma.user.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Account deleted successfully" });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to delete account" },
            { status: 500 }
        );
    }
}

// POST reset password
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { action } = body;

        if (action === "reset-password") {
            // Generate random password
            const newPassword = Math.random().toString(36).slice(-8);
            const hashedPassword = await bcrypt.hash(newPassword, 10);

            await prisma.user.update({
                where: { id },
                data: { password: hashedPassword },
            });

            return NextResponse.json({
                message: "Password reset successfully",
                newPassword // In production, send via email instead
            });
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to reset password" },
            { status: 500 }
        );
    }
}
