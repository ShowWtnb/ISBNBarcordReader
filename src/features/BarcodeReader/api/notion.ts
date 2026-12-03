import type { Book } from '../types'

// 値がない項目に入れるダミー値（Notion 側のデータベースはこの値を前提にしている）
const PLACEHOLDER = 'N/A'
const DEFAULT_LOCATION = 'Home'
const DEFAULT_PUBLICATION_DATE = '19000101'
const DEFAULT_PRICE = -1
// Notion の rich_text は 1要素あたり 2000 文字まで
const NOTION_TEXT_MAX_LENGTH = 2000

function toRichText(text: string) {
    const chunks = []
    for (let i = 0; i < text.length; i += NOTION_TEXT_MAX_LENGTH) {
        chunks.push({ text: { content: text.slice(i, i + NOTION_TEXT_MAX_LENGTH) } })
    }
    return chunks
}

// multi_select / select の選択肢にカンマは使えない（Invalid select option, commas not allowed）
const removeCommas = (text: string) => text.replace(/,/g, '')
// 著者名はスペースも取り除く（禁止されているわけではないが、表記ゆれを防ぐため）
const normalizeAuthorName = (name: string) => name.replace(/[, ]/g, '')

/** 書籍情報を Notion の「ページ作成」API に送る形に変換する */
export function toNotionPage(book: Book, databaseId: string) {
    const authors = book.authors.length > 0 ? book.authors.map(normalizeAuthorName) : [PLACEHOLDER]
    return {
        parent: { type: 'database_id', database_id: databaseId },
        properties: {
            title: { title: [{ text: { content: book.title } }] },
            Authors: { multi_select: authors.map((name) => ({ name })) },
            Location: { select: { name: DEFAULT_LOCATION } },
            URL: { url: PLACEHOLDER },
            Thumbnail: { url: book.coverUrl ?? PLACEHOLDER },
            ISBN_13: { rich_text: [{ text: { content: book.isbn } }] },
            Publication: { date: { start: book.publicationDate ?? DEFAULT_PUBLICATION_DATE } },
            Publisher: { multi_select: [{ name: book.publisher !== undefined ? removeCommas(book.publisher) : PLACEHOLDER }] },
            Price: { number: book.price ?? DEFAULT_PRICE },
            Description: { rich_text: toRichText(book.description ?? PLACEHOLDER) },
        },
    }
}
export type NotionPage = ReturnType<typeof toNotionPage>

/** サーバーの API ルート（/api/notion_api）経由で Notion にページを追加する */
export async function createNotionPage(page: NotionPage, token: string): Promise<void> {
    const response = await fetch('/api/notion_api', {
        headers: {
            accept: 'application/json',
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        method: 'POST',
        body: JSON.stringify(page),
    })
    if (response.ok) {
        return
    }
    // エラー本文が JSON でない場合もあるので、読めなければステータスだけ使う
    const body = await response.json().catch(() => undefined)
    console.log('createNotionPage error', response.status, body)
    if (body?.message) {
        throw new Error([body.status ?? response.status, body.code, body.message].filter(Boolean).join(' '))
    }
    throw new Error(`${response.status} ${response.statusText}`)
}
