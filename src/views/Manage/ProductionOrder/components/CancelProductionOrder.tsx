import DialogComponent from "@/components/DialogComponent";
import { C } from "@/constants/colors";
import { OrderStatus } from "@/constants/status";
import { IOrder } from "@/types/order";
import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import React, { useState } from "react";
import Grid from "@mui/material/Grid2"
import { getOrderStatusColor, getOrderStatusLabel } from "@/utils/labelEntoVni";
import DateTime from "@/utils/DateTime";
import InputText from "@/components/InputText";
import { CancelOutlined, NearMeOutlined, SettingsBackupRestore } from "@mui/icons-material";

const MIN_REASON = 10;
const MAX_REASON = 500;

interface CancelProductionOrderProps{
    type: string,
    open: boolean,
    onClose: () => void;
    order: IOrder;
    onCancel: (reason: string) => void;
}

const CancelProductionOrder: React.FC<CancelProductionOrderProps> = (props) => {
    const { type, open, onClose, order, onCancel } = props;

    const [reason, setReason] = useState('');
    const isTooShort = reason.trim().length < MIN_REASON;
    const handleClose = () => {
        onClose()
    }

    const handleCancel = async() => {
        if(isTooShort) return;
        onCancel(reason)
    }

    const handleInputChange = (_name: string, value: any) => {
        // Giới hạn tối đa MAX_REASON ký tự
        setReason(String(value).slice(0, MAX_REASON));
    }

    return(
        <DialogComponent
            dialogKey={open}
            handleClose={handleClose}
            isActiveFooter={false}
            isActiveHeader={false}
            dialogContentHeight={'auto'}
            maxWidth="sm"
            sx={{ bgcolor: C.card }}
            PaperProps={{
                sx: {
                    width: "100%"
                }
            }}
        >
                {type === OrderStatus.PENDING_MANAGER_APPROVAL ? (
                    <Typography sx={{ fontSize: 17, color: C.text }}>Hủy đơn hàng</Typography>
                ) : (
                    <Typography sx={{ fontSize: 17, color: C.text }}>Yêu cầu hủy đơn hàng</Typography>
                )}
                <Box my={2} bgcolor={C.bg} border={`1px solid ${C.border}`} p={2} borderRadius={2}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Mã đơn</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{order.code}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Tên đơn hàng</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{order.name}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Số sản phẩm</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{order.productQuantity}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Người tạo</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{order.createdBy.fullName}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>{type === OrderStatus.PENDING_MANAGER_APPROVAL ? "Ngày tạo" : "Ngày duyệt"}</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>
                                {type === OrderStatus.PENDING_MANAGER_APPROVAL ? DateTime.FormatDate(order.createdDate) : DateTime.FormatDate(order.approvedDate)}
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Loại</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>Đơn sản xuất</Typography>
                        </Grid>
                    </Grid>
                </Box>
                <Stack mb={1.5} direction='row'>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Trạng thái</Typography>
                    <Chip
                        label={getOrderStatusLabel(order.status)}
                        color={getOrderStatusColor(order.status).color}
                    />                   
                </Stack>
                <Stack direction='column'>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Lý do hủy <span style={{ color: C.red }}>*</span></Typography>
                    <InputText
                        label=""
                        name='reason'
                        type="text"
                        value={reason}
                        onChange={handleInputChange}
                        multiline
                        rows={4}
                        placeholder="Nhập lý do hủy đơn..."
                    />
                </Stack>
                {/* Dòng ghi chú + bộ đếm ký tự */}
                <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ mt: 0.75 }}>
                    <Typography sx={{ color: isTooShort ? C.red : C.textMuted, fontSize: 13 }}>
                        Bắt buộc nhập, tối thiểu {MIN_REASON} ký tự
                    </Typography>
                    <Typography sx={{ color: C.textMuted, fontSize: 13 }}>
                        {reason.length}/{MAX_REASON}
                    </Typography>
                </Stack>
                <Stack direction='row' justifyContent='flex-end' spacing={1.5}>
                    {type === OrderStatus.PENDING_MANAGER_APPROVAL ? (
                        <Button
                            disabled={isTooShort}
                            sx={{
                                bgcolor: C.red,
                                '&.Mui-disabled': { bgcolor: C.disabled, color: C.textMuted },
                            }}
                            startIcon={<CancelOutlined/>}
                            onClick={handleCancel}
                        >
                            Từ chối đơn
                        </Button>
                    ) : (
                        <Button
                            disabled={isTooShort}
                            sx={{
                                bgcolor: C.cyan,
                                '&.Mui-disabled': { bgcolor: C.disabled, color: C.textMuted },
                            }}
                            startIcon={<NearMeOutlined/>}
                            onClick={handleCancel}
                        >
                            Gửi yêu cầu hủy
                        </Button>                       
                    )}
                    <Button
                        variant="outlined"
                        sx={{ border: `1px solid ${C.border}`, color: C.textMuted }}
                        startIcon={<SettingsBackupRestore/>}
                        onClick={handleClose}
                    >
                        Hủy
                    </Button>
                </Stack>
        </DialogComponent>
    )
}   

export default CancelProductionOrder