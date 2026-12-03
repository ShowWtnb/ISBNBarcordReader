import { useEffect, useRef } from 'react'
import { SCANNER_HISTORY_KEY } from '../const'

/**
 * isOpen の間はダミーの履歴を1つ積み、ブラウザの「戻る」で close を呼ぶ。
 * 戻る以外の方法で閉じた場合は、積んだダミー履歴を取り除く。
 */
export function useCloseOnBrowserBack(isOpen: boolean, close: () => void) {
    const closeRef = useRef(close)
    useEffect(() => {
        closeRef.current = close
    })

    useEffect(() => {
        if (!isOpen) return
        window.history.pushState({ [SCANNER_HISTORY_KEY]: true }, '')
        let closedByBackButton = false
        const handlePopstate = (event: PopStateEvent) => {
            // ダミー履歴に戻ってきただけの場合は何もしない
            if (event.state?.[SCANNER_HISTORY_KEY]) return
            closedByBackButton = true
            closeRef.current()
        }
        window.addEventListener('popstate', handlePopstate)
        return () => {
            window.removeEventListener('popstate', handlePopstate)
            // 閉じるボタンや読み取り成功で閉じた場合は、積んだダミー履歴を取り除く
            if (!closedByBackButton && window.history.state?.[SCANNER_HISTORY_KEY]) {
                window.history.back()
            }
        }
    }, [isOpen])
}
