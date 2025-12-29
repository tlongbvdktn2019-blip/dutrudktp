import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import { parseExcelFile, validateCatalogItem } from "@/lib/excel-import";
import type { PackageType } from "@prisma/client";

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await context.params;

        // Get the package to verify it exists and get its type
        const pkg = await prisma.procurementPackage.findUnique({
            where: { id },
        });

        if (!pkg) {
            return NextResponse.json(
                { error: "Gói thầu không tồn tại" },
                { status: 404 }
            );
        }

        // Parse multipart form data
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json(
                { error: "Vui lòng chọn file để upload" },
                { status: 400 }
            );
        }

        // Validate file type
        const fileName = file.name.toLowerCase();
        if (!fileName.endsWith(".xlsx") && !fileName.endsWith(".xls")) {
            return NextResponse.json(
                { error: "Chỉ chấp nhận file Excel (.xlsx, .xls)" },
                { status: 400 }
            );
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Parse Excel file
        let catalogItems;
        try {
            catalogItems = parseExcelFile(buffer, pkg.type as PackageType);
        } catch (error: any) {
            return NextResponse.json(
                { error: error.message || "Lỗi khi đọc file Excel" },
                { status: 400 }
            );
        }

        if (catalogItems.length === 0) {
            return NextResponse.json(
                { error: "File Excel không có dữ liệu hợp lệ" },
                { status: 400 }
            );
        }

        // Validate items
        const validationErrors: string[] = [];
        catalogItems.forEach((item, index) => {
            const errors = validateCatalogItem(item);
            if (errors.length > 0) {
                validationErrors.push(
                    `Dòng ${index + 2}: ${errors.join(", ")}`
                );
            }
        });

        if (validationErrors.length > 0) {
            return NextResponse.json(
                {
                    error: "Dữ liệu không hợp lệ",
                    details: validationErrors.slice(0, 10), // Limit to first 10 errors
                },
                { status: 400 }
            );
        }

        // Delete existing catalog items for this package
        await prisma.drugCatalogItem.deleteMany({
            where: { packageId: id },
        });

        // Insert new catalog items
        const createdItems = await prisma.drugCatalogItem.createMany({
            data: catalogItems.map((item) => ({
                packageId: id,
                ...item,
            })),
        });

        return NextResponse.json({
            success: true,
            count: createdItems.count,
            message: `Đã nhập thành công ${createdItems.count} mục danh mục`,
        });
    } catch (error) {
        console.error("Error uploading catalog file:", error);
        return NextResponse.json(
            { error: "Có lỗi xảy ra khi xử lý file" },
            { status: 500 }
        );
    }
}
