const LOCAL_STORAGE_PREFIX = 'ISBN_BARCODE_READER';
// 既に保存されている値を読めるよう、キーの文字列は変更しないこと
export const DB_ID_STORAGE_KEY = LOCAL_STORAGE_PREFIX + 'NOTION_DB_ID';
export const TOKEN_STORAGE_KEY = LOCAL_STORAGE_PREFIX + 'NOTION_API_TOKEN';

// スキャン中に積むダミー履歴の目印（Next.js のルーター用の state と区別する）
export const SCANNER_HISTORY_KEY = 'isbnBarcodeScanner';

export const SCANNER_RETRY_COUNT_MAX = 10;
