"use client";

import { useState, useEffect } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, Download, Upload, Eye } from "lucide-react";
import { packageTypeOptions, getPackageTypeLabel } from "@/lib/excel-generator";
import { formatDate } from "@/lib/utils";

type ProcurementPackage = {
    id: string;
    code: string;
    name: string;
    type: string;
    active: boolean;
    procurementTime?: string;
    startDate?: string;
    showPlanPrice: boolean;
    enterSuggestedPrice: boolean;
    submissionDeadline?: string;
    _count?: {
        catalogItems: number;
        procurementEntries: number;
    };
};

export default function PackagesPage() {
    const [packages, setPackages] = useState<ProcurementPackage[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
    const [editingPackage, setEditingPackage] = useState<ProcurementPackage | null>(null);
    const [deletingPackage, setDeletingPackage] = useState<ProcurementPackage | null>(null);
    const [uploadingPackage, setUploadingPackage] = useState<ProcurementPackage | null>(null);
    const [viewingPackage, setViewingPackage] = useState<ProcurementPackage | null>(null);
    const [catalogItems, setCatalogItems] = useState<any[]>([]);
    const [loadingCatalog, setLoadingCatalog] = useState(false);
    const [editingCatalogItem, setEditingCatalogItem] = useState<any | null>(null);
    const [deletingCatalogItem, setDeletingCatalogItem] = useState<any | null>(null);
    const [editCatalogDialogOpen, setEditCatalogDialogOpen] = useState(false);
    const [deleteCatalogDialogOpen, setDeleteCatalogDialogOpen] = useState(false);
    const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
    const [catalogFormData, setCatalogFormData] = useState<any>({});
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        code: "",
        name: "",
        type: "GENERIC",
        active: true,
        procurementTime: "",
        startDate: "",
        showPlanPrice: true,
        enterSuggestedPrice: false,
        submissionDeadline: "",
    });

    const fetchPackages = async () => {
        try {
            const res = await fetch("/api/admin/packages");
            if (res.ok) {
                const data = await res.json();
                setPackages(data);
            }
        } catch (error) {
            console.error("Error fetching packages:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, []);

    const handleAdd = () => {
        setEditingPackage(null);
        setFormData({
            code: "",
            name: "",
            type: "GENERIC",
            active: true,
            procurementTime: "",
            startDate: "",
            showPlanPrice: true,
            enterSuggestedPrice: false,
            submissionDeadline: "",
        });
        setDialogOpen(true);
    };

    const handleEdit = (pkg: ProcurementPackage) => {
        setEditingPackage(pkg);
        setFormData({
            code: pkg.code,
            name: pkg.name,
            type: pkg.type,
            active: pkg.active,
            procurementTime: pkg.procurementTime || "",
            startDate: pkg.startDate ? pkg.startDate.split("T")[0] : "",
            showPlanPrice: pkg.showPlanPrice,
            enterSuggestedPrice: pkg.enterSuggestedPrice,
            submissionDeadline: pkg.submissionDeadline
                ? pkg.submissionDeadline.split("T")[0]
                : "",
        });
        setDialogOpen(true);
    };

    const handleSave = async () => {
        try {
            const url = editingPackage
                ? `/api/admin/packages/${editingPackage.id}`
                : "/api/admin/packages";
            const method = editingPackage ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setDialogOpen(false);
                fetchPackages();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error saving package:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleDelete = async () => {
        if (!deletingPackage) return;

        try {
            const res = await fetch(`/api/admin/packages/${deletingPackage.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                setDeleteDialogOpen(false);
                setDeletingPackage(null);
                fetchPackages();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error deleting package:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleDownloadTemplate = async (pkg: ProcurementPackage) => {
        try {
            const res = await fetch(
                `/api/admin/packages/${pkg.id}?action=download-template`
            );

            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${pkg.code}_${getPackageTypeLabel(pkg.type as any)}_Template.xlsx`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert("Không thể tải file mẫu");
            }
        } catch (error) {
            console.error("Error downloading template:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleUploadClick = (pkg: ProcurementPackage) => {
        setUploadingPackage(pkg);
        setSelectedFile(null);
        setUploadError(null);
        setUploadDialogOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setUploadError(null);
        }
    };

    const handleUpload = async () => {
        if (!uploadingPackage || !selectedFile) return;

        setUploading(true);
        setUploadError(null);

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);

            const res = await fetch(
                `/api/admin/packages/${uploadingPackage.id}/upload`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            const data = await res.json();

            if (res.ok) {
                alert(data.message || "Upload thành công!");
                setUploadDialogOpen(false);
                setSelectedFile(null);
                fetchPackages();
            } else {
                const errorMsg = data.details
                    ? `${data.error}:\n${data.details.join("\n")}`
                    : data.error || "Có lỗi xảy ra";
                setUploadError(errorMsg);
            }
        } catch (error) {
            console.error("Error uploading file:", error);
            setUploadError("Có lỗi xảy ra khi upload file");
        } finally {
            setUploading(false);
        }
    };

    const handleViewDetails = async (pkg: ProcurementPackage) => {
        setViewingPackage(pkg);
        setDetailsDialogOpen(true);
        setLoadingCatalog(true);
        setCatalogItems([]);

        try {
            const res = await fetch(
                `/api/admin/packages/${pkg.id}?action=get-catalog`
            );

            if (res.ok) {
                const data = await res.json();
                setCatalogItems(data.catalogItems || []);
            } else {
                alert("Không thể tải dữ liệu danh mục");
            }
        } catch (error) {
            console.error("Error fetching catalog:", error);
            alert("Có lỗi xảy ra");
        } finally {
            setLoadingCatalog(false);
        }
    };

    // Get dynamic columns based on package type
    const getCatalogColumns = (type: string) => {
        const commonCols = [
            { key: "stt", header: "STT" },
            { key: "sttThongTu", header: "STT Thông tư" },
            { key: "maThuoc", header: "Mã thuốc" },
        ];

        let specificCols: { key: string; header: string }[] = [];

        switch (type) {
            case "BIET_DUOC_GOC":
                specificCols = [
                    { key: "tenThuoc", header: "Tên thuốc" },
                    { key: "hoatChat", header: "Hoạt chất" },
                    { key: "hamLuong", header: "Hàm lượng" },
                    { key: "dangBaoChe", header: "Dạng bào chế" },
                    { key: "duongDung", header: "Đường dùng" },
                ];
                break;
            case "GENERIC":
            case "VACCIN":
                specificCols = [
                    { key: "hoatChat", header: "Hoạt chất" },
                    { key: "hamLuong", header: "Hàm lượng" },
                    { key: "dangBaoChe", header: "Dạng bào chế" },
                    { key: "duongDung", header: "Đường dùng" },
                ];
                break;
            case "DONG_Y":
                specificCols = [
                    { key: "thanhPhanThuoc", header: "Thành phần thuốc" },
                    { key: "hamLuong", header: "Hàm lượng" },
                    { key: "dangBaoChe", header: "Dạng bào chế" },
                    { key: "duongDung", header: "Đường dùng" },
                ];
                break;
            case "VI_THUOC":
            case "VI_THUOC_DANG_BAO_CHE":
                specificCols = [
                    { key: "tenViThuoc", header: "Tên vị thuốc" },
                    { key: "tenKhoaHoc", header: "Tên khoa học" },
                    { key: "boPhanDung", header: "Bộ phận dùng" },
                    { key: "phuongPhapCheBien", header: "Phương pháp chế biến" },
                    { key: "tieuChuanChatLuong", header: "Tiêu chuẩn chất lượng" },
                ];
                break;
            case "DUOC_LIEU":
            case "DUOC_LIEU_BAN_THANH_PHAM":
                specificCols = [
                    { key: "tenDuocLieu", header: "Tên dược liệu" },
                    { key: "tenKhoaHoc", header: "Tên khoa học" },
                    { key: "boPhanDung", header: "Bộ phận dùng" },
                    { key: "phuongPhapCheBien", header: "Phương pháp chế biến" },
                    { key: "tieuChuanChatLuong", header: "Tiêu chuẩn chất lượng" },
                ];
                break;
        }

        const endCols = [
            { key: "donViTinh", header: "Đơn vị tính" },
            { key: "nhomTCKT", header: "Nhóm TCKT" },
            { key: "giaKeHoach", header: "Giá kế hoạch" },
        ];

        return [...commonCols, ...specificCols, ...endCols];
    };

    const handleEditCatalogItem = (item: any) => {
        setEditingCatalogItem(item);
        setCatalogFormData({ ...item });
        setEditCatalogDialogOpen(true);
    };

    const handleDeleteCatalogItem = (item: any) => {
        setDeletingCatalogItem(item);
        setDeleteCatalogDialogOpen(true);
    };

    const handleSaveCatalogItem = async () => {
        if (!editingCatalogItem) return;

        try {
            const res = await fetch(
                `/api/admin/catalog-items/${editingCatalogItem.id}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(catalogFormData),
                }
            );

            if (res.ok) {
                setEditCatalogDialogOpen(false);
                // Refresh catalog items
                if (viewingPackage) {
                    await handleViewDetails(viewingPackage);
                }
            } else {
                alert("Có lỗi xảy ra khi cập nhật");
            }
        } catch (error) {
            console.error("Error updating catalog item:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleConfirmDeleteCatalogItem = async () => {
        if (!deletingCatalogItem) return;

        try {
            const res = await fetch(
                `/api/admin/catalog-items/${deletingCatalogItem.id}`,
                {
                    method: "DELETE",
                }
            );

            if (res.ok) {
                setDeleteCatalogDialogOpen(false);
                setDeletingCatalogItem(null);
                // Refresh catalog items
                if (viewingPackage) {
                    await handleViewDetails(viewingPackage);
                }
            } else {
                alert("Có lỗi xảy ra khi xóa");
            }
        } catch (error) {
            console.error("Error deleting catalog item:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleDeleteAllCatalogItems = () => {
        setDeleteAllDialogOpen(true);
    };

    const handleConfirmDeleteAllCatalogItems = async () => {
        if (!viewingPackage) return;

        try {
            const res = await fetch(
                `/api/admin/packages/${viewingPackage.id}/delete-catalog`,
                {
                    method: "DELETE",
                }
            );

            if (res.ok) {
                setDeleteAllDialogOpen(false);
                // Refresh catalog items
                await handleViewDetails(viewingPackage);
                alert("Đã xóa tất cả dữ liệu danh mục thành công");
            } else {
                alert("Có lỗi xảy ra khi xóa");
            }
        } catch (error) {
            console.error("Error deleting all catalog items:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const columns: ColumnDef<ProcurementPackage>[] = [
        {
            accessorKey: "active",
            header: "Kích hoạt",
            cell: ({ row }) => (
                <Checkbox checked={row.original.active} disabled className="mx-auto" />
            ),
        },
        {
            accessorKey: "code",
            header: "Mã gói thầu",
        },
        {
            accessorKey: "name",
            header: "Tên gói thầu",
        },
        {
            accessorKey: "type",
            header: "Kiểu gói thầu",
            cell: ({ row }) => getPackageTypeLabel(row.original.type as any),
        },
        {
            accessorKey: "procurementTime",
            header: "Thời gian dự trù",
        },
        {
            accessorKey: "startDate",
            header: "Dự trù từ ngày",
            cell: ({ row }) =>
                row.original.startDate
                    ? formatDate(new Date(row.original.startDate))
                    : "—",
        },
        {
            accessorKey: "submissionDeadline",
            header: "Hạn nộp",
            cell: ({ row }) =>
                row.original.submissionDeadline
                    ? formatDate(new Date(row.original.submissionDeadline))
                    : "—",
        },
        {
            id: "actions",
            header: "Chức năng",
            cell: ({ row }) => (
                <div className="flex gap-1 flex-wrap">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadTemplate(row.original)}
                    >
                        <Download className="h-4 w-4 mr-1" />
                        File mẫu
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUploadClick(row.original)}
                    >
                        <Upload className="h-4 w-4 mr-1" />
                        Nạp file
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(row.original)}
                    >
                        <Eye className="h-4 w-4 mr-1" />
                        Xem chi tiết
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(row.original)}
                    >
                        <Edit className="h-4 w-4 mr-1" />
                        Sửa
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setDeletingPackage(row.original);
                            setDeleteDialogOpen(true);
                        }}
                    >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Xóa
                    </Button>
                </div>
            ),
        },
    ];

    const table = useReactTable({
        data: packages,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Gói thầu kế hoạch</h1>
                    <p className="text-muted-foreground">
                        Quản lý các gói thầu dự trù thuốc
                    </p>
                </div>
                <Button onClick={handleAdd} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Thêm gói thầu
                </Button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    Không có dữ liệu
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Add/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPackage ? "Sửa gói thầu" : "Thêm gói thầu mới"}
                        </DialogTitle>
                        <DialogDescription>
                            Nhập thông tin gói thầu và nhấn Lưu
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Mã gói thầu *</Label>
                            <Input
                                id="code"
                                value={formData.code}
                                onChange={(e) =>
                                    setFormData({ ...formData, code: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="type">Kiểu gói thầu *</Label>
                            <Select
                                value={formData.type}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, type: value })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {packageTypeOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="name">Tên gói thầu *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="procurementTime">Thời gian dự trù</Label>
                            <Input
                                id="procurementTime"
                                value={formData.procurementTime}
                                onChange={(e) =>
                                    setFormData({ ...formData, procurementTime: e.target.value })
                                }
                                placeholder="VD: Quý 1/2025"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="startDate">Dự trù từ ngày</Label>
                            <Input
                                id="startDate"
                                type="date"
                                value={formData.startDate}
                                onChange={(e) =>
                                    setFormData({ ...formData, startDate: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="submissionDeadline">Hạn nộp dự trù</Label>
                            <Input
                                id="submissionDeadline"
                                type="date"
                                value={formData.submissionDeadline}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        submissionDeadline: e.target.value,
                                    })
                                }
                            />
                        </div>

                        <div className="flex items-center gap-4 col-span-2">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="active"
                                    checked={formData.active}
                                    onCheckedChange={(checked) =>
                                        setFormData({ ...formData, active: checked as boolean })
                                    }
                                />
                                <Label htmlFor="active">Kích hoạt</Label>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="showPlanPrice"
                                    checked={formData.showPlanPrice}
                                    onCheckedChange={(checked) =>
                                        setFormData({
                                            ...formData,
                                            showPlanPrice: checked as boolean,
                                        })
                                    }
                                />
                                <Label htmlFor="showPlanPrice">Hiển thị giá kế hoạch</Label>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="enterSuggestedPrice"
                                    checked={formData.enterSuggestedPrice}
                                    onCheckedChange={(checked) =>
                                        setFormData({
                                            ...formData,
                                            enterSuggestedPrice: checked as boolean,
                                        })
                                    }
                                />
                                <Label htmlFor="enterSuggestedPrice">Nhập giá đề nghị</Label>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>
                            Hủy
                        </Button>
                        <Button onClick={handleSave}>Lưu</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Upload Dialog */}
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nạp file danh mục thuốc</DialogTitle>
                        <DialogDescription>
                            Gói thầu: <strong>{uploadingPackage?.name}</strong>
                            <br />
                            Kiểu: <strong>{uploadingPackage ? getPackageTypeLabel(uploadingPackage.type as any) : ""}</strong>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="file-upload">
                                Chọn file Excel (.xlsx, .xls)
                            </Label>
                            <Input
                                id="file-upload"
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={handleFileChange}
                                disabled={uploading}
                            />
                            {selectedFile && (
                                <p className="text-sm text-muted-foreground">
                                    Đã chọn: {selectedFile.name}
                                </p>
                            )}
                        </div>

                        {uploadError && (
                            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded text-sm whitespace-pre-wrap">
                                {uploadError}
                            </div>
                        )}

                        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded text-sm">
                            <p className="font-semibold mb-1">Lưu ý:</p>
                            <ul className="list-disc list-inside space-y-1">
                                <li>File phải đúng định dạng theo file mẫu</li>
                                <li>Dữ liệu cũ sẽ bị xóa và thay thế bằng dữ liệu mới</li>
                                <li>Vui lòng kiểm tra kỹ trước khi upload</li>
                            </ul>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setUploadDialogOpen(false)}
                            disabled={uploading}
                        >
                            Hủy
                        </Button>
                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? "Đang xử lý..." : "Upload"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Details Dialog */}
            <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
                <DialogContent className="max-w-6xl max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Chi tiết danh mục thuốc</DialogTitle>
                        <DialogDescription>
                            Gói thầu: <strong>{viewingPackage?.name}</strong>
                            {" "} - {" "}
                            Kiểu: <strong>{viewingPackage ? getPackageTypeLabel(viewingPackage.type as any) : ""}</strong>
                            {" "} - {" "}
                            Tổng số mục: <strong>{catalogItems.length}</strong>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        {catalogItems.length > 0 && (
                            <div className="flex justify-end">
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleDeleteAllCatalogItems}
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Xóa tất cả dữ liệu
                                </Button>
                            </div>
                        )}

                        <div className="overflow-auto max-h-[60vh]">
                            {loadingCatalog ? (
                                <div className="text-center py-8">Đang tải...</div>
                            ) : catalogItems.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    Chưa có dữ liệu danh mục. Vui lòng nạp file để thêm dữ liệu.
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[100px]">Chức năng</TableHead>
                                                {viewingPackage && getCatalogColumns(viewingPackage.type).map((col) => (
                                                    <TableHead key={col.key} className="whitespace-nowrap">
                                                        {col.header}
                                                    </TableHead>
                                                ))}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {catalogItems.map((item, idx) => (
                                                <TableRow key={item.id || idx}>
                                                    <TableCell>
                                                        <div className="flex gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleEditCatalogItem(item)}
                                                            >
                                                                <Edit className="h-3 w-3" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleDeleteCatalogItem(item)}
                                                            >
                                                                <Trash2 className="h-3 w-3 text-red-600" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                    {viewingPackage && getCatalogColumns(viewingPackage.type).map((col) => (
                                                        <TableCell key={col.key} className="whitespace-nowrap">
                                                            {col.key === "giaKeHoach" && item[col.key] !== null && item[col.key] !== undefined
                                                                ? new Intl.NumberFormat("vi-VN").format(item[col.key])
                                                                : item[col.key] || "—"}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button onClick={() => setDetailsDialogOpen(false)}>
                            Đóng
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Catalog Item Dialog */}
            <Dialog open={editCatalogDialogOpen} onOpenChange={setEditCatalogDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Sửa mục danh mục</DialogTitle>
                        <DialogDescription>
                            Chỉnh sửa thông tin mục danh mục thuốc
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-4 py-4">
                        {/* Common fields */}
                        <div className="space-y-2">
                            <Label>STT</Label>
                            <Input
                                type="number"
                                value={catalogFormData.stt || ""}
                                onChange={(e) => setCatalogFormData({ ...catalogFormData, stt: parseInt(e.target.value) || null })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>STT Thông tư</Label>
                            <Input
                                value={catalogFormData.sttThongTu || ""}
                                onChange={(e) => setCatalogFormData({ ...catalogFormData, sttThongTu: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2 col-span-2">
                            <Label>Mã thuốc *</Label>
                            <Input
                                value={catalogFormData.maThuoc || ""}
                                onChange={(e) => setCatalogFormData({ ...catalogFormData, maThuoc: e.target.value })}
                            />
                        </div>

                        {/* Type-specific fields */}
                        {viewingPackage?.type === "BIET_DUOC_GOC" && (
                            <>
                                <div className="space-y-2 col-span-2">
                                    <Label>Tên thuốc</Label>
                                    <Input
                                        value={catalogFormData.tenThuoc || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tenThuoc: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Hoạt chất</Label>
                                    <Input
                                        value={catalogFormData.hoatChat || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, hoatChat: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Hàm lượng</Label>
                                    <Input
                                        value={catalogFormData.hamLuong || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, hamLuong: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Dạng bào chế</Label>
                                    <Input
                                        value={catalogFormData.dangBaoChe || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, dangBaoChe: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Đường dùng</Label>
                                    <Input
                                        value={catalogFormData.duongDung || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, duongDung: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        {(viewingPackage?.type === "GENERIC" || viewingPackage?.type === "VACCIN") && (
                            <>
                                <div className="space-y-2">
                                    <Label>Hoạt chất</Label>
                                    <Input
                                        value={catalogFormData.hoatChat || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, hoatChat: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Hàm lượng</Label>
                                    <Input
                                        value={catalogFormData.hamLuong || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, hamLuong: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Dạng bào chế</Label>
                                    <Input
                                        value={catalogFormData.dangBaoChe || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, dangBaoChe: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Đường dùng</Label>
                                    <Input
                                        value={catalogFormData.duongDung || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, duongDung: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        {viewingPackage?.type === "DONG_Y" && (
                            <>
                                <div className="space-y-2 col-span-2">
                                    <Label>Thành phần thuốc</Label>
                                    <Input
                                        value={catalogFormData.thanhPhanThuoc || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, thanhPhanThuoc: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Hàm lượng</Label>
                                    <Input
                                        value={catalogFormData.hamLuong || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, hamLuong: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Dạng bào chế</Label>
                                    <Input
                                        value={catalogFormData.dangBaoChe || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, dangBaoChe: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <Label>Đường dùng</Label>
                                    <Input
                                        value={catalogFormData.duongDung || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, duongDung: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        {(viewingPackage?.type === "VI_THUOC" || viewingPackage?.type === "VI_THUOC_DANG_BAO_CHE") && (
                            <>
                                <div className="space-y-2">
                                    <Label>Tên vị thuốc</Label>
                                    <Input
                                        value={catalogFormData.tenViThuoc || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tenViThuoc: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Tên khoa học</Label>
                                    <Input
                                        value={catalogFormData.tenKhoaHoc || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tenKhoaHoc: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Bộ phận dùng</Label>
                                    <Input
                                        value={catalogFormData.boPhanDung || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, boPhanDung: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Phương pháp chế biến</Label>
                                    <Input
                                        value={catalogFormData.phuongPhapCheBien || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, phuongPhapCheBien: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <Label>Tiêu chuẩn chất lượng</Label>
                                    <Input
                                        value={catalogFormData.tieuChuanChatLuong || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tieuChuanChatLuong: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        {(viewingPackage?.type === "DUOC_LIEU" || viewingPackage?.type === "DUOC_LIEU_BAN_THANH_PHAM") && (
                            <>
                                <div className="space-y-2">
                                    <Label>Tên dược liệu</Label>
                                    <Input
                                        value={catalogFormData.tenDuocLieu || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tenDuocLieu: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Tên khoa học</Label>
                                    <Input
                                        value={catalogFormData.tenKhoaHoc || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tenKhoaHoc: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Bộ phận dùng</Label>
                                    <Input
                                        value={catalogFormData.boPhanDung || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, boPhanDung: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Phương pháp chế biến</Label>
                                    <Input
                                        value={catalogFormData.phuongPhapCheBien || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, phuongPhapCheBien: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <Label>Tiêu chuẩn chất lượng</Label>
                                    <Input
                                        value={catalogFormData.tieuChuanChatLuong || ""}
                                        onChange={(e) => setCatalogFormData({ ...catalogFormData, tieuChuanChatLuong: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        {/* Common end fields */}
                        <div className="space-y-2">
                            <Label>Đơn vị tính *</Label>
                            <Input
                                value={catalogFormData.donViTinh || ""}
                                onChange={(e) => setCatalogFormData({ ...catalogFormData, donViTinh: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Nhóm TCKT</Label>
                            <Input
                                value={catalogFormData.nhomTCKT || ""}
                                onChange={(e) => setCatalogFormData({ ...catalogFormData, nhomTCKT: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Giá kế hoạch</Label>
                            <Input
                                type="number"
                                value={catalogFormData.giaKeHoach || ""}
                                onChange={(e) => setCatalogFormData({ ...catalogFormData, giaKeHoach: parseFloat(e.target.value) || null })}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditCatalogDialogOpen(false)}>
                            Hủy
                        </Button>
                        <Button onClick={handleSaveCatalogItem}>Lưu</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete All Catalog Items Confirmation Dialog */}
            <Dialog open={deleteAllDialogOpen} onOpenChange={setDeleteAllDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa tất cả</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc muốn xóa <strong>TẤT CẢ</strong> dữ liệu danh mục ({catalogItems.length} mục) của gói thầu{" "}
                            <strong>{viewingPackage?.name}</strong>?
                            <br />
                            <span className="text-red-600 font-semibold">Hành động này không thể hoàn tác!</span>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteAllDialogOpen(false)}
                        >
                            Hủy
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDeleteAllCatalogItems}>
                            Xóa tất cả
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Catalog Item Confirmation Dialog */}
            <Dialog open={deleteCatalogDialogOpen} onOpenChange={setDeleteCatalogDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc muốn xóa mục danh mục{" "}
                            <strong>{deletingCatalogItem?.maThuoc}</strong>
                            {deletingCatalogItem?.tenThuoc && ` - ${deletingCatalogItem.tenThuoc}`}
                            ? Hành động này không thể hoàn tác.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteCatalogDialogOpen(false)}
                        >
                            Hủy
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDeleteCatalogItem}>
                            Xóa
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc muốn xóa gói thầu{" "}
                            <strong>{deletingPackage?.name}</strong>? Hành động này không thể
                            hoàn tác.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                        >
                            Hủy
                        </Button>
                        <Button variant="destructive" onClick={handleDelete}>
                            Xóa
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
