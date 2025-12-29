import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET single unit
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const unit = await prisma.unit.findUnique({
            where: { id },
        });

        if (!unit) {
            return NextResponse.json({ error: "Unit not found" }, { status: 404 });
        }

        return NextResponse.json(unit);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch unit" },
            { status: 500 }
        );
    }
}

// PUT update unit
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
        const {
            code,
            name,
            phone,
            address,
            type,
            contactPerson,
            contactPhone,
            contactEmail,
        } = body;

        // Check if code is being changed and already exists
        if (code) {
            const existing = await prisma.unit.findFirst({
                where: {
                    code,
                    NOT: { id },
                },
            });

            if (existing) {
                return NextResponse.json(
                    { error: "Mã đơn vị đã tồn tại" },
                    { status: 400 }
                );
            }
        }

        const unit = await prisma.unit.update({
            where: { id },
            data: {
                code,
                name,
                phone,
                address,
                type,
                contactPerson,
                contactPhone,
                contactEmail,
            },
        });

        return NextResponse.json(unit);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to update unit" },
            { status: 500 }
        );
    }
}

// DELETE unit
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
        // Check if unit has users or entries
        const unit = await prisma.unit.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { users: true, procurementEntries: true }
                }
            }
        });

        if (!unit) {
            return NextResponse.json({ error: "Unit not found" }, { status: 404 });
        }

        if (unit._count.users > 0 || unit._count.procurementEntries > 0) {
            return NextResponse.json(
                { error: "Không thể xóa đơn vị có tài khoản hoặc dự trù liên kết" },
                { status: 400 }
            );
        }

        await prisma.unit.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Unit deleted successfully" });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to delete unit" },
            { status: 500 }
        );
    }
}
