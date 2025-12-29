"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { getPackageTypeLabel } from "@/lib/excel-generator";

type SummaryItem = {
    id: string;
    soLuong: number | null;
    soLuongDaSuDung: number | null;
    giaDungNghi: number | null;
    giaiTrinhVuot: string | null;
    ghiChu: string | null;
    stt: number | null;
    sttThongTu: string | null;
    maThuoc: string | null;
    tenThuoc: string | null;
    hoatChat: string | null;
    hamLuong: string | null;
    dangBaoChe: string | null;
    duongDung: string | null;
    donViTinh: string | null;
    nhomTCKT: string | null;
    giaKeHoach: number | null;
    soLuongKeHoach: number | null;
    thanhPhanThuoc: string | null;
    tenViThuoc: string | null;
    tenDuocLieu: string | null;
    tenKhoaHoc: string | null;
    boPhanDung: string | null;
    phuongPhapCheBien: string | null;
    tieuChuanChatLuong: string | null;
    unitName: string;
    unitCode: string;
};

type PackageDetails = {
    id: string;
    code: string;
    name: string;
    type: string;
    showPlanPrice: boolean;
};

type SummaryData = {
    package: PackageDetails;
    items: SummaryItem[];
    totalApprovedUnits: number;
};

export default function Summary1Page({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [data, setData] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(true);
    const [packageId, setPackageId] = useState("");

    useEffect(() => {
        params.then((resolvedParams) => {
            setPackageId(resolvedParams.id);
            fetchSummaryData(resolvedParams.id);
        });
    }, []);

    const fetchSummaryData = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/approval-packages/${id}/summary-1`);
            if (res.ok) {
                const result = await res.json();
                setData(result);
            } else {
                console.error("Failed to fetch summary data");
            }
        } catch (error) {
            console.error("Error fetching summary data:", error);
        } finally {
            setLoading(false);
        }
    };

    const getPackageTypeColumns = (type: string) => {
        switch (type) {
            case "BIET_DUOC_GOC":
            case "VACCIN":
                return ["tenThuoc", "hoatChat", "hamLuong", "dangBaoChe", "duongDung"];
            case "GENERIC":
                return ["hoatChat", "hamLuong", "dangBaoChe", "duongDung"];
            case "DONG_Y":
                return ["tenThuoc", "thanhPhanThuoc", "dangBaoChe"];
            case "VI_THUOC":
            case "VI_THUOC_DANG_BAO_CHE":
                return ["tenViThuoc", "tenKhoaHoc", "boPhanDung"];
            case "DUOC_LIEU":
            case "DUOC_LIEU_BAN_THANH_PHAM":
                return ["tenDuocLieu", "tenKhoaHoc", "boPhanDung", "phuongPhapCheBien", "tieuChuanChatLuong"];
            default:
                return ["tenThuoc"];
        }
    };

    const renderColumnHeader = (column: string) => {
        const headers: Record<string, string> = {
            tenThuoc: "Tên thuốc",
            hoatChat: "Hoạt chất",
            hamLuong: "Hàm lượng",
            dangBaoChe: "Dạng bào chế",
            duongDung: "Đường dùng",
            thanhPhanThuoc: "Thành phần thuốc",
            tenViThuoc: "Tên vị thuốc",
            tenDuocLieu: "Tên dược liệu",
            tenKhoaHoc: "Tên khoa học",
            boPhanDung: "Bộ phận dùng",
            phuongPhapCheBien: "Phương pháp chế biến",
            tieuChuanChatLuong: "Tiêu chuẩn chất lượng",
        };
        return headers[column] || column;
    };

    const renderColumnValue = (item: SummaryItem, column: string) => {
        return (item as any)[column] || "—";
    };

    const handleExportExcel = () => {
        if (!data) return;

        // Prepare headers based on package type
        const headers = [
            "STT",
            "Mã thuốc",
            ...typeColumns.map(col => renderColumnHeader(col)),
            "Đơn vị tính",
            "Nhóm TCKT",
        ];

        if (data.package.showPlanPrice) {
            headers.push("Giá kế hoạch", "SL kế hoạch");
        }

        headers.push(
            "SL dự trù",
            "SL đã dùng",
            "Giá dự nghị",
            "Thành tiền theo đơn giá kế hoạch",
            "Giải trình vượt",
            "Ghi chú",
            "Đơn vị dự trù",
            "Mã đơn vị"
        );

        // Prepare data rows
        const rows = data.items.map((item, index) => {
            const row: any[] = [
                index + 1,  // Sequential numbering
                item.maThuoc || "",
            ];

            // Add package-type-specific columns
            typeColumns.forEach(col => {
                row.push(renderColumnValue(item, col));
            });

            row.push(
                item.donViTinh || "",
                item.nhomTCKT || ""
            );

            if (data.package.showPlanPrice) {
                row.push(
                    item.giaKeHoach || "",
                    item.soLuongKeHoach || ""
                );
            }

            row.push(
                item.soLuong || "",
                item.soLuongDaSuDung || "",
                item.giaDungNghi || "",
                item.giaKeHoach && item.soLuong ? item.giaKeHoach * item.soLuong : "",
                item.giaiTrinhVuot || "",
                item.ghiChu || "",
                item.unitName,
                item.unitCode
            );

            return row;
        });

        // Create workbook
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);

        // Set column widths
        const colWidths = headers.map(() => ({ wch: 15 }));
        ws["!cols"] = colWidths;

        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, "Tổng hợp 1");

        // Generate filename
        const filename = `TongHop1_${data.package.code}_${new Date().toISOString().split("T")[0]}.xlsx`;

        // Download
        XLSX.writeFile(wb, filename);
    };

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    if (!data) {
        return <div className="p-8">Không tìm thấy dữ liệu</div>;
    }

    const typeColumns = getPackageTypeColumns(data.package.type);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/quan-tri/duyet-du-tru/${packageId}`)}
                >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Quay lại
                </Button>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">
                        Tổng hợp 1 - {data.package.code}
                    </h1>
                    <p className="text-muted-foreground">
                        {data.package.name} ({getPackageTypeLabel(data.package.type as any)})
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Số đơn vị đã duyệt: <strong>{data.totalApprovedUnits}</strong>
                    </p>
                </div>
            </div>

            {/* Items Table */}
            <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                        Danh sách thuốc dự trù đã duyệt ({data.items.length} mục)
                    </h2>
                    <Button
                        variant="default"
                        size="sm"
                        onClick={handleExportExcel}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        <Download className="h-4 w-4 mr-1" />
                        Xuất Excel
                    </Button>
                </div>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-16">STT</TableHead>
                                <TableHead>Mã thuốc</TableHead>
                                {typeColumns.map((col) => (
                                    <TableHead key={col}>{renderColumnHeader(col)}</TableHead>
                                ))}
                                <TableHead>Đơn vị tính</TableHead>
                                <TableHead>Nhóm TCKT</TableHead>
                                {data.package.showPlanPrice && (
                                    <>
                                        <TableHead className="text-right">Giá kế hoạch</TableHead>
                                        <TableHead className="text-right">SL kế hoạch</TableHead>
                                    </>
                                )}
                                <TableHead className="text-right bg-blue-50">SL dự trù</TableHead>
                                <TableHead className="text-right bg-blue-50">SL đã dùng</TableHead>
                                <TableHead className="text-right bg-blue-50">Giá dự nghị</TableHead>
                                <TableHead className="text-right bg-yellow-50">Thành tiền theo đơn giá kế hoạch</TableHead>
                                <TableHead className="bg-blue-50">Giải trình vượt</TableHead>
                                <TableHead className="bg-blue-50">Ghi chú</TableHead>
                                <TableHead className="bg-green-50 font-semibold">Đơn vị dự trù</TableHead>
                                <TableHead className="bg-green-50 font-semibold">Mã đơn vị</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.items.length > 0 ? (
                                data.items.map((item, index) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="text-center">
                                            {index + 1}
                                        </TableCell>
                                        <TableCell className="font-mono text-sm">
                                            {item.maThuoc || "—"}
                                        </TableCell>
                                        {typeColumns.map((col) => (
                                            <TableCell key={col}>
                                                {renderColumnValue(item, col)}
                                            </TableCell>
                                        ))}
                                        <TableCell>{item.donViTinh || "—"}</TableCell>
                                        <TableCell>{item.nhomTCKT || "—"}</TableCell>
                                        {data.package.showPlanPrice && (
                                            <>
                                                <TableCell className="text-right">
                                                    {item.giaKeHoach
                                                        ? formatCurrency(item.giaKeHoach)
                                                        : "—"}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {item.soLuongKeHoach?.toLocaleString() || "—"}
                                                </TableCell>
                                            </>
                                        )}
                                        <TableCell className="text-right bg-blue-50 font-semibold">
                                            {item.soLuong?.toLocaleString() || "—"}
                                        </TableCell>
                                        <TableCell className="text-right bg-blue-50">
                                            {item.soLuongDaSuDung?.toLocaleString() || "—"}
                                        </TableCell>
                                        <TableCell className="text-right bg-blue-50">
                                            {item.giaDungNghi
                                                ? formatCurrency(item.giaDungNghi)
                                                : "—"}
                                        </TableCell>
                                        <TableCell className="text-right bg-yellow-50 font-semibold">
                                            {item.giaKeHoach && item.soLuong
                                                ? formatCurrency(item.giaKeHoach * item.soLuong)
                                                : "—"}
                                        </TableCell>
                                        <TableCell className="bg-blue-50 max-w-xs">
                                            <div className="truncate" title={item.giaiTrinhVuot || ""}>
                                                {item.giaiTrinhVuot || "—"}
                                            </div>
                                        </TableCell>
                                        <TableCell className="bg-blue-50 max-w-xs">
                                            <div className="truncate" title={item.ghiChu || ""}>
                                                {item.ghiChu || "—"}
                                            </div>
                                        </TableCell>
                                        <TableCell className="bg-green-50 font-medium">
                                            {item.unitName}
                                        </TableCell>
                                        <TableCell className="bg-green-50 font-medium">
                                            {item.unitCode}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={16 + typeColumns.length}
                                        className="h-24 text-center"
                                    >
                                        Không có dữ liệu
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
