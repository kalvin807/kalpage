import * as holiday_jp from '@holiday-jp/holiday_jp';
import { maybeToJapanese, maybeToWestern } from './converter';
import { getEraYear, maybeFindEraForDate } from './eras';
import { formatJapanese, formatRomaji, formatWestern } from './formatter';
import type { ConversionResult, DatePrecision, JapaneseDateParts, ParsedInput } from './types';

export interface HolidayInfo {
  readonly name: string;
  readonly nameEn: string;
}

export interface ZodiacInfo {
  readonly animal: string;
  readonly animalEn: string;
  readonly emoji: string;
}

export interface StarSignInfo {
  readonly name: string;
  readonly nameEn: string;
  readonly emoji: string;
}

export interface WeekdayInfo {
  readonly jp: string;
  readonly en: string;
}

export interface RelativeInfo {
  readonly label: string;
  readonly age?: string;
}

export interface DateExtras {
  readonly holiday?: HolidayInfo;
  readonly zodiac: ZodiacInfo;
  readonly starSign?: StarSignInfo;
  readonly weekday?: WeekdayInfo;
  readonly relative?: RelativeInfo;
}

export interface AlternativeResult {
  readonly label: string;
  readonly conversion: ConversionResult;
  readonly extras?: DateExtras;
}

export interface ProcessedDateResult {
  readonly type: ParsedInput['type'];
  readonly conversion?: ConversionResult;
  readonly precision?: DatePrecision;
  readonly extras?: DateExtras;
  readonly alternatives?: ReadonlyArray<AlternativeResult>;
  readonly error?: string;
}

const CHINESE_ZODIAC = [
  { name: '子（ねずみ）', nameEn: 'Rat', emoji: '🐀' },
  { name: '丑（うし）', nameEn: 'Ox', emoji: '🐂' },
  { name: '寅（とら）', nameEn: 'Tiger', emoji: '🐅' },
  { name: '卯（うさぎ）', nameEn: 'Rabbit', emoji: '🐇' },
  { name: '辰（たつ）', nameEn: 'Dragon', emoji: '🐉' },
  { name: '巳（へび）', nameEn: 'Snake', emoji: '🐍' },
  { name: '午（うま）', nameEn: 'Horse', emoji: '🐎' },
  { name: '未（ひつじ）', nameEn: 'Goat', emoji: '🐐' },
  { name: '申（さる）', nameEn: 'Monkey', emoji: '🐒' },
  { name: '酉（とり）', nameEn: 'Rooster', emoji: '🐓' },
  { name: '戌（いぬ）', nameEn: 'Dog', emoji: '🐕' },
  { name: '亥（いのしし）', nameEn: 'Boar', emoji: '🐗' },
] as const;

const STAR_SIGNS = [
  { name: '山羊座', nameEn: 'Capricorn', emoji: '♑', startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 },
  { name: '水瓶座', nameEn: 'Aquarius', emoji: '♒', startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
  { name: '魚座', nameEn: 'Pisces', emoji: '♓', startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
  { name: '牡羊座', nameEn: 'Aries', emoji: '♈', startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
  { name: '牡牛座', nameEn: 'Taurus', emoji: '♉', startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
  { name: '双子座', nameEn: 'Gemini', emoji: '♊', startMonth: 5, startDay: 21, endMonth: 6, endDay: 21 },
  { name: '蟹座', nameEn: 'Cancer', emoji: '♋', startMonth: 6, startDay: 22, endMonth: 7, endDay: 22 },
  { name: '獅子座', nameEn: 'Leo', emoji: '♌', startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
  { name: '乙女座', nameEn: 'Virgo', emoji: '♍', startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
  { name: '天秤座', nameEn: 'Libra', emoji: '♎', startMonth: 9, startDay: 23, endMonth: 10, endDay: 23 },
  { name: '蠍座', nameEn: 'Scorpio', emoji: '♏', startMonth: 10, startDay: 24, endMonth: 11, endDay: 22 },
  { name: '射手座', nameEn: 'Sagittarius', emoji: '♐', startMonth: 11, startDay: 23, endMonth: 12, endDay: 21 },
] as const;

const WEEKDAYS = [
  { jp: '日曜日', en: 'Sunday' },
  { jp: '月曜日', en: 'Monday' },
  { jp: '火曜日', en: 'Tuesday' },
  { jp: '水曜日', en: 'Wednesday' },
  { jp: '木曜日', en: 'Thursday' },
  { jp: '金曜日', en: 'Friday' },
  { jp: '土曜日', en: 'Saturday' },
] as const;

export function getChineseZodiac(year: number): ZodiacInfo {
  const index = (((year - 4) % 12) + 12) % 12;
  const zodiac = CHINESE_ZODIAC[index];
  if (!zodiac) {
    throw new Error(`unreachable: invalid zodiac index ${index}`);
  }
  return { animal: zodiac.name, animalEn: zodiac.nameEn, emoji: zodiac.emoji };
}

export function getStarSign(month: number, day: number): StarSignInfo {
  for (const sign of STAR_SIGNS) {
    const matches =
      (month === sign.startMonth && day >= sign.startDay) || (month === sign.endMonth && day <= sign.endDay);
    if (matches) {
      return { name: sign.name, nameEn: sign.nameEn, emoji: sign.emoji };
    }
  }
  throw new Error(`unreachable: no star sign matched for month=${month} day=${day}`);
}

export function maybeGetHoliday(date: Date): HolidayInfo | undefined {
  const holidays = holiday_jp.between(date, date);
  const first = holidays[0];
  if (!first) {
    return undefined;
  }
  return { name: first.name, nameEn: first.name_en };
}

export function getWeekday(date: Date): WeekdayInfo {
  const weekday = WEEKDAYS[date.getDay()];
  if (!weekday) {
    throw new Error(`unreachable: invalid weekday index ${date.getDay()}`);
  }
  return weekday;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getRelativeInfo(date: Date, now: Date = new Date()): RelativeInfo {
  const today = startOfDay(now);
  const target = startOfDay(date);
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  let label: string;
  if (diffDays === 0) {
    label = 'Today';
  } else if (diffDays === 1) {
    label = 'Tomorrow';
  } else if (diffDays === -1) {
    label = 'Yesterday';
  } else if (diffDays > 0) {
    label = `In ${diffDays.toLocaleString()} days`;
  } else {
    label = `${(-diffDays).toLocaleString()} days ago`;
  }

  if (diffDays >= 0) {
    return { label };
  }

  let age = today.getFullYear() - target.getFullYear();
  const beforeBirthday =
    today.getMonth() < target.getMonth() ||
    (today.getMonth() === target.getMonth() && today.getDate() < target.getDate());
  if (beforeBirthday) {
    age -= 1;
  }
  return { label, age: `Age ${age}` };
}

export function formatIsoWithPrecision(date: Date, precision: DatePrecision): string {
  const year = date.getFullYear();
  if (precision === 'year') {
    return `${year}`;
  }
  const month = String(date.getMonth() + 1).padStart(2, '0');
  if (precision === 'month') {
    return `${year}-${month}`;
  }
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIso(now: Date = new Date()): string {
  return formatIsoWithPrecision(now, 'day');
}

function getDateExtras(date: Date, precision: DatePrecision, now: Date): DateExtras {
  if (precision !== 'day') {
    return { zodiac: getChineseZodiac(date.getFullYear()) };
  }
  return {
    holiday: maybeGetHoliday(date),
    zodiac: getChineseZodiac(date.getFullYear()),
    starSign: getStarSign(date.getMonth() + 1, date.getDate()),
    weekday: getWeekday(date),
    relative: getRelativeInfo(date, now),
  };
}

/**
 * Era label for a western date at a given precision. Transition periods are
 * labelled with both eras (e.g. 2019 -> 平成31年 / 令和元年).
 */
function maybeJapaneseForWestern(date: Date, precision: DatePrecision): ConversionResult['japanese'] | null {
  if (precision === 'day') {
    return maybeToJapanese(date);
  }

  const year = date.getFullYear();
  const month = date.getMonth();
  const rangeStart = precision === 'year' ? new Date(year, 0, 1) : new Date(year, month, 1);
  const rangeEnd = precision === 'year' ? new Date(year, 11, 31) : new Date(year, month + 1, 0);

  const endEra = maybeFindEraForDate(rangeEnd);
  if (!endEra) {
    return null;
  }
  const startEra = maybeFindEraForDate(rangeStart);

  const monthPart = precision === 'month' ? date.getMonth() + 1 : undefined;
  const format = (era: typeof endEra) => formatJapanese(era, getEraYear(rangeEnd, era), monthPart);
  const formatR = (era: typeof endEra) => formatRomaji(era, getEraYear(rangeEnd, era), monthPart);

  const isTransition = startEra !== null && startEra !== endEra;
  return {
    era: endEra,
    year: getEraYear(rangeEnd, endEra),
    month: monthPart,
    formatted: isTransition ? `${format(startEra)} / ${format(endEra)}` : format(endEra),
    formattedRomaji: isTransition ? `${formatR(startEra)} / ${formatR(endEra)}` : formatR(endEra),
  };
}

function japaneseFromParts(parts: JapaneseDateParts): ConversionResult['japanese'] {
  return {
    era: parts.era,
    year: parts.year,
    month: parts.month,
    day: parts.day,
    formatted: formatJapanese(parts.era, parts.year, parts.month, parts.day),
    formattedRomaji: formatRomaji(parts.era, parts.year, parts.month, parts.day),
  };
}

function precisionOfParts(parts: JapaneseDateParts): DatePrecision {
  if (parts.day !== undefined) {
    return 'day';
  }
  if (parts.month !== undefined) {
    return 'month';
  }
  return 'year';
}

export function processParsedDate(parsed: ParsedInput, now: Date = new Date()): ProcessedDateResult {
  if (parsed.type === 'empty') {
    return { type: 'empty' };
  }
  if (parsed.type === 'invalid') {
    return { type: 'invalid', error: parsed.error };
  }

  if (parsed.type === 'western' && parsed.westernDate) {
    const precision = parsed.precision ?? 'day';
    const japanese = maybeJapaneseForWestern(parsed.westernDate, precision);
    if (!japanese) {
      return { type: 'invalid', error: 'Dates before the Meiji era are not supported.' };
    }
    return {
      type: 'western',
      precision,
      conversion: {
        western: {
          date: parsed.westernDate,
          formatted: formatWestern(parsed.westernDate, precision !== 'year', precision === 'day'),
          iso: formatIsoWithPrecision(parsed.westernDate, precision),
        },
        japanese,
      },
      extras: getDateExtras(parsed.westernDate, precision, now),
    };
  }

  if (parsed.type === 'japanese' && parsed.japaneseDate) {
    const western = maybeToWestern(parsed.japaneseDate);
    if (!western) {
      return { type: 'invalid', error: 'Invalid era and year combination.' };
    }
    const precision = precisionOfParts(parsed.japaneseDate);
    return {
      type: 'japanese',
      precision,
      conversion: { western, japanese: japaneseFromParts(parsed.japaneseDate) },
      extras: getDateExtras(western.date, precision, now),
    };
  }

  if (parsed.type === 'ambiguous' && parsed.alternativeInterpretations) {
    const alternatives = parsed.alternativeInterpretations
      .map((alt) => {
        if (!alt.western || !alt.japanese) {
          return null;
        }
        const precision = precisionOfParts(alt.japanese);
        return {
          label: alt.label,
          conversion: {
            western: {
              date: alt.western,
              formatted: formatWestern(alt.western, precision !== 'year', precision === 'day'),
              iso: formatIsoWithPrecision(alt.western, precision),
            },
            japanese: japaneseFromParts(alt.japanese),
          },
          extras: getDateExtras(alt.western, precision, now),
        };
      })
      .filter((alt): alt is NonNullable<typeof alt> => alt !== null);
    return { type: 'ambiguous', alternatives };
  }

  return { type: 'invalid', error: 'Unknown error.' };
}
