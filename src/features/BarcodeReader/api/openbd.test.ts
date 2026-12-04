import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchBook, parseOpenBDResponse, type OpenBDResponse } from './openbd'

const ISBN = '9784101010014'

// openBD の実際のレスポンスの構造を縮めたもの
const fullResponse: OpenBDResponse = [{
    summary: {
        isbn: ISBN,
        title: '吾輩は猫である',
        author: '夏目漱石／著',
        cover: 'https://cover.openbd.jp/9784101010014.jpg',
    },
    onix: {
        DescriptiveDetail: {
            Contributor: [
                { PersonName: { content: '夏目, 漱石' } },
                { PersonName: { content: '注釈 太郎' } },
            ],
        },
        PublishingDetail: {
            Publisher: { PublisherName: '新潮社' },
            PublishingDate: [{ Date: '20030601' }],
        },
        ProductSupply: {
            SupplyDetail: { Price: [{ PriceAmount: '990' }] },
        },
        CollateralDetail: {
            TextContent: [{ Text: '内容紹介' }, { Text: '目次' }],
        },
    },
}]

describe('parseOpenBDResponse', () => {
    it('openBD のレスポンスを Book に変換する', () => {
        expect(parseOpenBDResponse(fullResponse, ISBN)).toEqual({
            isbn: ISBN,
            title: '吾輩は猫である',
            // 著者名の整形（カンマ除去など）は Notion 用の変換で行うので、ここではそのまま
            authors: ['夏目, 漱石', '注釈 太郎'],
            publisher: '新潮社',
            publicationDate: '20030601',
            price: 990,
            coverUrl: 'https://cover.openbd.jp/9784101010014.jpg',
            description: '内容紹介\n\n目次',
        })
    })

    it.each<[string, OpenBDResponse]>([
        ['該当なし（[null]）', [null]],
        ['空配列', []],
        ['タイトルなし', [{ summary: { isbn: ISBN } }]],
        ['タイトルが空文字', [{ summary: { title: '' } }]],
    ])('書籍として扱えない場合は undefined を返す: %s', (_label, response) => {
        expect(parseOpenBDResponse(response, ISBN)).toBeUndefined()
    })

    it('タイトル以外がない場合は、ISBN を引数から補い、他は未設定にする', () => {
        expect(parseOpenBDResponse([{ summary: { title: 'T' } }], ISBN)).toEqual({
            isbn: ISBN,
            title: 'T',
            authors: [],
            publisher: undefined,
            publicationDate: undefined,
            price: undefined,
            coverUrl: undefined,
            description: undefined,
        })
    })

    it('Contributor に名前がなければ summary.author を著者にする', () => {
        const response: OpenBDResponse = [{
            summary: { title: 'T', author: '代替 著者' },
            onix: { DescriptiveDetail: { Contributor: [{}, { PersonName: {} }, null] } },
        }]
        expect(parseOpenBDResponse(response, ISBN)?.authors).toEqual(['代替 著者'])
    })

    it('空文字の表紙・出版日・出版社・紹介文は未設定として扱う', () => {
        const response: OpenBDResponse = [{
            summary: { title: 'T', cover: '' },
            onix: {
                PublishingDetail: { Publisher: { PublisherName: '' }, PublishingDate: [{ Date: '' }] },
                CollateralDetail: { TextContent: [{ Text: '' }, {}, null] },
            },
        }]
        const book = parseOpenBDResponse(response, ISBN)
        expect(book?.coverUrl).toBeUndefined()
        expect(book?.publicationDate).toBeUndefined()
        expect(book?.publisher).toBeUndefined()
        expect(book?.description).toBeUndefined()
    })
})

describe('fetchBook', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('openBD に ISBN を問い合わせて Book を返す', async () => {
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json(fullResponse))
        vi.stubGlobal('fetch', fetchMock)

        const book = await fetchBook(ISBN)

        expect(fetchMock).toHaveBeenCalledWith(`https://api.openbd.jp/v1/get?isbn=${ISBN}`)
        expect(book?.title).toBe('吾輩は猫である')
    })

    it('該当する書籍がなければ undefined を返す', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([null])))
        await expect(fetchBook(ISBN)).resolves.toBeUndefined()
    })

    it('HTTP エラーのときは例外を投げる', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 503, statusText: 'Service Unavailable' })))
        await expect(fetchBook(ISBN)).rejects.toThrow('openBD 503 Service Unavailable')
    })
})
