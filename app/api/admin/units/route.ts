import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET all units
export async function GET() {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const units = await prisma.unit.findMany({
            orderBy: { code: "asc" },
            include: {
                _count: {
                    select: { users: true, procurementEntries: true }
                }
            }
        });

        return NextResponse.json(units);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch units" },
            { status: 500 }
        );
    }
}

// POST create new unit
export async function POST(request: Request) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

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

        // Check if code already exists
        const existing = await prisma.unit.findUnique({
            where: { code },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Mã đơn vị đã tồn tại" },
                { status: 400 }
            );
        }

        const unit = await prisma.unit.create({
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

        return NextResponse.json(unit, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to create unit" },
            { status: 500 }
        );
    }
}
