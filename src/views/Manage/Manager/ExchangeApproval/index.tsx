import { C } from "@/constants/colors";
import { useFetchData } from "@/hooks/useFetchData";
import { approvedExchangeOrderByManager, getExchangeOrdersWithStatus, getListExchangeOrderWithPendingApproval } from "@/services/order-service";
import { IExchangeOrder } from "@/types/order";
import { Backdrop, Box, Button, Stack, Typography } from "@mui/material";
import SectionHeader from "../../components/SectionHeader";
import Grid from "@mui/material/Grid2"
import CardExchangeOrder from "./components/CardExchangeOrder";
import IconButton from "@/components/IconButton/IconButton";
import { LocalShipping, Visibility } from "@mui/icons-material";
import useAuth from "@/hooks/useAuth";
import useNotification from "@/hooks/useNotification";
import { useMemo, useState } from "react";
import ViewExchangeOrder from "../../ExchangeOrder/components/ViewExchangeOrder";
import useWebSocket from "@/hooks/useWebSocket";
import StatusExchangeOrder from "../../ExchangeOrder/components/StatusExchangeOrder";
import dayjs, { Dayjs } from "dayjs";

const ExchangeApproval = () => {
    const { profile } = useAuth();
    const notify = useNotification()
    const [openExchangeOrder, setOpenExchangeOrder] = useState<{open: boolean, type: string}>({open: false, type: ''});
    const [exchangeOrder, setExchangeOrder] = useState<IExchangeOrder | null>(null);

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
        setListData: setListExchangeOrdersWithStatus,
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

    
    const handleButton = (type: string, exchangeOrderId: string) => {
        if(!exchangeOrderId) return;
        switch (type) {
            case 'gui-duyet':
                handleApprovedByManager(exchangeOrderId)
                break;
        
            default:
                break;
        }
    }

    const handleApprovedByManager = async(orderId: string) => {
        setLoading(true);
        try {
            const status = 'manager_approved'
            const userId = profile && profile.id
            if(!userId) return;
            const payload: { status: string, approvedBy: string, approvedDate: Dayjs } = {
                status: status,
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
    return(
        <Box
            sx={{
                bgcolor: C.bg,
                minHeight: '100%',
                p: { xs: 2, sm: 3, md: 4 },
            }}
        >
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
            <SectionHeader title="Đơn hàng chờ duyệt" onClick={() => {}}/>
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
                                    onClick={() => handleButton('gui-duyet', order.id)}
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
                                >
                                    Duyệt
                                </Button>
                                <Button
                                    onClick={() => handleButton('tư-choi', order.id)}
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
                                >
                                    Từ chối
                                </Button>
                            </Stack>
                        </CardExchangeOrder>
                    </Grid>
                ))}
            </Grid>
            {/* Đơn hàng đã duyệt */}
            <SectionHeader title="Đơn hàng đã duyệt" onClick={() => {}}/>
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
                                <IconButton
                                    tooltip='Xem trạng thái giao hàng'
                                    handleFunt={() => handleOpenExchangeOrder('status', order)}
                                    icon={<LocalShipping sx={{ color: C.text }}/>}
                                    border={`1px solid ${C.border}`}
                                    width={40}
                                    height={40}
                                />
                            </Stack>
                        </CardExchangeOrder>
                    </Grid>
                ))}
            </Grid>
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
        </Box>
    )
}

export default ExchangeApproval;