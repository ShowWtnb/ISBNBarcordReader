import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Book } from '../types'
import { createNotionPage, toNotionPage } from './notion'

const DB_ID = 'database-id'

const fullBook: Book = {
    isbn: '9784101010014',
    title: '吾輩は猫である',
    authors: ['夏目, 漱石', '注釈 太郎'],
    publisher: '新潮社, 文庫',
    publicationDate: '20030601',
    price: 990,
    coverUrl: 'https://cover.openbd.jp/9784101010014.jpg',
    description: '内容紹介',
}

const minimalBook: Book = {
    isbn: '9784101010014',
    title: 'T',
    authors: [],
}

describe('toNotionPage', () => {
    it('Book を Notion のページ作成用の形に変換する', () => {
        expect(toNotionPage(fullBook, DB_ID)).toEqual({
            parent: { type: 'database_id', database_id: DB_ID },
            properties: {
                title: { title: [{ text: { content: '吾輩は猫である' } }] },
                // 著者名はカンマとスペースを取り除く
                Authors: { multi_select: [{ name: '夏目漱石' }, { name: '注釈太郎' }] },
                Location: { select: { name: 'Home' } },
                URL: { url: 'N/A' },
                Thumbnail: { url: 'https://cover.openbd.jp/9784101010014.jpg' },
                ISBN_13: { rich_text: [{ text: { content: '9784101010014' } }] },
                Publication: { date: { start: '20030601' } },
                // 出版社名はカンマだけ取り除く
                Publisher: { multi_select: [{ name: '新潮社 文庫' }] },
                Price: { number: 990 },
                Description: { rich_text: [{ text: { content: '内容紹介' } }] },
            },
        })
    })

    it('値がない項目にはダミー値を入れる', () => {
        const { properties } = toNotionPage(minimalBook, DB_ID)
        expect(properties.Authors).toEqual({ multi_select: [{ name: 'N/A' }] })
        expect(properties.Thumbnail).toEqual({ url: 'N/A' })
        expect(properties.Publication).toEqual({ date: { start: '19000101' } })
        expect(properties.Publisher).toEqual({ multi_select: [{ name: 'N/A' }] })
        expect(properties.Price).toEqual({ number: -1 })
        expect(properties.Description).toEqual({ rich_text: [{ text: { content: 'N/A' } }] })
    })

    it('紹介文は Notion の上限（2000文字）ごとに分割する', () => {
        const description = 'a'.repeat(4500)
        const { properties } = toNotionPage({ ...minimalBook, description }, DB_ID)
        const chunks = properties.Description.rich_text.map((item) => item.text.content)
        expect(chunks.map((chunk) => chunk.length)).toEqual([2000, 2000, 500])
        expect(chunks.join('')).toBe(description)
    })
})

describe('createNotionPage', () => {
    const page = toNotionPage(fullBook, DB_ID)

    beforeEach(() => {
        vi.spyOn(console, 'log').mockImplementation(() => {})
    })
    afterEach(() => {
        vi.unstubAllGlobals()
        vi.restoreAllMocks()
    })

    it('API ルートにトークン付きで POST する', async () => {
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ object: 'page' }))
        vi.stubGlobal('fetch', fetchMock)

        await createNotionPage(page, 'secret-token')

        const [url, init] = fetchMock.mock.calls[0]
        expect(url).toBe('/api/notion_api')
        expect(init).toMatchObject({
            method: 'POST',
            headers: { Authorization: 'Bearer secret-token' },
        })
        expect(JSON.parse(String(init?.body))).toEqual(page)
    })

    it('Notion のエラー内容をメッセージにして例外を投げる', async () => {
        const errorBody = { object: 'error', status: 400, code: 'validation_error', message: 'Title is not a property.' }
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(errorBody, { status: 400 })))

        await expect(createNotionPage(page, 'token')).rejects.toThrow('400 validation_error Title is not a property.')
    })

    it('エラー本文が JSON でなければステータスで例外を投げる', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 502, statusText: 'Bad Gateway' })))

        await expect(createNotionPage(page, 'token')).rejects.toThrow('502 Bad Gateway')
    })
})
