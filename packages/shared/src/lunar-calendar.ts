/**
 * Vietnamese Lunar Calendar Utilities
 * Based on lunar-calendar algorithms for Vietnamese calendar
 */

import { LUNAR_MONTHS } from './constants';

interface LunarDate {
    day: number;
    month: number;
    year: number;
    leap: boolean; // Tháng nhuận
}

/**
 * Convert Solar date to Lunar date (Vietnamese)
 * Simplified implementation - consider using a library like `lunar-calendar-zh` for production
 */
export function solarToLunar(solarDate: Date): LunarDate {
    // This is a simplified placeholder
    // In production, use a proper lunar calendar library
    const year = solarDate.getFullYear();
    const month = solarDate.getMonth() + 1;
    const day = solarDate.getDate();

    // Simplified conversion (placeholder)
    // Real implementation needs complex astronomical calculations
    return {
        day: day,
        month: month,
        year: year,
        leap: false,
    };
}

/**
 * Convert Lunar date to Solar date
 */
export function lunarToSolar(lunarDate: LunarDate): Date {
    // Simplified placeholder
    return new Date(lunarDate.year, lunarDate.month - 1, lunarDate.day);
}

/**
 * Format lunar date to Vietnamese string
 */
export function formatLunarDate(lunarDate: LunarDate): string {
    const monthName = LUNAR_MONTHS[lunarDate.month - 1] || `Tháng ${lunarDate.month}`;
    const leapSuffix = lunarDate.leap ? ' (Nhuận)' : '';
    return `Ngày ${lunarDate.day} ${monthName}${leapSuffix} năm ${lunarDate.year}`;
}

/**
 * Format lunar date to short Vietnamese string
 */
export function formatLunarDateShort(lunarDate: LunarDate): string {
    const leapSuffix = lunarDate.leap ? '*' : '';
    return `${lunarDate.day}/${lunarDate.month}${leapSuffix}/${lunarDate.year} (ÂL)`;
}

/**
 * Parse lunar date string (format: "DD-MM-YYYY" or "DD/MM/YYYY")
 */
export function parseLunarDateString(dateStr: string): LunarDate | null {
    const parts = dateStr.split(/[-/]/);
    if (parts.length !== 3) return null;

    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    if (day < 1 || day > 30) return null;
    if (month < 1 || month > 12) return null;

    return { day, month, year, leap: false };
}

/**
 * Get Vietnamese Zodiac animal for year
 */
export function getZodiacAnimal(year: number): string {
    const animals = [
        'Tý (Chuột)',
        'Sửu (Trâu)',
        'Dần (Hổ)',
        'Mão (Mèo)',
        'Thìn (Rồng)',
        'Tỵ (Rắn)',
        'Ngọ (Ngựa)',
        'Mùi (Dê)',
        'Thân (Khỉ)',
        'Dậu (Gà)',
        'Tuất (Chó)',
        'Hợi (Lợn)',
    ];
    return animals[(year - 4) % 12];
}

/**
 * Get Vietnamese Zodiac element for year
 */
export function getZodiacElement(year: number): string {
    const elements = ['Kim', 'Thủy', 'Hỏa', 'Thổ', 'Mộc'];
    return elements[Math.floor((year - 4) % 10 / 2)];
}

/**
 * Get full Vietnamese Zodiac for year (e.g., "Giáp Tý")
 */
export function getVietnameseZodiac(year: number): string {
    const stems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const branches = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

    const stemIndex = (year - 4) % 10;
    const branchIndex = (year - 4) % 12;

    return `${stems[stemIndex]} ${branches[branchIndex]}`;
}

/**
 * Check if a lunar month is a leap month
 * Simplified - in production, use proper calendar library
 */
export function isLeapMonth(year: number, month: number): boolean {
    // Placeholder - real implementation needs lookup table
    return false;
}
