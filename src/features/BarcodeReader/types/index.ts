/** openBD から取得した書籍情報（アプリ内で扱う形） */
export type Book = {
    isbn: string
    title: string
    authors: string[]
    publisher?: string
    /** openBD の出版日（例: "20230415"） */
    publicationDate?: string
    price?: number
    coverUrl?: string
    description?: string
}
