import * as XLSX from 'xlsx';
import type { PackageType } from '@prisma/client';

// Column mapping for catalog fields based on package type
const catalogColumnMappings: Record<PackageType, { field: string; header: string }[]> = {
    BIET_DUOC_GOC: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'tenThuoc', header: 'Tên thuốc' },
        { field: 'hoatChat', header: 'Hoạt chất' },
        { field: 'hamLuong', header: 'Hàm lượng' },
        { field: 'dangBaoChe', header: 'Dạng bào chế' },
        { field: 'duongDung', header: 'Đường dùng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    GENERIC: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'hoatChat', header: 'Hoạt chất' },
        { field: 'hamLuong', header: 'Hàm lượng' },
        { field: 'dangBaoChe', header: 'Dạng bào chế' },
        { field: 'duongDung', header: 'Đường dùng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    DONG_Y: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'thanhPhanThuoc', header: 'Thành phần thuốc' },
        { field: 'hamLuong', header: 'Hàm lượng' },
        { field: 'dangBaoChe', header: 'Dạng bào chế' },
        { field: 'duongDung', header: 'Đường dùng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    VI_THUOC: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'tenViThuoc', header: 'Tên vị thuốc' },
        { field: 'tenKhoaHoc', header: 'Tên khoa học' },
        { field: 'boPhanDung', header: 'Bộ phận dùng' },
        { field: 'phuongPhapCheBien', header: 'Phương pháp chế biến' },
        { field: 'tieuChuanChatLuong', header: 'Tiêu chuẩn chất lượng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    DUOC_LIEU: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'tenDuocLieu', header: 'Tên dược liệu' },
        { field: 'tenKhoaHoc', header: 'Tên khoa học' },
        { field: 'boPhanDung', header: 'Bộ phận dùng' },
        { field: 'phuongPhapCheBien', header: 'Phương pháp chế biến' },
        { field: 'tieuChuanChatLuong', header: 'Tiêu chuẩn chất lượng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    VI_THUOC_DANG_BAO_CHE: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'tenViThuoc', header: 'Tên vị thuốc' },
        { field: 'tenKhoaHoc', header: 'Tên khoa học' },
        { field: 'boPhanDung', header: 'Bộ phận dùng' },
        { field: 'phuongPhapCheBien', header: 'Phương pháp chế biến' },
        { field: 'tieuChuanChatLuong', header: 'Tiêu chuẩn chất lượng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    DUOC_LIEU_BAN_THANH_PHAM: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'tenDuocLieu', header: 'Tên dược liệu' },
        { field: 'tenKhoaHoc', header: 'Tên khoa học' },
        { field: 'boPhanDung', header: 'Bộ phận dùng' },
        { field: 'phuongPhapCheBien', header: 'Phương pháp chế biến' },
        { field: 'tieuChuanChatLuong', header: 'Tiêu chuẩn chất lượng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
    VACCIN: [
        { field: 'stt', header: 'STT' },
        { field: 'sttThongTu', header: 'STT Thông tư' },
        { field: 'maThuoc', header: 'Mã thuốc' },
        { field: 'hoatChat', header: 'Hoạt chất' },
        { field: 'hamLuong', header: 'Hàm lượng' },
        { field: 'dangBaoChe', header: 'Dạng bào chế' },
        { field: 'duongDung', header: 'Đường dùng' },
        { field: 'donViTinh', header: 'Đơn vị tính' },
        { field: 'nhomTCKT', header: 'Nhóm TCKT' },
        { field: 'giaKeHoach', header: 'Giá kế hoạch' },
        { field: 'soLuong', header: 'Số lượng kế hoạch' },
    ],
};

// Entry-specific columns (user fills these)
const entryColumns = [
    'Số lượng',
    'Đơn giá đề nghị',
    'Số lượng đã sử dụng',
    'Giải trình vượt',
    'Ghi chú',
];

export function generateEntryTemplate(
    packageType: PackageType,
    packageName: string,
    catalogItems: any[]
): Buffer {
    const columnMapping = catalogColumnMappings[packageType];

    // Build headers: catalog columns + entry columns
    const catalogHeaders = columnMapping.map(col => col.header);
    const allHeaders = [...catalogHeaders, ...entryColumns];

    // Build data rows: catalog data + empty entry columns
    const data = catalogItems.map((item) => {
        const row: any = {};

        // Fill catalog columns from item data
        columnMapping.forEach(col => {
            row[col.header] = item[col.field] ?? '';
        });

        // Empty entry columns for user to fill
        entryColumns.forEach(col => {
            row[col] = '';
        });

        return row;
    });

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(data, { header: allHeaders });

    // Set column widths
    const columnWidths = allHeaders.map(() => ({ wch: 15 }));
    worksheet['!cols'] = columnWidths;

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, packageName.substring(0, 31));

    // Generate buffer
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}
