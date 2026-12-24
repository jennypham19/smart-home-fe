import { C } from "@/constants/colors";
import { useFetchData } from "@/hooks/useFetchData";
import { approvedExchangeOrderByManager, getExchangeOrdersWithStatus, getListExchangeOrderWithPendingApproval, rejectedByManager } from "@/services/order-service";
import { ApprovedPayload, IExchangeOrder, RejectedPayload } from "@/types/order";
import { Backdrop, Box, Button, Chip, Stack, Typography } from "@mui/material";
import SectionHeader from "../../components/SectionHeader";
import Grid from "@mui/material/Grid2"
import CardExchangeOrder from "./components/CardExchangeOrder";
import IconButton from "@/components/IconButton/IconButton";
import { CheckCircleOutline, HighlightOff, LocalShipping, Visibility } from "@mui/icons-material";
import useAuth from "@/hooks/useAuth";
import useNotification from "@/hooks/useNotification";
import { useMemo, useState } from "react";
import ViewExchangeOrder from "../../ExchangeOrder/components/ViewExchangeOrder";
import useWebSocket from "@/hooks/useWebSocket";
import StatusExchangeOrder from "../../ExchangeOrder/components/StatusExchangeOrder";
import dayjs, { Dayjs } from "dayjs";
import ListAllExchangeOrder from "./ListAllExchangeOrder";
import Page from "@/components/Page";
import DialogRejectedOrder from "../components/DialogRejectedOrder";
import { getExchangeOrderStatusColor, getExchangeOrderStatusLabel } from "@/utils/labelEntoVni";
import { ExchangeOrderStatus } from "@/constants/status";

const ExchangeApproval = () => {
    const { profile } = useAuth();
    const notify = useNotification()
    const [openExchangeOrder, setOpenExchangeOrder] = useState<{open: boolean, type: string}>({open: false, type: ''});
    const [exchangeOrder, setExchangeOrder] = useState<IExchangeOrder | null>(null);
    const [openAllExchangeOrder, setOpenAllExchangeOrder] = useState<{ open: boolean, type: string }>({ open: false, type: '' })
    const [rejectOrder, setRejectOrder] = useState<{ open: boolean, order: IExchangeOrder | null }>({ open: false, order: null });

    const {
        listData: listExchangeOrdersWithPendingApproval,
        total: totalExchangeOrdersWithPendingApproval,
        loading,
        setLoading,
        fetchData: fetchExchangeOrdersWithPendingApproval,
        rowsPerPage,
        page
    } = useFetchData<IExchangeOrder>((params) => getListExchangeOrderWithPendingApproval(params), 3)

    const {
        listData: listExchangeOrdersWithStatus,
        fetchData: fetchExchangeOrdersWithStatus,
        total: totalExchangeOrdersWithStatus,
        page: pageWithStatus,
        rowsPerPage: rowsPerPageWithStatus
    } = useFetchData<IExchangeOrder>((params) => getExchangeOrdersWithStatus(params), 3);

    // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
    useWebSocket({
        path: "/ws",
        withToken: false,
        onMessage: (msg) => {
        // BE gửi event 'production_orders:updated' kèm snapshot { data, statusCounts } ở msg.data
        if (msg?.event === "exchange_orders_manager:updated" && msg.data) {
           fetchExchangeOrdersWithStatus(pageWithStatus, rowsPerPageWithStatus)
        }
        // event 'connected' và các event khác: bỏ qua
        },
    });

    
    const handleButton = (type: string, exchangeOrder: IExchangeOrder) => {
        if(!exchangeOrder) return;
        switch (type) {
            case 'gui-duyet':
                handleApprovedByManager(exchangeOrder.id)
                break;
            case 'tu-choi':
                setRejectOrder({ open: true, order: exchangeOrder })
                break;
        }
    }

    const handleApprovedByManager = async(orderId: string) => {
        setLoading(true);
        try {
            const status = 'manager_approved'
            const approvedStatus = 'approved';
            const userId = profile && profile.id
            if(!userId) return;
            const payload: ApprovedPayload = {
                status: status,
                approvedStatus: approvedStatus,
                approvedBy: userId,
                approvedDate: dayjs()
            }
            const res = await approvedExchangeOrderByManager(orderId, payload)
            notify({
                message: res.message,
                severity: 'success'
            })
            fetchExchangeOrdersWithPendingApproval(page, rowsPerPage)
        } catch (error: any) {
            notify({
                message: error.message,
                severity: 'error'
            }) 
        } finally {
            setLoading(false)
        }
    }

    const handleReject = async(reason: string) => {
        setLoading(true)
        try {
        const status = 'manager_rejected'
        const approvedStatus = 'rejected';
        const userId = profile && profile.id
        if(!userId) return;
        const payload: RejectedPayload = {
            type: 'exchange-order',
            status,
            approvedStatus: approvedStatus,
            approvedBy: userId,
            reasonRejected: reason,
            rejectedDate: dayjs()
        }
        const res = rejectOrder.order && await rejectedByManager(rejectOrder.order.id, payload)
        notify({
            message: res.message,
            severity: 'success'
        })
        setRejectOrder({ open: false, order: null })
        } catch (error: any) {
        notify({
            message: error.message,
            severity: 'error'
        })
        } finally {
        setLoading(false)
        }
        
    }

    const handleOpenExchangeOrder = (type: string, exchangeOrder: IExchangeOrder) => {
        setExchangeOrder(exchangeOrder);
        setOpenExchangeOrder({open: true, type});
    }

    const handleCloseExchangeOrder = () => {
        setExchangeOrder(null);
        setOpenExchangeOrder({open: false, type: ''});
    }

    // Lấy order "sống" từ list theo id để dialog cập nhật realtime theo websocket
    // Khi list bị thay đổi bởi ws, order này đổi theo -> deliveryStatus trong dialog tự cập nhật.
    // Nếu order không còn trong list (bị lọc ra) thì fallback về snapshot đang giữ
    const liveExchangeOrder = useMemo(() => {
        if(!exchangeOrder) return null;
        return(
            listExchangeOrdersWithPendingApproval.find((o) => o.id === exchangeOrder.id) || exchangeOrder
        )
    }, [listExchangeOrdersWithStatus, exchangeOrder])

    // Xử lý khi ấn Xem tất cả
    const handleOpenAllExchangeOrder = (type: string) => {
        setOpenAllExchangeOrder({ open: true, type: type })
    }

    const handleCloseAllExchangeOrder = (type: string) => {
        setOpenAllExchangeOrder({ open: false, type: type })
    }
    return(
        <Page title="Duyệt giao nhận">
        <Box
            sx={{
                bgcolor: C.bg,
                minHeight: '100%',
                p: { xs: 2, sm: 3, md: 4 },
            }}
        >
            {!openAllExchangeOrder.open && (
                <>
                    {loading && <Backdrop open={loading} />}
                    <Stack
                        direction='column'
                        alignItems='stretch'
                        mb={3}               
                    >
                        <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700, mb: 2 }}>Duyệt đơn giao nhận</Typography>
                        <Stack direction='row'>
                            <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{totalExchangeOrdersWithPendingApproval} đơn chờ duyệt •</Typography>
                            <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{totalExchangeOrdersWithStatus} đơn đã xử lý</Typography>
                        </Stack>
                    </Stack>
                    {/* Đơn hàng chờ duyệt */}
                    <SectionHeader title="Đơn hàng chờ duyệt" onClick={() => handleOpenAllExchangeOrder('pending-approval')}/>
                    <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
                        {listExchangeOrdersWithPendingApproval.slice(0,3).map((order) => (
                            <Grid key={order.deliveryOrderCode} size={{ xs: 12, sm: 6, md: 4 }}>
                                <CardExchangeOrder 
                                    exchangeOrder={order}
                                >
                                    <Stack direction='row' spacing={1} sx={{ width: '100%' }}>
                                        <IconButton
                                            tooltip='Xem chi tiết'
                                            handleFunt={() => handleOpenExchangeOrder('view', order)}
                                            icon={<Visibility sx={{ color: C.text }}/>}
                                            border={`1px solid ${C.border}`}
                                            width={40}
                                            height={40}
                                        />
                                        <Button
                                            onClick={() => handleButton('gui-duyet', order)}
                                            fullWidth
                                            variant="contained"
                                            sx={{
                                                textTransform: 'none',
                                                fontWeight: 600,
                                                borderRadius: 2,
                                                py: 1,
                                                bgcolor: C.cyan,
                                                color: '#fff',
                                                '&:hover': { bgcolor: '#1FA3E0' },
                                                '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.12)', color: C.textMuted },
                                            }}
                                            startIcon={<CheckCircleOutline sx={{ fontSize: 18 }} />}
                                        >
                                            Duyệt
                                        </Button>
                                        <Button
                                            onClick={() => handleButton('tu-choi', order)}
                                            fullWidth
                                            variant="outlined"
                                            sx={{
                                                textTransform: 'none',
                                                fontWeight: 600,
                                                borderRadius: 2,
                                                py: 1,
                                                color: C.text,
                                                borderColor: C.border,
                                                '&:hover': { borderColor: C.textMuted, bgcolor: 'rgba(255,255,255,0.04)' },
                                            }}
                                            startIcon={<HighlightOff color="error" sx={{ fontSize: 18 }} />}
                                        >
                                            Từ chối
                                        </Button>
                                    </Stack>
                                </CardExchangeOrder>
                            </Grid>
                        ))}
                    </Grid>
                    {/* Đơn hàng đã duyệt */}
                    <SectionHeader title="Đơn hàng đã duyệt" onClick={() => handleOpenAllExchangeOrder('approved')}/>
                    <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
                        {listExchangeOrdersWithStatus.slice(0,3).map((order) => (
                            <Grid key={order.deliveryOrderCode} size={{ xs: 12, sm: 6, md: 4 }}>
                                <CardExchangeOrder 
                                    exchangeOrder={order}
                                >
                                    <Stack direction='row' spacing={1} sx={{ width: '100%' }}>
                                        <IconButton
                                            tooltip='Xem chi tiết'
                                            handleFunt={() => handleOpenExchangeOrder('view', order)}
                                            icon={<Visibility sx={{ color: C.text }}/>}
                                            border={`1px solid ${C.border}`}
                                            width={40}
                                            height={40}
                                        />
                                        {order.deliveryStatus !== ExchangeOrderStatus.MANAGER_REJECTED && (
                                            <IconButton
                                                tooltip='Xem trạng thái giao hàng'
                                                handleFunt={() => handleOpenExchangeOrder('status', order)}
                                                icon={<LocalShipping sx={{ color: C.text }}/>}
                                                border={`1px solid ${C.border}`}
                                                width={40}
                                                height={40}
                                            />
                                        )}
                                    </Stack>
                                </CardExchangeOrder>
                            </Grid>
                        ))}
                    </Grid>                
                </>
            )}

            {/* Giao diện khi ấn xem tất cả */}
            {openAllExchangeOrder.open && openAllExchangeOrder.type === "approved" && (
                <ListAllExchangeOrder
                    onBack={() => handleCloseAllExchangeOrder('approved')}
                />
            )}
            {openExchangeOrder.open && openExchangeOrder.type === 'view' && liveExchangeOrder && (
                <ViewExchangeOrder
                    open={openExchangeOrder.open}
                    exchangeOrder={liveExchangeOrder}
                    onClose={handleCloseExchangeOrder}
                />
            )}
            {openExchangeOrder.open && openExchangeOrder.type === 'status' && liveExchangeOrder && (
                <StatusExchangeOrder
                    open={openExchangeOrder.open}
                    exchangeOrder={liveExchangeOrder}
                    onClose={handleCloseExchangeOrder}
                />
            )}
            {rejectOrder.open && rejectOrder.order && (
                <DialogRejectedOrder
                    open={rejectOrder.open}
                    onClose={() => { setRejectOrder({ open: false, order: null })}}
                    onReject={handleReject}
                >
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                        Nhân viên sale sẽ nhận được thông báo kèm lý do và có thể chỉnh sửa lại đơn giao nhận. Đơn chuyển sang mục Đơn hàng đã duyệt với trạng thái Bị từ chối.
                    </Typography>
                    <Box bgcolor={C.bgMuted} border={`1px solid ${C.border}`} p={2} borderRadius={2}>
                        <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Mã đơn giao nhận</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.deliveryOrderCode}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Người nhận</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.recipient.fullName}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Từ đơn sản xuất</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.order.code}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Trạng thái</Typography>
                            <Chip
                                label={getExchangeOrderStatusLabel(rejectOrder.order.deliveryStatus)}
                                color={getExchangeOrderStatusColor(rejectOrder.order.deliveryStatus).color}
                            />
                        </Grid>
                        <Grid size={12}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Đơn vị vận chuyển</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.shippingCarrier}</Typography>
                        </Grid>
                        </Grid>
                    </Box>
                </DialogRejectedOrder>
            )}
        </Box>
        </Page>
    )
}

export default ExchangeApproval;