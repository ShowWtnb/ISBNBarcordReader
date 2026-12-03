import Scanner from "@/components/elements/barcord_reader/Scanner";
import { validationIsbn } from "@/utils/isbn";
import { HelpOutlined, Visibility, VisibilityOff } from "@mui/icons-material";
import { Box, Button, Checkbox, CircularProgress, FormControl, Grid, IconButton, InputAdornment, InputLabel, Modal, OutlinedInput, TextField, Tooltip, Typography } from "@mui/material";
import React, { useState, useEffect } from 'react'
import { ToastContainer, toast } from 'react-toastify'
// import 'react-toastify/dist/ReactToastify.css';
import { HtmlTooltip } from "../ToolTip/HtmlTooltip";
import { GetLocalStorage, RemoveLocalStorage, SaveLocalStorage } from "@/utils/LocalStorage";

const LOCAL_ID = 'ISBN_BARCODE_READER';
const DB_ID_STORAGE_KEY = LOCAL_ID + 'NOTION_DB_ID';
const TOKEN_STORAGE_KEY = LOCAL_ID + 'NOTION_API_TOKEN';
// スキャン中に積むダミー履歴の目印（Next.js のルーター用の state と区別する）
const SCANNER_HISTORY_KEY = 'isbnBarcodeScanner';
const style = {
    position: 'absolute' as 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: '#0000',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

type InputChangeEvent = React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

export default function BarcodeReader() {
    //#region 初期化
    const [isbn, setIsbn] = useState<string>('')
    const [isScannerVisible, setIsScannerVisible] = useState<boolean>(false)
    const [onProgress, setOnProgress] = useState(false)
    // 書籍情報（Notion に送る properties）。database_id はアップロード時に DbId から組み立てる
    const [json2Notion, setJson2Notion] = useState<NotionPage>(JSON_DATA)
    const [DbId, setDbid] = useState<string>('')
    const [DBIDChecked, setDBIDChecked] = useState<boolean>(false)
    const [token, setToken] = useState<string>('')
    const [tokenChecked, setTokenChecked] = useState<boolean>(false)
    useEffect(() => {
        const id = GetLocalStorage(DB_ID_STORAGE_KEY);
        if (id !== null) {
            setDbid(id);
            setDBIDChecked(true);
        }
        const t = GetLocalStorage(TOKEN_STORAGE_KEY);
        if (t !== null) {
            setToken(t);
            setTokenChecked(true);
        }
    }, [])
    //#endregion
    //#region バーコードリーダーのコールバック
    // ボタンが押された時のアクション
    function onClickButton(): void {
        setIsScannerVisible(true);
    }
    function onScanCanceled(): void {
        setIsScannerVisible(false);
    }
    function onScanError(message: string): void {
        // 同じエラーが連続しても重ねて表示しないよう toastId で抑止する
        toast.error(`Error: ${message}`, {
            toastId: 'scan-error',
            position: 'top-right',
        })
    }
    function onISBNRead(code: string): void {
        toast.success(`Book information successfully read.`, {
            toastId: 'success1',
            position: 'bottom-center',
            autoClose: 2000,
        })
        setIsScannerVisible(false);
        setIsbn(code);
    }
    //#endregion
    //#region アップロードする
    const isBookLoaded = json2Notion.properties.title.title.at(0)?.text.content !== 'N/A'
    async function onClickUploadButton(): Promise<void> {
        if (!isBookLoaded) {
            toast.error('Error: Please read a book barcode or enter an ISBN before uploading.', {
                position: 'bottom-center',
            })
            return;
        }
        if (DbId === '' || token === '') {
            const error_message = 'Please check Notion Database ID and Notion API Token filled to upload book info to Notion.'
            toast.error(`Error: ${error_message}`, {
                position: 'bottom-center',
            })
            return;
        }
        setOnProgress(true)
        try {
            await add_item({ ...json2Notion, parent: { type: 'database_id', database_id: DbId } }, token);
            toast.success(`Book information successfully uploaded.`, {
                position: 'bottom-center',
                autoClose: 2000,
            })
        } catch (error) {
            console.log('BarcodeReader onClickUploadButton error', error)
            const message = error instanceof Error ? error.message : String(error)
            toast.error(`Error: ${message}`, {
                position: 'bottom-center',
            })
        } finally {
            setOnProgress(false)
        }
    }
    //#endregion
    //#region ISBN
    useEffect(() => {
        if (!validationIsbn(isbn)) return;
        // ISBN が続けて変わったとき、古いリクエストの結果で上書きしないようにする
        let ignore = false;
        get_openBD(isbn).then((res) => {
            if (ignore) return;
            if (res === undefined) {
                setJson2Notion(JSON_DATA);
                toast.warn(`Book not found: ${isbn}`, {
                    position: 'bottom-center',
                })
                return;
            }
            setJson2Notion(res);
        }).catch((error) => {
            if (ignore) return;
            console.log('BarcodeReader get_openBD error', error);
            setJson2Notion(JSON_DATA);
            toast.error(`Error: Failed to get book information.`, {
                position: 'bottom-center',
            })
        })
        return () => {
            ignore = true;
        }
    }, [isbn])
    function onIsbnTextChanged(event: InputChangeEvent): void {
        setIsbn(event.target.value);
    }
    //#endregion
    //#region DBのID
    function onDbidTextChanged(event: InputChangeEvent): void {
        const value = event.target.value;
        setDbid(value);
        if (DBIDChecked) {
            SaveLocalStorage(DB_ID_STORAGE_KEY, value);
        }
    }
    function handleDBIDCheckBoxChange(event: React.ChangeEvent<HTMLInputElement>): void {
        const checked = event.target.checked;
        setDBIDChecked(checked);
        // チェックを外したらブラウザに保存済みの値も消す
        if (checked) {
            SaveLocalStorage(DB_ID_STORAGE_KEY, DbId);
        } else {
            RemoveLocalStorage(DB_ID_STORAGE_KEY);
        }
    }
    //#endregion
    //#region Token
    function onTokenTextChanged(event: InputChangeEvent): void {
        const value = event.target.value;
        setToken(value);
        if (tokenChecked) {
            SaveLocalStorage(TOKEN_STORAGE_KEY, value);
        }
    }
    function handleTokenCheckBoxChange(event: React.ChangeEvent<HTMLInputElement>): void {
        const checked = event.target.checked;
        setTokenChecked(checked);
        // チェックを外したらブラウザに保存済みの値も消す
        if (checked) {
            SaveLocalStorage(TOKEN_STORAGE_KEY, token);
        } else {
            RemoveLocalStorage(TOKEN_STORAGE_KEY);
        }
    }
    //#endregion
    //#region パスワードボックス
    const [showPassword, setShowPassword] = useState(false);
    const handleClickShowPassword = () => setShowPassword((show) => !show);
    const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    };
    //#endregion
    //#region 戻るボタンの検知
    // スキャン中はダミーの履歴を1つ積み、ブラウザの「戻る」でスキャン画面だけを閉じる
    useEffect(() => {
        if (!isScannerVisible) return;
        window.history.pushState({ [SCANNER_HISTORY_KEY]: true }, '');
        let closedByBackButton = false;
        const handlePopstate = (event: PopStateEvent) => {
            // ダミー履歴に戻ってきただけの場合は何もしない
            if (event.state?.[SCANNER_HISTORY_KEY]) return;
            closedByBackButton = true;
            setIsScannerVisible(false);
        };
        window.addEventListener('popstate', handlePopstate);
        return () => {
            window.removeEventListener('popstate', handlePopstate);
            // 閉じるボタンや読み取り成功で閉じた場合は、積んだダミー履歴を取り除く
            if (!closedByBackButton && window.history.state?.[SCANNER_HISTORY_KEY]) {
                window.history.back();
            }
        };
    }, [isScannerVisible]);
    //#endregion
    return (
        <>
            <Box sx={{ margin: 1, textAlign: 'center' }}>
                <ToastContainer />
                <Grid container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
                    {
                        isScannerVisible ?
                            <>{/* スキャン画面 */}
                                <Grid size={12}>
                                    <Box sx={{ textAlign: 'center' }}>
                                        <Scanner receiveIsbn={onISBNRead} receiveError={onScanError} onCanceled={onScanCanceled} />
                                    </Box>
                                </Grid>
                            </>
                            :
                            <>{/* メイン画面 */}
                                {/* スキャン画面を出すボタン */}
                                <Grid size={12}>
                                    <Box sx={{ textAlign: 'center' }}>
                                        <Button variant="outlined" onClick={onClickButton}>Read Barcode</Button>
                                    </Box>
                                </Grid>
                                {/* ISBNを入力するテキストボックス */}
                                <Grid size={12} container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
                                    <Grid size={{ xs: 10, sm: 'auto' }} >
                                        <Box sx={{ textAlign: 'center' }}>
                                            <TextField
                                                fullWidth
                                                sx={{ maxWidth: { xs: '80%', sm: 260 } }}
                                                autoComplete='off'
                                                id="isbn-read"
                                                label="ISBN"
                                                variant="outlined"
                                                value={isbn}
                                                onChange={onIsbnTextChanged} />
                                        </Box>
                                    </Grid>
                                </Grid>
                                {/* DBのIDを入力するテキストボックス */}
                                <Grid size={12}>
                                    <Grid container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
                                        <Grid size={{ xs: 1, sm: 'auto' }}>
                                            <Box sx={{ textAlign: 'right' }}>
                                                <HtmlTooltip
                                                    title={
                                                        <React.Fragment>
                                                            <Typography color="inherit">Notion DB ID</Typography>
                                                            {"How to get DB ID. "}<em>{""}</em> <b>{''}</b><a href="https://booknotion.site/setting-databaseid" target="_blank">look here</a>{'.'}<u>{''}</u>
                                                        </React.Fragment>
                                                    }
                                                >
                                                    <span>
                                                        <IconButton disabled>
                                                            <HelpOutlined />
                                                        </IconButton>
                                                    </span>
                                                </HtmlTooltip>
                                            </Box>
                                        </Grid>
                                        <Grid size={{ xs: 10, sm: 'auto' }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                <TextField
                                                    fullWidth
                                                    sx={{ maxWidth: { xs: '80%', sm: 260 } }}
                                                    id="outlined-basic"
                                                    label="Notion DB ID"
                                                    variant="outlined"
                                                    value={DbId}
                                                    onChange={onDbidTextChanged}
                                                />
                                            </Box>
                                        </Grid>
                                        <Grid size={{ xs: 1, sm: 'auto' }}>
                                            <Box sx={{ textAlign: 'left' }}>
                                                <Tooltip title='**NOT SECURE** Save DB id on browser. Do not turn on on shared computers.' >
                                                    <Checkbox color="primary" checked={DBIDChecked} onChange={handleDBIDCheckBoxChange} />
                                                </Tooltip>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Grid>
                                {/* Tokenを入力するテキストボックス */}
                                <Grid size={12}>
                                    <Grid container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
                                        <Grid size={{ xs: 1, sm: 'auto' }}>
                                            <Box sx={{ textAlign: 'right' }}>
                                                <HtmlTooltip
                                                    title={
                                                        <React.Fragment>
                                                            <Typography color="inherit">Notion API Token</Typography>
                                                            {"How to get API Token and apply to Notion database. "}<em>{""}</em> <b>{''}</b><a href="https://n-v-l.co/blog/what-is-notion-api#index_MoOg_c8n" target="_blank">look here</a>{'.'}<u>{''}</u>
                                                        </React.Fragment>
                                                    }
                                                >
                                                    <span>
                                                        <IconButton disabled>
                                                            <HelpOutlined />
                                                        </IconButton>
                                                    </span>
                                                </HtmlTooltip>
                                            </Box>
                                        </Grid>
                                        <Grid size={{ xs: 10, sm: 'auto' }}>
                                            <Box sx={{ textAlign: 'center' }}>
                                                {/* <TextField id="outlined-basic" label="NotionAPI Token" variant="outlined" value={token} onChange={onTokenTextChanged} /> */}
                                                <FormControl
                                                    fullWidth
                                                    sx={{ maxWidth: { xs: '80%', sm: 260 } }}

                                                    //  sx={{ m: 1, width: '25ch' }}
                                                    variant="outlined">
                                                    <InputLabel htmlFor="notion-api-token">Notion API Token</InputLabel>
                                                    <OutlinedInput
                                                        id="notion-api-token"
                                                        autoComplete="off"
                                                        value={token}
                                                        type={showPassword ? 'text' : 'password'}
                                                        endAdornment={
                                                            <InputAdornment position="end">
                                                                <IconButton
                                                                    aria-label="toggle password visibility"
                                                                    onClick={handleClickShowPassword}
                                                                    onMouseDown={handleMouseDownPassword}
                                                                    edge="end"
                                                                >
                                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                                </IconButton>
                                                            </InputAdornment>
                                                        }
                                                        label="Notion API Token"
                                                        onChange={onTokenTextChanged}
                                                    />
                                                </FormControl>
                                            </Box>
                                        </Grid>
                                        <Grid size={{ xs: 1, sm: 'auto' }}>
                                            <Box sx={{ textAlign: 'left' }}>
                                                <Tooltip title='**NOT SECURE** Save API Token on browser. Do not turn on on shared computers.' >
                                                    <Checkbox color="primary" checked={tokenChecked} onChange={handleTokenCheckBoxChange} />
                                                </Tooltip>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Grid>
                                {/* 書籍情報を表示するボックス */}
                                {
                                    isBookLoaded ?
                                        <>
                                            <Grid size={10}>
                                                <Box sx={{ margin: 1, p: 2, border: '1px solid grey' }}>
                                                    <Grid container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
                                                        <Grid size={{ xs: 12, sm: 6 }}>
                                                            <Box sx={{ margin: 1, textAlign: { xs: 'center', sm: 'right' } }}>
                                                                <Typography>{json2Notion?.properties?.title?.title?.at(0)?.text?.content}</Typography>
                                                            </Box>
                                                        </Grid>
                                                        <Grid size={{ xs: 12, sm: 6 }}>
                                                            <Box sx={{ margin: 1, textAlign: { xs: 'center', sm: 'left' } }}>                                                                <Typography>{json2Notion.properties.Authors.multi_select.map((author) => author.name).join(', ')}</Typography>
                                                            </Box>
                                                        </Grid>
                                                    </Grid>
                                                </Box>
                                            </Grid>
                                        </>
                                        :
                                        <></>
                                }
                                {/* アップロードするボタン */}
                                <Grid size={12}>
                                    <Box sx={{ textAlign: 'center' }}>
                                        <Button variant="contained" onClick={onClickUploadButton}>Upload to Notion</Button>
                                    </Box>
                                </Grid>
                            </>
                    }
                </Grid>
            </Box>
            <Modal
                open={onProgress}
                // open={true}
                // onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={{ ...style, textAlign: 'center' }}>
                    <CircularProgress />
                </Box>
            </Modal>
        </>
    );
}

const openBD_base = 'https://api.openbd.jp/v1/get?isbn=';
// openBD から書籍情報を取得する。見つからなければ undefined を返す
const get_openBD = async (isbn: string): Promise<NotionPage | undefined> => {
    const result = await fetch(openBD_base + encodeURIComponent(isbn), {
        "method": "GET",
    });
    if (!result.ok) {
        throw new Error(`openBD ${result.status} ${result.statusText}`);
    }
    const json = await result.json();
    return convertOpenBD2Notion(json, isbn);
}
// Notion の rich_text は 1要素あたり 2000 文字まで
const NOTION_TEXT_MAX_LENGTH = 2000;
function toRichText(text: string) {
    const chunks = [];
    for (let i = 0; i < text.length; i += NOTION_TEXT_MAX_LENGTH) {
        chunks.push({ "text": { "content": text.slice(i, i + NOTION_TEXT_MAX_LENGTH) } });
    }
    return chunks;
}
// openBDから取得したJsonをNotionに上げられる形に変換する
function convertOpenBD2Notion(a_json: any, isbn: string): NotionPage | undefined {
    // 該当する書籍がない場合、openBD は [null] を返す
    const json = a_json?.[0];
    if (json == null) {
        return undefined;
    }
    const new_json = structuredClone(JSON_DATA);

    if (json?.summary?.title != undefined) {
        new_json.properties.title.title = [
            {
                "text": {
                    "content": json.summary.title
                }
            }
        ]
    }

    // 作者名がカンマで区切られている場合がある
    // カンマは仕様で許可されていないInvalid select option, commas not allowed
    const contributors: any[] = json?.onix?.DescriptiveDetail?.Contributor ?? [];
    const authors = contributors
        .map((element) => element?.PersonName?.content)
        .filter((name): name is string => typeof name === 'string' && name !== '')
        .map((name) => ({ "name": validationAuthorTextFormat(name) }));
    if (authors.length > 0) {
        new_json.properties.Authors.multi_select = authors;
    } else if (typeof json?.summary?.author === 'string' && json.summary.author !== '') {
        new_json.properties.Authors.multi_select = [{ "name": validationAuthorTextFormat(json.summary.author) }];
    }

    new_json.properties.Location.select = { "name": "Home" }

    if (json?.summary?.cover != undefined) {
        if (json?.summary?.cover != '') {
            new_json.properties.Thumbnail = { "url": json.summary.cover }
        }
    }

    new_json.properties.ISBN_13.rich_text = [
        {
            "text": {
                "content": json?.summary?.isbn ?? isbn
            }
        }
    ]

    const publishingDate = json?.onix?.PublishingDetail?.PublishingDate?.at(0)?.Date;
    new_json.properties.Publication.date = {
        "start": (publishingDate != undefined && publishingDate != '') ? publishingDate : '19000101'
    }

    const publisherName = json?.onix?.PublishingDetail?.Publisher?.PublisherName;
    if (typeof publisherName === 'string' && publisherName !== '') {
        new_json.properties.Publisher.multi_select = [
            {
                // multi_select の選択肢にカンマは使えない
                "name": publisherName.replace(/,/g, '')
            }
        ]
    }

    if (json?.onix?.ProductSupply?.SupplyDetail?.Price?.at(0)?.PriceAmount != undefined) {
        new_json.properties.Price = {
            "number": parseInt(json.onix.ProductSupply.SupplyDetail.Price.at(0).PriceAmount)
        }
    }

    const textContents: any[] = json?.onix?.CollateralDetail?.TextContent ?? [];
    const description = textContents
        .map((element) => element?.Text)
        .filter((text): text is string => typeof text === 'string' && text !== '')
        .join('\n\n');
    if (description !== '') {
        new_json.properties.Description.rich_text = toRichText(description);
    }

    return new_json;
}
function validationAuthorTextFormat(text: string): string {
    // カンマを取り除く（multi_select の選択肢にカンマは使えない）
    // スペースを取り除く（禁止されているわけではないが、気持ち悪いので）
    return text.replace(/[, ]/g, '');
}
const JSON_DATA = {
    "parent": {
        "type": "database_id",
        "database_id": "N/A"
    },
    "properties": {
        "title": {
            "title": [
                {
                    "text": {
                        "content": "N/A"
                    }
                }
            ]
        },
        "Authors": {
            "multi_select": [
                {
                    "name": "N/A"
                }
            ]
        },
        "Location": {
            "select": {
                "name": "N/A"
            }
        },
        "URL": {
            "url": "N/A"
        },
        "Thumbnail": {
            "url": "N/A"
        },
        "ISBN_13": {
            "rich_text": [
                {
                    "text": {
                        "content": "N/A"
                    }
                }
            ]
        },
        "Publication": {
            "date": {
                "start": "1900-01-01T00:00:00+0000"
            }
        },
        "Publisher": {
            "multi_select": [
                {
                    "name": "N/A"
                }
            ]
        },
        "Price": {
            "number": -1
        },
        "Description": {
            "rich_text": [
                {
                    "text": {
                        "content": "N/A"
                    }
                }
            ]
        }
    }
}
type NotionPage = typeof JSON_DATA;

// サーバーの API ルート（/api/notion_api）経由で Notion にページを追加する
export const add_item = async (json_data: object, token: string): Promise<void> => {
    const response = await fetch(`api/notion_api`, {
        "headers": {
            "accept": "application/json",
            "Authorization": `Bearer ${token}`,
            "Content-Type": `application/json`,
        },
        "method": "POST",
        "body": JSON.stringify(json_data)
    });
    if (response.ok) {
        return;
    }
    // エラー本文が JSON でない場合もあるので、読めなければステータスだけ使う
    const body = await response.json().catch(() => undefined);
    console.log('add_item error', response.status, body);
    if (body?.message) {
        throw new Error([body.status ?? response.status, body.code, body.message].filter(Boolean).join(' '));
    }
    throw new Error(`${response.status} ${response.statusText}`);
}
function removeBackSlash(text: string) {
    var res = text
    // カンマを取り除く
    const commas = '\\';
    if (res.includes(commas)) {
        var sub = res.split(commas);
        res = "";
        for (let i = 0; i < sub.length; i++) {
            const element = sub[i];
            res += element
        }
    }
    return res;
}
// export const add_item = (json_data: object, token: string) => {
//     return new Promise((resolve, reject) => {
//         const data = JSON.stringify(json_data);
//         var res = fetch(`https://api.notion.com/v1/pages`, {
//             "mode": 'no-cors',
//             "headers": {
//                 "accept": "application/json",
//                 "Authorization": `Bearer ${token}`,
//                 "Content-Type": `application/json`,
//                 "Notion-Version": `2022-06-28`,
//             },
//             "method": "POST",
//             "body": data
//         });
//         res.then((response) => {
//             if (response.status != 200) {
//                 console.log(response);
//                 alert(`Error on uploading`);

//                 reject(response);
//                 return;
//             }
//             resolve(response);
//             return;
//         });
//     });
// }