import Page from "@/components/Page"
import { C } from "@/constants/colors"
import { Box, Stack, Typography } from "@mui/material"
import SectionHeader from "../../components/SectionHeader"

const CancelledOrderApproval = () => {
     return(
        <Page title="Duyệt đơn hủy">
            <Box
                sx={{
                    bgcolor: C.bg,
                    minHeight: '100%',
                    p: { xs: 2, sm: 3, md: 4 },
                }}
            >
                <Stack
                    direction='column'
                    alignItems='stretch'
                    mb={3}
                >
                    <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700, mb: 2 }}>Duyệt yêu cầu hủy đơn</Typography>
                    <Stack direction='row'>
                    <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{0} đơn chờ duyệt •</Typography>
                    <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{0} đơn đã xử lý</Typography>
                    </Stack>
                </Stack>
            </Box>    
            {/* Yêu cầu chờ duyệt */}
            <SectionHeader title="Yêu cầu chờ duyệt" onClick={() => {}}/>       

            {/* Đơn hàng đã duyệt */}
            <SectionHeader title="Đơn hàng đã duyệt" onClick={() => {}}/> 
        </Page>
     )
}

export default CancelledOrderApproval