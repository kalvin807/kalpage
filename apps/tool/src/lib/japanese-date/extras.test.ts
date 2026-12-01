import { describe, expect, it } from 'vitest';
import {
  formatIsoWithPrecision,
  getChineseZodiac,
  getRelativeInfo,
  getStarSign,
  getWeekday,
  maybeGetHoliday,
  processParsedDate,
} from './extras';
import { parseInput } from './parser';

describe('getChineseZodiac', () => {
  it.each([
    [2024, '辰（たつ）', 'Dragon'],
    [2025, '巳（へび）', 'Snake'],
    [2026, '午（うま）', 'Horse'],
    [2020, '子（ねずみ）', 'Rat'],
    [1868, '辰（たつ）', 'Dragon'],
  ])('maps %i to %s (%s)', (year, animal, animalEn) => {
    const result = getChineseZodiac(year);
    expect(result.animal).toBe(animal);
    expect(result.animalEn).toBe(animalEn);
  });
});

describe('getStarSign', () => {
  it.each([
    [12, 22, '山羊座'],
    [1, 19, '山羊座'],
    [1, 20, '水瓶座'],
    [3, 21, '牡羊座'],
    [8, 15, '獅子座'],
    [12, 21, '射手座'],
  ])('maps %i/%i to %s', (month, day, name) => {
    expect(getStarSign(month, day).name).toBe(name);
  });
});

describe('maybeGetHoliday', () => {
  it('returns holiday info on New Year Day', () => {
    expect(maybeGetHoliday(new Date(2024, 0, 1))).toEqual({
      name: '元日',
      nameEn: "New Year's Day",
    });
  });

  it('returns undefined on a regular weekday', () => {
    expect(maybeGetHoliday(new Date(2024, 0, 2))).toBeUndefined();
  });
});

describe('getWeekday', () => {
  it('returns Japanese and English weekday names', () => {
    expect(getWeekday(new Date(2024, 0, 15))).toEqual({ jp: '月曜日', en: 'Monday' });
  });
});

describe('getRelativeInfo', () => {
  const now = new Date(2026, 5, 15);

  it.each([
    [new Date(2026, 5, 15), 'Today', undefined],
    [new Date(2026, 5, 16), 'Tomorrow', undefined],
    [new Date(2026, 5, 14), 'Yesterday', 'Age 0'],
    [new Date(2026, 5, 25), 'In 10 days', undefined],
    [new Date(2000, 5, 15), '9,496 days ago', 'Age 26'],
    [new Date(2000, 5, 16), '9,495 days ago', 'Age 25'],
  ])('computes relative label and age', (target, label, age) => {
    expect(getRelativeInfo(target, now)).toEqual({ label, age });
  });
});

describe('formatIsoWithPrecision', () => {
  const date = new Date(2024, 0, 5);

  it.each([
    ['year' as const, '2024'],
    ['month' as const, '2024-01'],
    ['day' as const, '2024-01-05'],
  ])('formats %s precision as %s', (precision, expected) => {
    expect(formatIsoWithPrecision(date, precision)).toBe(expected);
  });
});

describe('processParsedDate', () => {
  const now = new Date(2026, 5, 15);

  it('labels era transition years with both eras', () => {
    const result = processParsedDate(parseInput('2019'), now);
    expect(result.type).toBe('western');
    expect(result.conversion?.japanese.formatted).toBe('平成31年 / 令和元年');
    expect(result.conversion?.japanese.formattedRomaji).toBe('Heisei 31 / Reiwa 1');
    expect(result.extras?.weekday).toBeUndefined();
    expect(result.extras?.zodiac.animalEn).toBe('Boar');
  });

  it('rejects dates before Meiji', () => {
    const result = processParsedDate(parseInput('1868-01-01'), now);
    expect(result.type).toBe('invalid');
    expect(result.error).toContain('Meiji');
  });

  it('returns alternatives for ambiguous numeric inputs', () => {
    const result = processParsedDate(parseInput('20'), now);
    expect(result.type).toBe('ambiguous');
    expect(result.alternatives?.length).toBeGreaterThan(1);
  });
});
