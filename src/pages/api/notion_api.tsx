// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from 'next'

const NOTION_PAGES_URL = 'https://api.notion.com/v1/pages'
const NOTION_VERSION = '2022-06-28'

// ブラウザから直接 Notion API を叩くと CORS で弾かれるため、サーバー経由で中継する
export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        return res.status(405).json({ message: 'Method Not Allowed' })
    }
    const authorization = req.headers.authorization
    if (!authorization) {
        return res.status(401).json({ message: 'Notion API Token is required.' })
    }

    try {
        const result = await fetch(NOTION_PAGES_URL, {
            headers: {
                accept: 'application/json',
                Authorization: authorization,
                'Content-Type': 'application/json',
                'Notion-Version': NOTION_VERSION,
            },
            method: 'POST',
            body: JSON.stringify(req.body),
        })
        // Notion のレスポンスは通常 JSON だが、障害時などに JSON 以外が返ることもある
        const text = await result.text()
        let body: unknown
        try {
            body = JSON.parse(text)
        } catch {
            body = { message: text }
        }
        if (!result.ok) {
            console.log('notion_api Error', result.status, result.statusText)
        }
        return res.status(result.status).json(body)
    } catch (error) {
        console.log('notion_api fetch failed', error)
        return res.status(502).json({ message: 'Failed to connect to Notion API.' })
    }
}
