import { C } from "@/constants/colors";
import { ICancellationTicket } from "@/types/order";
import { Avatar, Box, Button, Chip, Divider, Paper, Stack, Typography } from "@mui/material";
import { ReactNode } from "react";
import avatar1 from '@/assets/images/users/avatar-1.png';
import { DoNotDisturb } from "@mui/icons-material";
import { getOrderStatusLabel } from "@/utils/labelEntoVni";
import DateTime from "@/utils/DateTime";

interface CardCancellationTicketApprovedProps{
    cancellationTicket: ICancellationTicket;
}

const ItemStack = ({ label, title } : { label: string, title: string | null }) => (
    <Stack direction='row' alignItems='center' spacing={1.25}>
        <Typography sx={{ color: C.textMuted, fontSize: 14, flex: 1, minWidth: 0 }} noWrap>
            {label}
        </Typography>
        <Typography textAlign='end' sx={{ color: C.text, fontSize: 14, flex: 1, minWidth: 0 }} noWrap>
            {title}
        </Typography>
    </Stack>   
)

const CardCancellationTicketApproved = (props: CardCancellationTicketApprovedProps) => {
    const { cancellationTicket } = props;
    return(
        <Box
            sx={{
            bgcolor: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 3,
            p: { xs: 2, md: 2.5 },
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            }}
        >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                <Box 
                    sx={{ 
                        width: 45, height: 45, border: `1px solid ${C.border}`, borderRadius: 2,
                        display: 'flex', justifyContent: 'center', alignItems: 'center' 
                    }}
                >
                    <DoNotDisturb sx={{ color: C.red }}/>
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ color: C.text, fontWeight: 700, fontSize: 16 }}>
                        {cancellationTicket.order.code}
                    </Typography>
                    <Typography noWrap sx={{ color: C.text, fontSize: 15 }}>
                        {cancellationTicket.order.name}
                    </Typography>
                </Box> 
                <Chip
                    label={'Đã duyệt hủy'}
                    color={'error'}
                />              
            </Stack>
            <Typography my={1} sx={{ color: C.textMuted, fontSize: 14, flex: 1, minWidth: 0 }} noWrap>
                Duyệt hủy bởi {cancellationTicket.approvedBy.fullName} - {DateTime.FormatDate(cancellationTicket.approvedDate)}
            </Typography>
            <Divider sx={{ border: `1px solid ${C.border}`}}/>
            <Stack my={2} direction='column' spacing={1.25}>
                <ItemStack label="Số sản phẩm" title={`${cancellationTicket.order.productQuantity} sản phẩm`}/>
            </Stack>
            <Divider sx={{ border: `1px solid ${C.border}`}}/>
        </Box>
    )
}

export default CardCancellationTicketApproved;