"use client";

import { useState, useEffect } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
    getSortedRowModel,
    SortingState,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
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
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2 } from "lucide-react";

type Unit = {
    id: string;
    code: string;
    name: string;
    phone?: string;
    address?: string;
    type?: string;
    contactPerson?: string;
    contactPhone?: string;
    contactEmail?: string;
    _count?: {
        users: number;
        procurementEntries: number;
    };
};

export default function UnitsPage() {
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
    const [deletingUnit, setDeletingUnit] = useState<Unit | null>(null);
    const [formData, setFormData] = useState({
        code: "",
        name: "",
        phone: "",
        address: "",
        type: "",
        contactPerson: "",
        contactPhone: "",
        contactEmail: "",
    });

    const fetchUnits = async () => {
        try {
            const res = await fetch("/api/admin/units");
            if (res.ok) {
                const data = await res.json();
                setUnits(data);
            }
        } catch (error) {
            console.error("Error fetching units:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUnits();
    }, []);

    const handleAdd = () => {
        setEditingUnit(null);
        setFormData({
            code: "",
            name: "",
            phone: "",
            address: "",
            type: "",
            contactPerson: "",
            contactPhone: "",
            contactEmail: "",
        });
        setDialogOpen(true);
    };

    const handleEdit = (unit: Unit) => {
        setEditingUnit(unit);
        setFormData({
            code: unit.code,
            name: unit.name,
            phone: unit.phone || "",
            address: unit.address || "",
            type: unit.type || "",
            contactPerson: unit.contactPerson || "",
            contactPhone: unit.contactPhone || "",
            contactEmail: unit.contactEmail || "",
        });
        setDialogOpen(true);
    };

    const handleSave = async () => {
        try {
            const url = editingUnit
                ? `/api/admin/units/${editingUnit.id}`
                : "/api/admin/units";
            const method = editingUnit ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setDialogOpen(false);
                fetchUnits();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error saving unit:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleDelete = async () => {
        if (!deletingUnit) return;

        try {
            const res = await fetch(`/api/admin/units/${deletingUnit.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                setDeleteDialogOpen(false);
                setDeletingUnit(null);
                fetchUnits();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error deleting unit:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const columns: ColumnDef<Unit>[] = [
        {
            accessorKey: "code",
            header: "Mã đơn vị",
        },
        {
            accessorKey: "name",
            header: "Tên đơn vị",
        },
        {
            accessorKey: "phone",
            header: "Điện thoại",
        },
        {
            accessorKey: "address",
            header: "Địa chỉ",
        },
        {
            accessorKey: "type",
            header: "Loại đơn vị",
        },
        {
            accessorKey: "contactPerson",
            header: "Người liên hệ",
        },
        {
            accessorKey: "contactPhone",
            header: "ĐT liên hệ",
        },
        {
            accessorKey: "contactEmail",
            header: "Email liên hệ",
        },
        {
            id: "actions",
            header: "Chức năng",
            cell: ({ row }) => (
                <div className="flex gap-2">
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
                            setDeletingUnit(row.original);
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
        data: units,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: setSorting,
        state: {
            sorting,
        },
    });

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Thông tin đơn vị</h1>
                    <p className="text-muted-foreground">
                        Quản lý danh sách các đơn vị trong bệnh viện
                    </p>
                </div>
                <Button onClick={handleAdd} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Thêm đơn vị
                </Button>
            </div>

            <div className="bg-white rounded-lg shadow">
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
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingUnit ? "Sửa thông tin đơn vị" : "Thêm đơn vị mới"}
                        </DialogTitle>
                        <DialogDescription>
                            Nhập thông tin đơn vị và nhấn Lưu
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="code">Mã đơn vị *</Label>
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
                            <Label htmlFor="name">Tên đơn vị *</Label>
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
                            <Label htmlFor="phone">Điện thoại</Label>
                            <Input
                                id="phone"
                                value={formData.phone}
                                onChange={(e) =>
                                    setFormData({ ...formData, phone: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="type">Loại đơn vị</Label>
                            <Input
                                id="type"
                                value={formData.type}
                                onChange={(e) =>
                                    setFormData({ ...formData, type: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="address">Địa chỉ</Label>
                            <Input
                                id="address"
                                value={formData.address}
                                onChange={(e) =>
                                    setFormData({ ...formData, address: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="contactPerson">Người liên hệ</Label>
                            <Input
                                id="contactPerson"
                                value={formData.contactPerson}
                                onChange={(e) =>
                                    setFormData({ ...formData, contactPerson: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="contactPhone">ĐT liên hệ</Label>
                            <Input
                                id="contactPhone"
                                value={formData.contactPhone}
                                onChange={(e) =>
                                    setFormData({ ...formData, contactPhone: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label htmlFor="contactEmail">Email liên hệ</Label>
                            <Input
                                id="contactEmail"
                                type="email"
                                value={formData.contactEmail}
                                onChange={(e) =>
                                    setFormData({ ...formData, contactEmail: e.target.value })
                                }
                            />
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

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc muốn xóa đơn vị <strong>{deletingUnit?.name}</strong>?
                            Hành động này không thể hoàn tác.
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
