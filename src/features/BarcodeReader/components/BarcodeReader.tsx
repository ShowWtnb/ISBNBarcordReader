import { Box, Button, CircularProgress, Grid, Modal, TextField } from '@mui/material'
import React, { useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import { createNotionPage, toNotionPage } from '../api/notion'
import { DB_ID_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../const'
import { useBookSearch } from '../hooks/useBookSearch'
import { useCloseOnBrowserBack } from '../hooks/useCloseOnBrowserBack'
import { useStoredSetting } from '../hooks/useStoredSetting'
import BookSummary from './BookSummary'
import Scanner from './Scanner'
import SettingField from './SettingField'

const progressModalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: '#0000',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
    textAlign: 'center',
} as const

const centeredGridSx = { alignItems: 'center', alignContent: 'center', justifyContent: 'center' } as const

export default function BarcodeReader() {
    const [isbn, setIsbn] = useState('')
    const [isScannerVisible, setIsScannerVisible] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const book = useBookSearch(isbn)
    const databaseId = useStoredSetting(DB_ID_STORAGE_KEY)
    const token = useStoredSetting(TOKEN_STORAGE_KEY)

    // スキャン中にブラウザの「戻る」が押されたらスキャン画面だけを閉じる
    useCloseOnBrowserBack(isScannerVisible, () => setIsScannerVisible(false))

    function onScanError(message: string): void {
        // 同じエラーが連続しても重ねて表示しないよう toastId で抑止する
        toast.error(`Error: ${message}`, {
            toastId: 'scan-error',
            position: 'top-right',
        })
    }
    function onIsbnRead(code: string): void {
        toast.success('Book information successfully read.', {
            toastId: 'success1',
            position: 'bottom-center',
            autoClose: 2000,
        })
        setIsScannerVisible(false)
        setIsbn(code)
    }

    async function onClickUploadButton(): Promise<void> {
        if (book === undefined) {
            toast.error('Error: Please read a book barcode or enter an ISBN before uploading.', {
                position: 'bottom-center',
            })
            return
        }
        if (databaseId.value === '' || token.value === '') {
            toast.error('Error: Please check Notion Database ID and Notion API Token filled to upload book info to Notion.', {
                position: 'bottom-center',
            })
            return
        }
        setIsUploading(true)
        try {
            await createNotionPage(toNotionPage(book, databaseId.value), token.value)
            toast.success('Book information successfully uploaded.', {
                position: 'bottom-center',
                autoClose: 2000,
            })
        } catch (error) {
            console.log('BarcodeReader upload error', error)
            const message = error instanceof Error ? error.message : String(error)
            toast.error(`Error: ${message}`, {
                position: 'bottom-center',
            })
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <>
            <Box sx={{ margin: 1, textAlign: 'center' }}>
                <ToastContainer />
                <Grid container spacing={1} sx={centeredGridSx}>
                    {isScannerVisible ? (
                        // スキャン画面
                        <Grid size={12}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Scanner receiveIsbn={onIsbnRead} receiveError={onScanError} onCanceled={() => setIsScannerVisible(false)} />
                            </Box>
                        </Grid>
                    ) : (
                        // メイン画面
                        <>
                            <Grid size={12}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Button variant="outlined" onClick={() => setIsScannerVisible(true)}>Read Barcode</Button>
                                </Box>
                            </Grid>
                            <Grid size={12} container spacing={1} sx={centeredGridSx}>
                                <Grid size={{ xs: 10, sm: 'auto' }}>
                                    <Box sx={{ textAlign: 'center' }}>
                                        <TextField
                                            fullWidth
                                            sx={{ maxWidth: { xs: '80%', sm: 260 } }}
                                            autoComplete="off"
                                            id="isbn-read"
                                            label="ISBN"
                                            variant="outlined"
                                            value={isbn}
                                            onChange={(event) => setIsbn(event.target.value)} />
                                    </Box>
                                </Grid>
                            </Grid>
                            <Grid size={12}>
                                <SettingField
                                    id="notion-db-id"
                                    label="Notion DB ID"
                                    helpText="How to get DB ID."
                                    helpUrl="https://booknotion.site/setting-databaseid"
                                    rememberTooltip="**NOT SECURE** Save DB id on browser. Do not turn on on shared computers."
                                    value={databaseId.value}
                                    onChange={databaseId.setValue}
                                    remember={databaseId.remember}
                                    onRememberChange={databaseId.setRemember}
                                />
                            </Grid>
                            <Grid size={12}>
                                <SettingField
                                    id="notion-api-token"
                                    label="Notion API Token"
                                    helpText="How to get API Token and apply to Notion database."
                                    helpUrl="https://n-v-l.co/blog/what-is-notion-api#index_MoOg_c8n"
                                    rememberTooltip="**NOT SECURE** Save API Token on browser. Do not turn on on shared computers."
                                    value={token.value}
                                    onChange={token.setValue}
                                    remember={token.remember}
                                    onRememberChange={token.setRemember}
                                    secret
                                />
                            </Grid>
                            {book !== undefined && (
                                <Grid size={10}>
                                    <BookSummary book={book} />
                                </Grid>
                            )}
                            <Grid size={12}>
                                <Box sx={{ textAlign: 'center' }}>
                                    <Button variant="contained" onClick={onClickUploadButton}>Upload to Notion</Button>
                                </Box>
                            </Grid>
                        </>
                    )}
                </Grid>
            </Box>
            <Modal open={isUploading} aria-label="Uploading">
                <Box sx={progressModalStyle}>
                    <CircularProgress />
                </Box>
            </Modal>
        </>
    )
}
