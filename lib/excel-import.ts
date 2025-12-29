import * as XLSX from 'xlsx';
import type { PackageType } from '@prisma/client';

// Template structures matching excel-generator.ts
const templateStructures = {
    BIET_DUOC_GOC: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên thuốc', 'Hoạt chất',
        'Hàm lượng', 'Dạng bào chế', 'Đường dùng', 'Đơn vị tính',
        'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    GENERIC: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Hoạt chất', 'Hàm lượng',
        'Dạng bào chế', 'Đường dùng', 'Đơn vị tính', 'Nhóm TCKT',
        'Giá kế hoạch', 'Số lượng'
    ],
    DONG_Y: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Thành phần thuốc', 'Hàm lượng',
        'Dạng bào chế', 'Đường dùng', 'Đơn vị tính', 'Nhóm TCKT',
        'Giá kế hoạch', 'Số lượng'
    ],
    VI_THUOC: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên vị thuốc', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    DUOC_LIEU: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên dược liệu', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    VI_THUOC_DANG_BAO_CHE: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên vị thuốc', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    DUOC_LIEU_BAN_THANH_PHAM: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên dược liệu', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    VACCIN: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Hoạt chất', 'Hàm lượng',
        'Dạng bào chế', 'Đường dùng', 'Đơn vị tính', 'Nhóm TCKT',
        'Giá kế hoạch', 'Số lượng'
    ],
};

export type CatalogItemData = {
    stt?: number;
    sttThongTu?: string;
    maThuoc?: string;
    donViTinh?: string;
    nhomTCKT?: string;
    giaKeHoach?: number;
    soLuong?: number;

    // Biệt dược gốc, Vaccin, Generic specific
    tenThuoc?: string;
    hoatChat?: string;
    hamLuong?: string;
    dangBaoChe?: string;
    duongDung?: string;

    // Đông y specific
    thanhPhanThuoc?: string;

    // Vị thuốc, Dược liệu specific
    tenViThuoc?: string;
    tenDuocLieu?: string;
    tenKhoaHoc?: string;
    boPhanDung?: string;
    phuongPhapCheBien?: string;
    tieuChuanChatLuong?: string;
};

/**
 * Parse Excel file buffer and extract data based on package type
 */
export function parseExcelFile(
    buffer: Buffer,
    packageType: PackageType
): CatalogItemData[] {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];

    if (!sheetName) {
        throw new Error('File Excel không có sheet nào');
    }

    const worksheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json<any>(worksheet, { header: 1 });

    if (rawData.length < 2) {
        throw new Error('File Excel không có dữ liệu');
    }

    // Get headers from first row
    const headers = rawData[0] as string[];
    const expectedHeaders = templateStructures[packageType];

    // Validate headers
    if (!validateHeaders(headers, expectedHeaders)) {
        throw new Error(
            `File Excel không đúng định dạng cho loại gói thầu này. ` +
            `Vui lòng sử dụng file mẫu.`
        );
    }

    // Parse data rows (skip header)
    const items: CatalogItemData[] = [];

    for (let i = 1; i < rawData.length; i++) {
        const row = rawData[i] as any[];

        // Skip empty rows
        if (!row || row.every(cell => cell === undefined || cell === null || cell === '')) {
            continue;
        }

        const item = mapRowToCatalogItem(row, headers, packageType);

        // Only add if item has meaningful data
        if (item.maThuoc || item.tenThuoc || item.hoatChat) {
            items.push(item);
        }
    }

    return items;
}

/**
 * Validate if headers match expected template
 */
function validateHeaders(headers: string[], expectedHeaders: string[]): boolean {
    // Normalize headers (trim whitespace)
    const normalizedHeaders = headers.map(h => (h || '').toString().trim());
    const normalizedExpected = expectedHeaders.map(h => h.trim());

    // Check if all expected headers are present in the file
    // We allow extra columns but require all expected ones
    for (const expected of normalizedExpected) {
        if (!normalizedHeaders.includes(expected)) {
            return false;
        }
    }

    return true;
}

/**
 * Map a row of data to CatalogItemData based on package type
 */
function mapRowToCatalogItem(
    row: any[],
    headers: string[],
    packageType: PackageType
): CatalogItemData {
    const item: CatalogItemData = {};

    // Helper to get value by header name
    const getValue = (headerName: string): any => {
        const index = headers.findIndex(h => h?.toString().trim() === headerName);
        if (index === -1) return undefined;
        const value = row[index];
        return value === undefined || value === null || value === '' ? undefined : value;
    };

    // Common fields for all types
    const sttValue = getValue('STT');
    item.stt = sttValue ? parseInt(sttValue.toString(), 10) : undefined;
    item.sttThongTu = getValue('STT Thông tư')?.toString();
    item.maThuoc = getValue('Mã thuốc')?.toString();
    item.donViTinh = getValue('Đơn vị tính')?.toString();
    item.nhomTCKT = getValue('Nhóm TCKT')?.toString();

    const giaKeHoachValue = getValue('Giá kế hoạch');
    item.giaKeHoach = giaKeHoachValue ? parseFloat(giaKeHoachValue.toString()) : undefined;

    const soLuongValue = getValue('Số lượng');
    item.soLuong = soLuongValue ? parseInt(soLuongValue.toString(), 10) : undefined;

    // Type-specific fields
    switch (packageType) {
        case 'BIET_DUOC_GOC':
            item.tenThuoc = getValue('Tên thuốc')?.toString();
            item.hoatChat = getValue('Hoạt chất')?.toString();
            item.hamLuong = getValue('Hàm lượng')?.toString();
            item.dangBaoChe = getValue('Dạng bào chế')?.toString();
            item.duongDung = getValue('Đường dùng')?.toString();
            break;

        case 'GENERIC':
        case 'VACCIN':
            item.hoatChat = getValue('Hoạt chất')?.toString();
            item.hamLuong = getValue('Hàm lượng')?.toString();
            item.dangBaoChe = getValue('Dạng bào chế')?.toString();
            item.duongDung = getValue('Đường dùng')?.toString();
            break;

        case 'DONG_Y':
            item.thanhPhanThuoc = getValue('Thành phần thuốc')?.toString();
            item.hamLuong = getValue('Hàm lượng')?.toString();
            item.dangBaoChe = getValue('Dạng bào chế')?.toString();
            item.duongDung = getValue('Đường dùng')?.toString();
            break;

        case 'VI_THUOC':
        case 'VI_THUOC_DANG_BAO_CHE':
            item.tenViThuoc = getValue('Tên vị thuốc')?.toString();
            item.tenKhoaHoc = getValue('Tên khoa học')?.toString();
            item.boPhanDung = getValue('Bộ phận dùng')?.toString();
            item.phuongPhapCheBien = getValue('Phương pháp chế biến')?.toString();
            item.tieuChuanChatLuong = getValue('Tiêu chuẩn chất lượng')?.toString();
            break;

        case 'DUOC_LIEU':
        case 'DUOC_LIEU_BAN_THANH_PHAM':
            item.tenDuocLieu = getValue('Tên dược liệu')?.toString();
            item.tenKhoaHoc = getValue('Tên khoa học')?.toString();
            item.boPhanDung = getValue('Bộ phận dùng')?.toString();
            item.phuongPhapCheBien = getValue('Phương pháp chế biến')?.toString();
            item.tieuChuanChatLuong = getValue('Tiêu chuẩn chất lượng')?.toString();
            break;
    }

    return item;
}

/**
 * Validate catalog item data
 */
export function validateCatalogItem(item: CatalogItemData): string[] {
    const errors: string[] = [];

    // Common validations
    if (!item.maThuoc) {
        errors.push('Mã thuốc là bắt buộc');
    }

    if (!item.donViTinh) {
        errors.push('Đơn vị tính là bắt buộc');
    }

    if (item.giaKeHoach !== undefined && item.giaKeHoach < 0) {
        errors.push('Giá kế hoạch phải >= 0');
    }

    if (item.soLuong !== undefined && item.soLuong < 0) {
        errors.push('Số lượng phải >= 0');
    }

    return errors;
}
