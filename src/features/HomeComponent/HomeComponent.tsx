import BarcodeReader from "@/components/elements/barcord_reader/BarcodeReader";
import { AppBar, Drawer, Grid, IconButton, Tab, Tabs } from "@mui/material";
import React, { useState } from 'react'
import { Menu, MenuOpen } from '@mui/icons-material';
import { allyProps } from "@/components/elements/Tab/AllyProps";
import { TabPanel } from "@/components/elements/Tab/TabPanel";

export default function HomeComponent() {
    const [value, setValue] = useState(0);
    const [drawerOpened, setDrawerOpened] = useState(false);
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };
    function onHamburgerClicked(): void {
        setDrawerOpened(!drawerOpened);
    }
    return (
        <>
            <AppBar position="static">
                <Grid container spacing={0} sx={{ alignItems: "center", justifyContent: "left" }}>
                    <Grid size={1}>
                        <IconButton aria-label="open menu" onClick={onHamburgerClicked}>
                            <Menu />
                        </IconButton>
                    </Grid>
                    <Grid size={11}>
                        <Tabs variant="scrollable" scrollButtons allowScrollButtonsMobile value={value} onChange={handleChange} aria-label="feature tabs">
                            <Tab label="Barcode reader" {...allyProps(0)} />
                        </Tabs>
                    </Grid>
                </Grid>
            </AppBar>
            <TabPanel value={value} index={0}>
                <BarcodeReader />
            </TabPanel>
            <div style={{ height: 20 }}></div>

            <Drawer
                anchor={'left'}
                open={drawerOpened}
                onClose={() => setDrawerOpened(false)}>
                <AppBar position="static">
                    <IconButton aria-label="close menu" onClick={onHamburgerClicked}>
                        <MenuOpen />
                    </IconButton>
                </AppBar>
            </Drawer>
        </>
    )
}
