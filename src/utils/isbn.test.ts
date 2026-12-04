import { describe, expect, it } from 'vitest'
import { isValidIsbn13, normalizeIsbn } from './isbn'

describe('normalizeIsbn', () => {
    it.each([
        ['ハイフン区切り', '978-4-10-101001-4'],
        ['空白区切り', '978 4 10 101001 4'],
        ['前後の空白', ' 9784101010014 '],
        ['全角数字', '９７８４１０１０１００１４'],
        ['全角ハイフン', '978－4－10－101001－4'],
        ['長音記号（日本語入力で入りがち）', '978ー4ー10ー101001ー4'],
        ['ハイフン記号（U+2010）', '978‐4‐10‐101001‐4'],
    ])('数字だけにそろえる: %s', (_label, input) => {
        expect(normalizeIsbn(input)).toBe('9784101010014')
        expect(isValidIsbn13(normalizeIsbn(input))).toBe(true)
    })

    it('数字以外の文字は残すので、不正な入力は検証で弾かれる', () => {
        expect(normalizeIsbn('ISBN978-4-10-101001-4')).toBe('ISBN9784101010014')
        expect(isValidIsbn13(normalizeIsbn('ISBN978-4-10-101001-4'))).toBe(false)
    })
})

describe('isValidIsbn13', () => {
    it.each([
        '9784101010014',
        '9780306406157',
        // チェックディジットが 0 になるケース（以前は誤って弾いていた）
        '9784062938440',
        // 979 始まり
        '9791234567896',
    ])('正しい ISBN-13 を受け付ける: %s', (isbn) => {
        expect(isValidIsbn13(isbn)).toBe(true)
    })

    it.each([
        ['チェックディジットが違う', '9784101010010'],
        ['12桁', '978410101001'],
        ['14桁', '97841010100140'],
        ['価格コード（192 始まりの2段目バーコード）', '1920095006008'],
        ['978 / 979 以外の始まり', '9774101010014'],
        ['ハイフン入り', '978-4101010014'],
        ['数字以外を含む', '97841010100a4'],
        ['空文字', ''],
    ])('不正な値を弾く: %s', (_label, isbn) => {
        expect(isValidIsbn13(isbn)).toBe(false)
    })
})
