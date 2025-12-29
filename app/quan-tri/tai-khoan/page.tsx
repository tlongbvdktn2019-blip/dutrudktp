"use client";

import { useState, useEffect } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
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
import { Plus, Edit, Trash2, KeyRound } from "lucide-react";

type Account = {
    id: string;
    username: string;
    role: string;
    unitId: string | null;
    unit?: {
        id: string;
        code: string;
        name: string;
    };
};

type Unit = {
    id: string;
    code: string;
    name: string;
};

export default function AccountsPage() {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [resetDialogOpen, setResetDialogOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState<Account | null>(null);
    const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);
    const [resettingAccount, setResettingAccount] = useState<Account | null>(null);
    const [newPassword, setNewPassword] = useState("");
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        role: "USER",
        unitId: "",
    });

    const fetchAccounts = async () => {
        try {
            const res = await fetch("/api/admin/accounts");
            if (res.ok) {
                const data = await res.json();
                setAccounts(data);
            }
        } catch (error) {
            console.error("Error fetching accounts:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUnits = async () => {
        try {
            const res = await fetch("/api/admin/units");
            if (res.ok) {
                const data = await res.json();
                setUnits(data);
            }
        } catch (error) {
            console.error("Error fetching units:", error);
        }
    };

    useEffect(() => {
        fetchAccounts();
        fetchUnits();
    }, []);

    const handleAdd = () => {
        setEditingAccount(null);
        setFormData({
            username: "",
            password: "",
            role: "USER",
            unitId: "NONE",
        });
        setDialogOpen(true);
    };

    const handleEdit = (account: Account) => {
        setEditingAccount(account);
        setFormData({
            username: account.username,
            password: "", // Don't populate password for edit
            role: account.role,
            unitId: account.unitId || "NONE",
        });
        setDialogOpen(true);
    };

    const handleSave = async () => {
        try {
            const url = editingAccount
                ? `/api/admin/accounts/${editingAccount.id}`
                : "/api/admin/accounts";
            const method = editingAccount ? "PUT" : "POST";

            // Convert NONE back to empty string for API
            const dataToSend = {
                ...formData,
                unitId: formData.unitId === "NONE" ? "" : formData.unitId,
            };

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dataToSend),
            });

            if (res.ok) {
                setDialogOpen(false);
                fetchAccounts();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error saving account:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleDelete = async () => {
        if (!deletingAccount) return;

        try {
            const res = await fetch(`/api/admin/accounts/${deletingAccount.id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                setDeleteDialogOpen(false);
                setDeletingAccount(null);
                fetchAccounts();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error deleting account:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const handleResetPassword = async () => {
        if (!resettingAccount) return;

        try {
            const res = await fetch(`/api/admin/accounts/${resettingAccount.id}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "reset-password" }),
            });

            if (res.ok) {
                const data = await res.json();
                setNewPassword(data.newPassword);
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error resetting password:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const columns: ColumnDef<Account>[] = [
        {
            accessorKey: "username",
            header: "Tên đăng nhập",
        },
        {
            accessorKey: "role",
            header: "Vai trò",
            cell: ({ row }) => (
                <span className={row.original.role === "ADMIN" ? "font-bold text-blue-600" : ""}>
                    {row.original.role === "ADMIN" ? "Quản trị" : "Người dùng"}
                </span>
            ),
        },
        {
            accessorKey: "unit.name",
            header: "Tên đơn vị",
            cell: ({ row }) => row.original.unit?.name || "—",
        },
        {
            id: "actions",
            header: "Chức năng",
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setResettingAccount(row.original);
                            setNewPassword("");
                            setResetDialogOpen(true);
                        }}
                    >
                        <KeyRound className="h-4 w-4 mr-1" />
                        Đặt lại MK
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
                            setDeletingAccount(row.original);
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
        data: accounts,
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
                    <h1 className="text-3xl font-bold">Tài khoản đơn vị</h1>
                    <p className="text-muted-foreground">
                        Quản lý tài khoản người dùng trong hệ thống
                    </p>
                </div>
                <Button onClick={handleAdd} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Thêm tài khoản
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingAccount ? "Sửa tài khoản" : "Thêm tài khoản mới"}
                        </DialogTitle>
                        <DialogDescription>
                            Nhập thông tin tài khoản và nhấn Lưu
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="username">Tên đăng nhập *</Label>
                            <Input
                                id="username"
                                value={formData.username}
                                onChange={(e) =>
                                    setFormData({ ...formData, username: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">
                                Mật khẩu {editingAccount ? "(để trống nếu không đổi)" : "*"}
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({ ...formData, password: e.target.value })
                                }
                                required={!editingAccount}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role">Vai trò *</Label>
                            <Select
                                value={formData.role}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, role: value })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ADMIN">Quản trị</SelectItem>
                                    <SelectItem value="USER">Người dùng</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="unitId">Đơn vị</Label>
                            <Select
                                value={formData.unitId}
                                onValueChange={(value) =>
                                    setFormData({ ...formData, unitId: value })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn đơn vị" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="NONE">Không chọn</SelectItem>
                                    {units.map((unit) => (
                                        <SelectItem key={unit.id} value={unit.id}>
                                            {unit.code} - {unit.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận xóa</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc muốn xóa tài khoản{" "}
                            <strong>{deletingAccount?.username}</strong>? Hành động này không
                            thể hoàn tác.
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

            {/* Reset Password Dialog */}
            <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Đặt lại mật khẩu</DialogTitle>
                        <DialogDescription>
                            Đặt lại mật khẩu cho tài khoản{" "}
                            <strong>{resettingAccount?.username}</strong>
                        </DialogDescription>
                    </DialogHeader>

                    {newPassword ? (
                        <div className="py-4">
                            <p className="mb-2">Mật khẩu mới đã được tạo:</p>
                            <div className="bg-green-50 border border-green-200 rounded p-4 text-center">
                                <code className="text-lg font-mono font-bold text-green-700">
                                    {newPassword}
                                </code>
                            </div>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Vui lòng lưu lại mật khẩu này và cung cấp cho người dùng.
                            </p>
                        </div>
                    ) : (
                        <p className="py-4">
                            Hệ thống sẽ tạo mật khẩu mới ngẫu nhiên. Bạn có muốn tiếp tục?
                        </p>
                    )}

                    <DialogFooter>
                        {newPassword ? (
                            <Button onClick={() => setResetDialogOpen(false)}>Đóng</Button>
                        ) : (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => setResetDialogOpen(false)}
                                >
                                    Hủy
                                </Button>
                                <Button onClick={handleResetPassword}>Đặt lại</Button>
                            </>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
