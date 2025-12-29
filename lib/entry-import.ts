import * as XLSX from 'xlsx';
import type { PackageType } from '@prisma/client';

// Entry-specific columns that users need to fill
const entryColumnHeaders = [
    'Số lượng',
    'Đơn giá đề nghị',
    'Số lượng đã sử dụng',
    'Giải trình vượt',
    'Ghi chú',
];

export interface ParsedEntryItem {
    maThuoc: string;
    soLuong: number | null;
    soLuongDaSuDung: number | null;
    giaDungNghi: number | null;
    giaiTrinhVuot: string | null;
    ghiChu: string | null;
}

export function parseEntryExcel(
    buffer: Buffer,
    packageType: PackageType
): { items: ParsedEntryItem[]; errors: string[] } {
    const errors: string[] = [];
    const items: ParsedEntryItem[] = [];

    try {
        const workbook = XLSX.read(buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const data: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: null });

        if (data.length === 0) {
            errors.push('File không có dữ liệu');
            return { items, errors };
        }

        const firstRow = data[0];

        // Validate "Mã thuốc" exists (required)
        if (!('Mã thuốc' in firstRow)) {
            errors.push('Thiếu cột "Mã thuốc"');
            return { items, errors };
        }

        // Check for entry columns (optional - just log missing ones)
        const missingColumns = entryColumnHeaders.filter(col => !(col in firstRow));

        if (missingColumns.length > 0) {
            console.log(`Cảnh báo: Thiếu các cột: ${missingColumns.join(', ')}`);
            // Don't return error - continue processing
        }

        // Parse each row
        data.forEach((row, idx) => {
            const rowNum = idx + 2; // Excel row number (1-indexed + header)

            const maThuoc = row['Mã thuốc'];
            if (!maThuoc) {
                errors.push(`Dòng ${rowNum}: Thiếu mã thuốc`);
                return;
            }

            // Parse entry fields
            const soLuongRaw = row['Số lượng'];
            const soLuongDaSuDungRaw = row['Số lượng đã sử dụng'];
            const giaDungNghiRaw = row['Đơn giá đề nghị'];
            const giaiTrinhVuot = row['Giải trình vượt'] || null;
            const ghiChu = row['Ghi chú'] || null;

            // Parse số lượng (requested quantity)
            let soLuong: number | null = null;
            if (soLuongRaw !== null && soLuongRaw !== '' && soLuongRaw !== undefined) {
                const parsed = parseInt(String(soLuongRaw));
                if (isNaN(parsed) || parsed < 0) {
                    errors.push(`Dòng ${rowNum}: Số lượng không hợp lệ (${soLuongRaw})`);
                    return;
                }
                soLuong = parsed;
            }

            // Parse số lượng đã sử dụng (used quantity)
            let soLuongDaSuDung: number | null = null;
            if (soLuongDaSuDungRaw !== null && soLuongDaSuDungRaw !== '' && soLuongDaSuDungRaw !== undefined) {
                const parsed = parseInt(String(soLuongDaSuDungRaw));
                if (isNaN(parsed) || parsed < 0) {
                    errors.push(`Dòng ${rowNum}: Số lượng đã sử dụng không hợp lệ (${soLuongDaSuDungRaw})`);
                    return;
                }
                soLuongDaSuDung = parsed;
            }

            // Parse giá đề nghị
            let giaDungNghi: number | null = null;
            if (giaDungNghiRaw !== null && giaDungNghiRaw !== '' && giaDungNghiRaw !== undefined) {
                const parsed = parseFloat(String(giaDungNghiRaw));
                if (isNaN(parsed) || parsed < 0) {
                    errors.push(`Dòng ${rowNum}: Đơn giá đề nghị không hợp lệ (${giaDungNghiRaw})`);
                    return;
                }
                giaDungNghi = parsed;
            }

            // Only include items that have at least some entry data
            if (soLuong !== null || soLuongDaSuDung !== null || giaDungNghi !== null || giaiTrinhVuot || ghiChu) {
                items.push({
                    maThuoc: String(maThuoc).trim(),
                    soLuong,
                    soLuongDaSuDung,
                    giaDungNghi,
                    giaiTrinhVuot,
                    ghiChu,
                });
            }
        });

        return { items, errors };
    } catch (error) {
        errors.push(`Lỗi đọc file: ${error instanceof Error ? error.message : 'Unknown error'}`);
        return { items, errors };
    }
}
