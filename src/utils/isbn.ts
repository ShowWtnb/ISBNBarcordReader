
/**
 * 手入力された ISBN を数字だけの形にそろえる。
 * 全角数字を半角にし（NFKC）、ハイフン類（全角ハイフンや長音記号を含む）と空白を取り除く
 */
export const normalizeIsbn = (input: string): string =>
    input.normalize('NFKC').replace(/[\s\-‐‑‒–—―−ー]/g, '')

/**
 * ISBN-13 として正しいかを検証する（978 / 979 始まり + チェックディジット）
 * 書籍裏の2段目のバーコード（192始まりの価格コード）はここで弾かれる
 */
export const isValidIsbn13 = (isbn: string): boolean => {
    if (!/^97[89]\d{10}$/.test(isbn)) return false
    const isbnSum = isbn
        .substring(0, 12)
        .split('')
        .reduce((total, num, i) => total + Number(num) * (i % 2 === 0 ? 1 : 3), 0)
    // 合計が10の倍数のときチェックディジットは 0 になる
    const validDigit = (10 - (isbnSum % 10)) % 10
    return Number(isbn[12]) === validDigit
}
