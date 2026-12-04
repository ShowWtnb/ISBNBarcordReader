import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { isValidIsbn13, normalizeIsbn } from '@/utils/isbn'
import { fetchBook } from '../api/openbd'
import type { Book } from '../types'

/** 有効な ISBN が入力されたら openBD から書籍情報を取得する（ハイフンや全角数字の入力にも対応） */
export function useBookSearch(input: string): Book | undefined {
    const [book, setBook] = useState<Book>()
    const isbn = normalizeIsbn(input)

    useEffect(() => {
        if (!isValidIsbn13(isbn)) return
        // ISBN が続けて変わったとき、古いリクエストの結果で上書きしないようにする
        let ignore = false
        fetchBook(isbn).then((result) => {
            if (ignore) return
            setBook(result)
            if (result === undefined) {
                toast.warn(`Book not found: ${isbn}`, {
                    position: 'bottom-center',
                })
            }
        }).catch((error) => {
            if (ignore) return
            console.log('useBookSearch fetchBook error', error)
            setBook(undefined)
            toast.error('Error: Failed to get book information.', {
                position: 'bottom-center',
            })
        })
        return () => {
            ignore = true
        }
    }, [isbn])

    return book
}
