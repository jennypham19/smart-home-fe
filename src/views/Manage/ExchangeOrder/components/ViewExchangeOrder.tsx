import DialogComponent from "@/components/DialogComponent";
import { C } from "@/constants/colors";
import { ExchangeOrderStatus } from "@/constants/status";
import { IExchangeOrder } from "@/types/order";
import DateTime from "@/utils/DateTime";
import { getExchangeOrderStatusColor, getExchangeOrderStatusLabel } from "@/utils/labelEntoVni";
import { CheckCircle, LocalShipping, Person, ReportGmailerrorredOutlined, SettingsBackupRestore, ShoppingBasket } from "@mui/icons-material";
import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";

interface ViewExchangeOrderProps {
    open: boolean;
    exchangeOrder: IExchangeOrder;
    onClose: () => void;
}

const ViewExchangeOrder: React.FC<ViewExchangeOrderProps> = ({ open, exchangeOrder, onClose }) => {
    return(
        <DialogComponent
            dialogTitle={`Chi tiết đơn hàng giao nhận`}
            dialogKey={open}
            handleClose={onClose}
            isActiveFooter={false}
            dialogContentHeight={'auto'}
            maxWidth="sm"
            sx={{ bgcolor: C.card }}
            PaperProps={{
                sx: {
                    width: "100%",
                },
            }}
        >
            <Grid container spacing={2}>
                <Grid size={12} display="flex" justifyContent="space-between" alignItems="center">
                    <Stack direction="column">
                        <Typography sx={{ fontWeight: 600, fontSize: 16, color: C.text }}>
                            {exchangeOrder.deliveryOrderCode}
                        </Typography>
                        <Typography sx={{ fontSize: 14, color: C.textMuted }}>
                            Đơn sản xuất {exchangeOrder.order.code} • {exchangeOrder.order.name}
                        </Typography>
                    </Stack>
                    <Chip
                        label={getExchangeOrderStatusLabel(exchangeOrder.deliveryStatus)}
                        color={getExchangeOrderStatusColor(exchangeOrder.deliveryStatus).color}
                    />
                </Grid>
                <Grid size={12}>
                    <Paper sx={{ p: 2, bgcolor: C.bg }}>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Typography sx={{ fontSize: 14, color: C.textMuted }}>Đơn vị vận chuyển</Typography>
                                <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.shippingCarrier || 'Không có'}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Typography sx={{ fontSize: 14, color: C.textMuted }}>Ngày giao dự kiến</Typography>
                                <Typography sx={{ fontSize: 14, color: C.text }}>{DateTime.FormatDate(exchangeOrder.deliveryDate)}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Typography sx={{ fontSize: 14, color: C.textMuted }}>Tiền cước</Typography>
                                <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.shippingFee}.000 VNĐ</Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>
                <Grid size={12}>
                {exchangeOrder.isRejected && (
                  <Paper sx={{ display: 'flex', flexDirection: 'row', border: `1px solid ${C.red}`, bgcolor: C.bgMuted, gap: 1, p: 1.5 }}>
                    <ReportGmailerrorredOutlined color="error" fontSize="small"/>
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }} noWrap>Lý do từ chối: </Typography>
                    <Typography sx={{ color: C.text, fontSize: 14 }} noWrap>{exchangeOrder.reasonRejected}</Typography>
                  </Paper>
                )}
                </Grid>

                {/* ------------------- Thông tin người giao + Thông tin người nhận ---------------- */}
                {/* ------------------- Thông tin người giao ---------------- */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12 }}>
                            <Stack direction='row' alignItems='center' spacing={1}>
                                <LocalShipping sx={{ color: C.text }}/>
                                <Typography  sx={{ color: C.text }}>Thông tin người giao </Typography>
                            </Stack> 
                        </Grid> 
                        <Grid size={12}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Tên tài xế</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.deliveryPerson.fullName}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Số điện thoại</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.deliveryPerson.phone}</Typography>
                        </Grid> 
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Biển số xe</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.deliveryPerson.licensePlate}</Typography>
                        </Grid> 
                        <Grid size={12}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Địa chỉ lấy hàng</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.address}</Typography>
                        </Grid> 
                    </Grid>
                </Grid>
                {/* ------------------- Thông tin người nhận ---------------- */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12 }}>
                            <Stack direction='row' alignItems='center' spacing={1}>
                                <Person sx={{ color: C.text }}/>
                                <Typography  sx={{ color: C.text }}>Thông tin người nhận </Typography>
                            </Stack> 
                        </Grid> 
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Tên người nhận</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.recipient.fullName}</Typography>
                        </Grid> 
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Số điện thoại</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.recipient.phone}</Typography>
                        </Grid> 
                        <Grid size={12}>
                            <Typography sx={{ fontSize: 14, color: C.textMuted }}>Địa chỉ nhận hàng</Typography>
                            <Typography sx={{ fontSize: 14, color: C.text }}>{exchangeOrder.recipient.address}</Typography>
                        </Grid> 
                    </Grid>
                </Grid>
                {/* ------------------- Sản phẩm giao hàng ---------------- */}
                <Grid size={{ xs: 12 }}>
                    <Stack direction='row' alignItems='center' spacing={1}>
                        <ShoppingBasket sx={{ color: C.text }}/>
                        <Typography  sx={{ color: C.text }}>Sản phẩm trong đơn</Typography>
                    </Stack>                    
                </Grid>
                <Grid size={{ xs: 12 }}>
                    {/* Items */}
                    <Stack direction='column' spacing={1.25}>
                    {exchangeOrder.order.products.map((item, i) => (
                        <Stack key={i} direction="row" alignItems="center" spacing={1.25}>
                            <Typography sx={{ color: C.text, fontSize: 14, flex: 1, minWidth: 0 }} noWrap>
                                {i + 1}. {item.name}
                            </Typography>
                            <Box
                                sx={{
                                minWidth: 28,
                                textAlign: 'center',
                                border: `1px solid ${C.border}`,
                                borderRadius: 1,
                                px: 0.75,
                                py: 0.25,
                                fontSize: 13,
                                // Số lượng 0 tô đỏ cảnh báo
                                color: item.quantity === 0 ? C.red : C.text,
                                }}
                            >
                                {item.quantity}
                            </Box>
                        </Stack>
                    ))}
                    </Stack>
                </Grid>
                {/* ------------------- Button -------------------- */}
                <Grid size={{ xs: 12 }} display="flex" justifyContent="flex-end">
                    <Button
                        variant="outlined"
                        sx={{ border: `1px solid ${C.border}`, color: C.textMuted }}
                        startIcon={<SettingsBackupRestore/>}
                        onClick={onClose}
                    >
                        Đóng
                    </Button>
                </Grid>
            </Grid>
        </DialogComponent>
    )
}

export default ViewExchangeOrder;