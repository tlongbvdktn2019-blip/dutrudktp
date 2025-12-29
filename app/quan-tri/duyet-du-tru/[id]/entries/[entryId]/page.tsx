"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

type EntryItem = {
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
};

type EntryDetails = {
    entry: {
        id: string;
        version: number;
        reportSent: boolean;
        sentTime: string | null;
        approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
        approvalNotes: string | null;
        productCount: number;
        totalValue: number;
        updatedAt: string;
    };
    unit: {
        id: string;
        code: string;
        name: string;
        phone: string | null;
        contactPerson: string | null;
        address: string | null;
    };
    package: {
        id: string;
        code: string;
        name: string;
        type: string;
        showPlanPrice: boolean;
    };
    items: EntryItem[];
};

export default function EntryDetailPage({
    params,
}: {
    params: Promise<{ id: string; entryId: string }>;
}) {
    const router = useRouter();
    const [data, setData] = useState<EntryDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [packageId, setPackageId] = useState("");
    const [entryId, setEntryId] = useState("");

    useEffect(() => {
        params.then((resolvedParams) => {
            setPackageId(resolvedParams.id);
            setEntryId(resolvedParams.entryId);
            fetchEntryDetails(resolvedParams.id, resolvedParams.entryId);
        });
    }, []);

    const fetchEntryDetails = async (pkgId: string, entId: string) => {
        try {
            const res = await fetch(`/api/admin/approval-packages/${pkgId}/entries/${entId}`);
            if (res.ok) {
                const result = await res.json();
                setData(result);
            } else {
                console.error("Failed to fetch entry details");
            }
        } catch (error) {
            console.error("Error fetching entry details:", error);
        } finally {
            setLoading(false);
        }
    };

    const getApprovalStatusBadge = (status: string) => {
        switch (status) {
            case "APPROVED":
                return (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Đã duyệt
                    </Badge>
                );
            case "REJECTED":
                return (
                    <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                        <XCircle className="h-3 w-3 mr-1" />
                        Từ chối
                    </Badge>
                );
            default:
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                        Chờ duyệt
                    </Badge>
                );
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

    const renderColumnValue = (item: EntryItem, column: string) => {
        return (item as any)[column] || "—";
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
                        Chi tiết dự trù - {data.package.code}
                    </h1>
                    <p className="text-muted-foreground">
                        {data.package.name}
                    </p>
                </div>
            </div>

            {/* Entry Info */}
            <div className="grid grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow space-y-3">
                    <h2 className="text-lg font-semibold border-b pb-2">Thông tin đơn vị</h2>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <span className="text-gray-500">Mã đơn vị:</span>
                            <p className="font-medium">{data.unit.code}</p>
                        </div>
                        <div>
                            <span className="text-gray-500">Tên đơn vị:</span>
                            <p className="font-medium">{data.unit.name}</p>
                        </div>
                        {data.unit.contactPerson && (
                            <div>
                                <span className="text-gray-500">Người liên hệ:</span>
                                <p className="font-medium">{data.unit.contactPerson}</p>
                            </div>
                        )}
                        {data.unit.phone && (
                            <div>
                                <span className="text-gray-500">Điện thoại:</span>
                                <p className="font-medium">{data.unit.phone}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow space-y-3">
                    <h2 className="text-lg font-semibold border-b pb-2">Thông tin dự trù</h2>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <span className="text-gray-500">Phiên bản:</span>
                            <p className="font-medium font-mono">v{data.entry.version}</p>
                        </div>
                        <div>
                            <span className="text-gray-500">Trạng thái:</span>
                            <div>{getApprovalStatusBadge(data.entry.approvalStatus)}</div>
                        </div>
                        <div>
                            <span className="text-gray-500">Thời điểm gửi:</span>
                            <p className="font-medium">
                                {data.entry.sentTime
                                    ? formatDate(new Date(data.entry.sentTime))
                                    : "—"}
                            </p>
                        </div>
                        <div>
                            <span className="text-gray-500">Số khoản dự trù:</span>
                            <p className="font-medium">{data.entry.productCount}</p>
                        </div>
                        <div className="col-span-2">
                            <span className="text-gray-500">Tổng giá trị:</span>
                            <p className="font-medium text-lg text-blue-600">
                                {formatCurrency(data.entry.totalValue)}
                            </p>
                        </div>
                        {data.entry.approvalNotes && (
                            <div className="col-span-2">
                                <span className="text-gray-500">Ghi chú duyệt:</span>
                                <p className="font-medium text-sm mt-1 p-2 bg-gray-50 rounded">
                                    {data.entry.approvalNotes}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Items Table */}
            <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b">
                    <h2 className="text-lg font-semibold">
                        Danh sách thuốc dự trù ({data.items.length} mục)
                    </h2>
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
                                <TableHead className="bg-blue-50">Giải trình vượt</TableHead>
                                <TableHead className="bg-blue-50">Ghi chú</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.items.length > 0 ? (
                                data.items.map((item, index) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="text-center">
                                            {item.stt || index + 1}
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
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={10 + typeColumns.length}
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
