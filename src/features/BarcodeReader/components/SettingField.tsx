import { HelpOutlined, Visibility, VisibilityOff } from '@mui/icons-material'
import { Box, Checkbox, Grid, IconButton, InputAdornment, TextField, Tooltip, Typography } from '@mui/material'
import React, { useState } from 'react'
import { HtmlTooltip } from '@/components/elements/ToolTip/HtmlTooltip'

type SettingFieldProps = {
    id: string
    label: string
    /** ヘルプのツールチップに出す説明と、詳しい手順のリンク */
    helpText: string
    helpUrl: string
    /** 「ブラウザに保存する」チェックボックスのツールチップ */
    rememberTooltip: string
    value: string
    onChange: (value: string) => void
    remember: boolean
    onRememberChange: (checked: boolean) => void
    /** true のとき入力を伏せ字にし、表示切り替えボタンを付ける */
    secret?: boolean
}

/** ヘルプ・入力欄・「ブラウザに保存する」チェックボックスを1行に並べた設定項目 */
export default function SettingField(props: SettingFieldProps) {
    const { id, label, helpText, helpUrl, rememberTooltip, value, onChange, remember, onRememberChange, secret = false } = props
    const [showSecret, setShowSecret] = useState(false)

    const visibilityToggle = secret ? (
        <InputAdornment position="end">
            <IconButton
                aria-label="toggle password visibility"
                onClick={() => setShowSecret((show) => !show)}
                onMouseDown={(event) => event.preventDefault()}
                edge="end"
            >
                {showSecret ? <VisibilityOff /> : <Visibility />}
            </IconButton>
        </InputAdornment>
    ) : undefined

    return (
        <Grid container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
            <Grid size={{ xs: 1, sm: 'auto' }}>
                <Box sx={{ textAlign: 'right' }}>
                    <HtmlTooltip
                        title={
                            <React.Fragment>
                                <Typography color="inherit">{label}</Typography>
                                {helpText}{' '}
                                <a href={helpUrl} target="_blank" rel="noopener noreferrer">look here</a>.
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
                        id={id}
                        label={label}
                        variant="outlined"
                        autoComplete="off"
                        type={secret && !showSecret ? 'password' : 'text'}
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                        slotProps={{ input: { endAdornment: visibilityToggle } }}
                    />
                </Box>
            </Grid>
            <Grid size={{ xs: 1, sm: 'auto' }}>
                <Box sx={{ textAlign: 'left' }}>
                    <Tooltip title={rememberTooltip}>
                        <Checkbox color="primary" checked={remember} onChange={(event) => onRememberChange(event.target.checked)} />
                    </Tooltip>
                </Box>
            </Grid>
        </Grid>
    )
}
