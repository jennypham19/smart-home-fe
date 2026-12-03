import { C } from "@/constants/colors";
import { ArrowForward } from "@mui/icons-material";
import { Box, Card, Stack, Typography } from "@mui/material";
import { ReactNode } from "react";

interface CardDataDashboardPros{
    children: ReactNode,
    onClick: () => void;
    title: any
    sx?: any
}

// Link xem tất cả
export const SeeAll = ({ onClick }: { onClick?: () => void }) => (
    <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        onClick={onClick}
        sx={{ cursor: 'pointer', color: C.text, '&:hover': { opacity: 0.85 } }}
    >
        <Typography sx={{ fontSize: 14, color: 'inherit' }}>Xem tất cả</Typography>
        <ArrowForward sx={{ fontSize: 16 }} />
    </Stack>
);

const CardDataDashboard = (props: CardDataDashboardPros) => {
    const { children, onClick, title, sx } = props;
    return(
        <Box
            sx={{
                bgcolor: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 3,
                p: { xs: 2, md: 2.5 },
                height: '100%',
                ...sx,
            }}
        >
            <Stack justifyContent='space-between' alignItems='center' sx={{ mb: 2 }}>
                <Typography sx={{ color: C.text, fontSize: 17, fontWeight: 700 }}>{title}</Typography>
                <SeeAll onClick={onClick} />
            </Stack>
            <Stack direction='column' spacing={2}>
                {children}
            </Stack>
        </Box>
    )
}

export default CardDataDashboard;