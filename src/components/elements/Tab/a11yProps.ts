/** Tab と TabPanel を紐付けるアクセシビリティ用の属性 */
export function a11yProps(index: number) {
    return {
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`,
    };
}
