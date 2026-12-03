
export const SaveLocalStorage = (key: string, value: string) => {
    localStorage.setItem(key, value);
}
export const GetLocalStorage = (key: string) => {
    return localStorage.getItem(key);
}
export const RemoveLocalStorage = (key: string) => {
    localStorage.removeItem(key);
}
