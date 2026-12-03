import type { Book } from '../types'

const OPENBD_URL = 'https://api.openbd.jp/v1/get'

// openBD のレスポンスのうち、このアプリで使う項目だけを型にしている
type OpenBDBook = {
    summary?: {
        isbn?: string
        title?: string
        author?: string
        cover?: string
    }
    onix?: {
        DescriptiveDetail?: {
            Contributor?: Array<{ PersonName?: { content?: string } } | null>
        }
        PublishingDetail?: {
            Publisher?: { PublisherName?: string }
            PublishingDate?: Array<{ Date?: string }>
        }
        ProductSupply?: {
            SupplyDetail?: { Price?: Array<{ PriceAmount?: string }> }
        }
        CollateralDetail?: {
            TextContent?: Array<{ Text?: string } | null>
        }
    }
}
export type OpenBDResponse = Array<OpenBDBook | null>

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === 'string' && value !== ''

/** openBD から書籍情報を取得する。該当する書籍がなければ undefined を返す */
export async function fetchBook(isbn: string): Promise<Book | undefined> {
    const response = await fetch(`${OPENBD_URL}?isbn=${encodeURIComponent(isbn)}`)
    if (!response.ok) {
        throw new Error(`openBD ${response.status} ${response.statusText}`)
    }
    return parseOpenBDResponse(await response.json(), isbn)
}

export function parseOpenBDResponse(response: OpenBDResponse, isbn: string): Book | undefined {
    // 該当する書籍がない場合、openBD は [null] を返す
    const data = response?.[0]
    const title = data?.summary?.title
    if (!data || !isNonEmptyString(title)) {
        return undefined
    }

    // 著者は ONIX の Contributor を優先し、なければ summary.author を使う
    const contributorNames = (data.onix?.DescriptiveDetail?.Contributor ?? [])
        .map((contributor) => contributor?.PersonName?.content)
        .filter(isNonEmptyString)
    const summaryAuthor = data.summary?.author
    const authors = contributorNames.length > 0
        ? contributorNames
        : isNonEmptyString(summaryAuthor) ? [summaryAuthor] : []

    const publisher = data.onix?.PublishingDetail?.Publisher?.PublisherName
    const publicationDate = data.onix?.PublishingDetail?.PublishingDate?.at(0)?.Date
    const priceAmount = data.onix?.ProductSupply?.SupplyDetail?.Price?.at(0)?.PriceAmount
    const cover = data.summary?.cover
    const description = (data.onix?.CollateralDetail?.TextContent ?? [])
        .map((content) => content?.Text)
        .filter(isNonEmptyString)
        .join('\n\n')

    return {
        isbn: data.summary?.isbn ?? isbn,
        title,
        authors,
        publisher: isNonEmptyString(publisher) ? publisher : undefined,
        publicationDate: isNonEmptyString(publicationDate) ? publicationDate : undefined,
        price: priceAmount !== undefined ? parseInt(priceAmount) : undefined,
        coverUrl: isNonEmptyString(cover) ? cover : undefined,
        description: description !== '' ? description : undefined,
    }
}
