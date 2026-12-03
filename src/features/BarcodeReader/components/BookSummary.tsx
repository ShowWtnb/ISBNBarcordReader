import { Box, Grid, Typography } from '@mui/material'
import type { Book } from '../types'

/** 読み込んだ書籍のタイトルと著者を表示する */
export default function BookSummary({ book }: { book: Book }) {
    return (
        <Box sx={{ margin: 1, p: 2, border: '1px solid grey' }}>
            <Grid container spacing={1} sx={{ alignItems: 'center', alignContent: 'center', justifyContent: 'center' }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ margin: 1, textAlign: { xs: 'center', sm: 'right' } }}>
                        <Typography>{book.title}</Typography>
                    </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ margin: 1, textAlign: { xs: 'center', sm: 'left' } }}>
                        <Typography>{book.authors.join(', ')}</Typography>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    )
}
