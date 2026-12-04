import { useEffect, useState } from 'react'
import { GetLocalStorage, RemoveLocalStorage, SaveLocalStorage } from '@/utils/LocalStorage'

/**
 * 入力値と「ブラウザに保存するか」のチェック状態を管理する。
 * チェックが入っている間は入力のたびに localStorage に保存し、外したら削除する。
 */
export function useStoredSetting(storageKey: string) {
    const [value, setValueState] = useState('')
    const [remember, setRememberState] = useState(false)

    // localStorage はブラウザでしか使えないので、マウント後に読み込む
    // （初期値で読むとサーバーレンダリングの結果と食い違い、Hydration エラーになる）
    useEffect(() => {
        const stored = GetLocalStorage(storageKey)
        if (stored !== null) {
            // oxlint-disable-next-line react/set-state-in-effect -- 外部ストレージとの同期のため意図的に effect で設定する
            setValueState(stored)
            setRememberState(true)
        }
    }, [storageKey])

    const setValue = (newValue: string) => {
        setValueState(newValue)
        if (remember) {
            SaveLocalStorage(storageKey, newValue)
        }
    }
    const setRemember = (checked: boolean) => {
        setRememberState(checked)
        if (checked) {
            SaveLocalStorage(storageKey, value)
        } else {
            RemoveLocalStorage(storageKey)
        }
    }

    return { value, setValue, remember, setRemember }
}
