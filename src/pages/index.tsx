import Head from 'next/head'
import HomeComponent from '@/features/HomeComponent/HomeComponent'
import { ThemeProvider } from '@mui/material'
import { theme } from '@/styles/theme'

export default function Home() {
  return (
    <>
      <Head>
        <title>ISBN Barcode Reader</title>
        <meta name="description" content="Scan a book's ISBN barcode and add it to your Notion database" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <ThemeProvider theme={theme}>
        <HomeComponent />
      </ThemeProvider>
    </>
  )
}
