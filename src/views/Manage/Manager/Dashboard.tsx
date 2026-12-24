import { C, soft } from "@/constants/colors";
import useNotification from "@/hooks/useNotification";
import { approvedByManager, approvedExchangeOrderByManager, getOrdersWithStatusForDashboard, getOrdersWithStatusPendingManagerApproval, getTotalOrdersAndExchangeOrdersForDashboard, rejectedByManager } from "@/services/order-service";
import { ApprovedPayload, IExchangeOrder, IOrder, RejectedPayload } from "@/types/order";
import { ArrowForward, BarChart, Cancel, CheckCircle, CheckCircleOutline, HighlightOff, Inventory2Outlined, LocalShippingOutlined, NearMeOutlined, PendingActions, WidgetsOutlined } from "@mui/icons-material";
import { Avatar, Badge, Box, Button, Chip, Divider, LinearProgress, Stack, Typography } from "@mui/material"
import { ReactNode, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import avatar1 from '@/assets/images/users/avatar-1.png';
import Backdrop from "@/components/Backdrop";
import Grid from "@mui/material/Grid2"
import { ROUTE_PATH } from "@/constants/routes";
import useAuth from "@/hooks/useAuth";
import DateTime from "@/utils/DateTime";
import dayjs, { Dayjs } from "dayjs";
import CardDataDashboard, { SeeAll } from "../ApplicationEmployee/components/CardDataDashboard";
import IconButton from "@/components/IconButton/IconButton";
import { ITotalOrderForDashboard } from "@/types/dashboard";
import useWebSocket from "@/hooks/useWebSocket";
import DialogRejectedOrder from "./components/DialogRejectedOrder";
import { getExchangeOrderStatusColor, getExchangeOrderStatusLabel, getOrderStatusColor, getOrderStatusLabel } from "@/utils/labelEntoVni";

/* ------------------------------------------------------------------ */
/* Sub-components                                                      */
/* ------------------------------------------------------------------ */
const SectionHeader = ({ title, onNavigate }: { title: string, onNavigate: () => void }) => {
    return (
        <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 2 }}
        >
            <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700 }}>
            {title}
            </Typography>
            <Stack direction='row' sx={{ cursor: 'pointer' }} onClick={onNavigate}>
                <Typography sx={{ color: '#fff '}}>Xem tất cả</Typography>
                <ArrowForward sx={{ color: '#fff'}}/>
            </Stack>
        </Stack>
    )
};

const CardShell = ({ children }: { children: ReactNode }) => (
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
    {children}
  </Box>
);

const CardHeader = ({
  code,
  title,
  right,
}: {
  code: string;
  title: string;
  right?: ReactNode;
}) => (
  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
    <Avatar src={avatar1} sx={{ width: 48, height: 48 }} />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography noWrap sx={{ color: C.text, fontWeight: 700, fontSize: 16 }}>
        {code}
      </Typography>
      <Typography noWrap sx={{ color: C.text, fontSize: 15 }}>
        {title}
      </Typography>
    </Box>
    {right}
  </Stack>
);

const ActionButtons = ({
  primaryLabel,
  secondaryLabel,
  primaryIcon,
  secondaryIcon,
  primaryDisabled = false,
  typePrimary,
  typeSecondary,
  onHandle,
  orderId
}: {
  primaryLabel: string;
  secondaryLabel: string;
  primaryIcon: ReactNode;
  secondaryIcon: ReactNode;
  primaryDisabled?: boolean;
  typePrimary: string;
  typeSecondary: string;
  orderId: string;
  onHandle: (type: string, orderId: string) => void;
}) => (
  <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: 2 }}>
    <Button
      key={typePrimary}
      onClick={() => onHandle(typePrimary, orderId)}
      fullWidth
      variant="contained"
      startIcon={primaryIcon}
      disabled={primaryDisabled}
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
      {primaryLabel}
    </Button>
    <Button
      key={typeSecondary}
      onClick={() => onHandle(typeSecondary, orderId)}
      fullWidth
      variant="outlined"
      startIcon={secondaryIcon}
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
      {secondaryLabel}
    </Button>
  </Stack>
);

// Thẻ đơn hàng sản xuất
const ProductionCard = ({ order, onHandle }: { order: IOrder, onHandle: (type: string, orderId: string) => void; }) => (
  <CardShell>
    <CardHeader
      code={order.code}
      title={order.name}
      right={
        <Typography sx={{ color: C.green, fontWeight: 700, fontSize: 18 }}>
          {order.process}%
        </Typography>
      }
    />

    <LinearProgress
      variant="determinate"
      value={order.process}
      sx={{
        height: 8,
        borderRadius: 999,
        bgcolor: C.track,
        mb: 2,
        '& .MuiLinearProgress-bar': { bgcolor: C.green, borderRadius: 999 },
      }}
    />

    <Stack direction='column' spacing={1.25}>
      {order.products.map((item, i) => (
        <Stack key={i} direction="row" alignItems="center" spacing={1.25}>
          <CheckCircle sx={{ color: C.green, fontSize: 20 }} />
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
              color: C.text,
              fontSize: 13,
            }}
          >
            {item.quantity}
          </Box>
        </Stack>
      ))}
    </Stack>

    <ActionButtons
      orderId={order.id}
      typePrimary='gui-duyet'
      typeSecondary='bao-loi'
      primaryLabel="Duyệt"
      secondaryLabel="Báo lỗi"
      primaryIcon={<CheckCircleOutline sx={{ fontSize: 18 }} />}
      secondaryIcon={<HighlightOff sx={{ fontSize: 18 }} />}
      onHandle={onHandle}
    />
  </CardShell>
);


const DashboardManager= () => {
    const navigate = useNavigate()
    const notify = useNotification();
    const { profile } = useAuth()
    const [orders, setOrders] = useState<{ orders: IOrder[], total: number }>({ orders: [], total: 0 });
    const [exchangeOrders, setExchangeOrders] = useState<{ exchangeOrders: IExchangeOrder[], total: number }>({ exchangeOrders: [], total: 0 });
    const [total, setTotal] = useState<ITotalOrderForDashboard>({
      order: { approved: 0, rejected: 0 },
      exchange: { approved: 0, rejected: 0 },
      total: { approved: 0, rejected: 0, all: 0 }
    })
    const [loading, setLoading] = useState(false);
    const [orderId, setOrderId] = useState<string>('');
    const [rejectExchangeOrder, setRejectExchangeOrder] = useState<{ open: boolean, order: IExchangeOrder | null }>({ open: false, order: null });
    const [rejectProductionOrder, setRejectProductionOrder] = useState<{ open: boolean, order: IOrder | null }>({ open: false, order: null });

    const fetchDashboardData = useCallback(async () => {
        setLoading(true)
        try {
        const [
            orderResponse,
            totalOrdersAndExchangeOrdersResponse
            // exchangeOrderResponse
        ] = await Promise.all([
            getOrdersWithStatusForDashboard(dayjs().format('YYYY-MM-DD')), // Lấy danh sách đơn hàng sản xuất theo ngày hiện tại để phục vụ dashboard (không phân trang)
            getTotalOrdersAndExchangeOrdersForDashboard(dayjs().format('YYYY-MM-DD'))
        ]);
        const newData = orderResponse?.data
        const newOrders = newData?.order.orders as any as IOrder[] || [];
        const newExchangeOrders = newData?.exchangeOrder.exchangeOrders as any as IExchangeOrder[] || [];
        setOrders({ orders: newOrders, total: newData?.order.total || 0 });  
        setExchangeOrders({ exchangeOrders: newExchangeOrders, total: newData?.exchangeOrder.total || 0 });  

        const newTotal = totalOrdersAndExchangeOrdersResponse.data
        setTotal({
          order: { approved: newTotal?.order.approved || 0 , rejected: newTotal?.order.rejected || 0 },
          exchange: { approved: newTotal?.exchange.approved || 0 , rejected: newTotal?.exchange.rejected || 0 },
          total: { approved: newTotal?.total.approved || 0 , rejected: newTotal?.total.rejected || 0, all: newTotal?.total.all || 0 },
        })
        } catch (error: any) {

        notify({
            severity: 'error',
            message: error.message || 'Tải dữ liệu dashboard thất bại'
        });
        } finally {
          setLoading(false)
        }
    }, [notify]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

  // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
  useWebSocket({
    path: "/ws",
    withToken: false,
    onMessage: (msg) => {
      // BE gửi event 'production_orders:updated' kèm snapshot { data, statusCounts } ở msg.data
      if (msg?.event === "orders-for-dashboard:updated" && msg.data) {
        fetchDashboardData()
      }
      // event 'connected' và các event khác: bỏ qua
    },
  });

  const stats = [
      {
          label: 'Chờ duyệt sản xuất',
          value: orders.total,
          icon: <PendingActions />,
          color: C.blue,
          caption: 'Đơn do nhân viên sale tạo',
      },
      {
          label: 'Chờ duyệt giao nhận',
          value: exchangeOrders.total,
          icon: <LocalShippingOutlined />,
          color: C.blue,
          caption: 'Tạo khi đơn sản xuất hoàn thành',
      },
      {
          label: 'Đã duyệt trong tháng này',
          value: total.total.approved,
          icon: <CheckCircle />,
          color: C.green,
          caption: `${total.order.approved} sản xuất · ${total.exchange.approved} giao nhận`,
      },
      {
          label: 'Bị từ chối trong tháng này',
          value: total.total.rejected,
          icon: <Cancel />,
          color: C.red,
          caption: `${total.order.rejected} sản xuất · ${total.exchange.rejected} giao nhận`,
      },
  ];

  // Đơn sản xuất
    const onHandlePrimaryButton = (type: string, order: IOrder) => {
        if(!order) return;
        switch (type) {
            case 'gui-duyet':
                handleApprovedByManager(order.id)
                break;
            case 'tu-choi':
                setRejectProductionOrder({ open: true, order: order })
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
          const res = await approvedByManager(orderId, payload)
        notify({
            message: res.message,
            severity: 'success'
        })
        } catch (error: any) {
        notify({
            message: error.message,
            severity: 'error'
        }) 
        } finally {
        setLoading(false)
        }
    }

    const handleRejectProductionOrder = async(reason: string) => {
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
        const res = rejectProductionOrder.order && await rejectedByManager(rejectProductionOrder.order.id, payload)
        notify({
          message: res.message,
          severity: 'success'
        })
        setRejectProductionOrder({ open: false, order: null })
      } catch (error: any) {
        notify({
          message: error.message,
          severity: 'error'
        })
      } finally {
        setLoading(false)
      }
    }
  
    // Đơn giao nhận
    const handleExchangeOrder = (type: string, order: IExchangeOrder) => {
        if(!order) return;
        switch (type) {
            case 'gui-duyet':
                handleApprovedExchangeOrderByManager(order.id)
                break;
            case 'tu-choi':
                setRejectExchangeOrder({ open: true, order: order })
                break;
        }
    }

    const handleApprovedExchangeOrderByManager = async(orderId: string) => {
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
        } catch (error: any) {
            notify({
                message: error.message,
                severity: 'error'
            }) 
        } finally {
            setLoading(false)
        }
    }

    const handleRejectExchangeOrder = async(reason: string) => {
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
        const res = rejectExchangeOrder.order && await rejectedByManager(rejectExchangeOrder.order.id, payload)
        notify({
            message: res.message,
            severity: 'success'
        })
        setRejectExchangeOrder({ open: false, order: null })
      } catch (error: any) {
        notify({
            message: error.message,
            severity: 'error'
        })
      } finally {
        setLoading(false)
      }
    }
    return(
        <Box
            sx={{
                bgcolor: C.bg,
                minHeight: '100%',
                p: { xs: 2, sm: 3, md: 4 },
            }}
        >
          {loading && <Backdrop open={loading} />}
          <Stack direction="column" sx={{ mb: 4 }}>
            <Typography sx={{ color: C.text, fontSize: { xs: 24, md: 30 }, fontWeight: 700}}>
              Tổng quan
            </Typography>
            <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
              {DateTime.Dayjs(dayjs())}, {DateTime.FormatDate(dayjs())} · {orders.total + exchangeOrders.total} đơn hàng chờ bạn duyệt
            </Typography>
          </Stack>
          {/* ------------------- Stat cards ------------------- */}
          <Grid container spacing={{ xs: 2, md: 2.5 }} sx={{ mb: 3 }}>
            {stats.map((s) => (
              <Grid key={s.label} size={{ xs: 12, sm: 6, lg: 3 }}>
                <Card>
                  <Stack direction="row"alignItems="center" mb={1}>
                    <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          bgcolor: soft(s.color, 0.15),
                          color: s.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {s.icon}
                    </Box>
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>{s.label}</Typography>
                  </Stack>
                  <Typography sx={{ color: C.text, fontSize: 34, fontWeight: 700, lineHeight: 1.2, mb: 1.5 }}>
                    {s.value}
                  </Typography>
                  <Typography sx={{ color: C.textMuted, fontSize: 13, mt: 1 }}>{s.caption}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
            
          {/* ------------------- Section cards ------------------- */}
          <Grid container spacing={{ xs: 2, md: 2.5 }}>
            {/* Đơn sản xuất chờ duyệt */}
            <Grid size={{ xs: 12, md: 6 }}>
              <CardDataDashboard
                onClick={() => navigate(`${ROUTE_PATH.MANAGE}/${ROUTE_PATH.MANAGE_PRODUCT_APPROVAL}`)}
                title={
                  <Stack gap={2.5} direction='row' alignItems='center'>
                    Đơn sản xuất chờ duyệt
                    <Badge badgeContent={orders.total} color="warning" />
                  </Stack>
                }
              >
                <Divider sx={{ border: `1px solid ${C.border}`, my: 1 }} />
                <Stack direction='column' spacing={1.5}>
                  {orders.orders.map((order) => (
                    <>
                    <Stack key={order.id} direction='row' justifyContent='space-between' alignItems='center'>
                      <Stack direction='column' spacing={0.5}>
                        <Typography sx={{ color: C.text, fontSize: 15, fontWeight: 700 }}>{order.code} · {order.name} </Typography>
                        <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Nhân viên sale tạo · {order.productQuantity} loại, {order.products.length} sản phẩm</Typography>
                        <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Gửi lúc: {dayjs(order.createdAt).format('HH:mm DD/MM/YYYY')}</Typography>
                      </Stack>
                      <Stack direction='row' spacing={1}>
                        <Button
                          onClick={() => onHandlePrimaryButton('tu-choi', order )}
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
                        <Button
                          onClick={() => onHandlePrimaryButton('gui-duyet', order )}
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
                      </Stack>
                    </Stack>
                    {order.id !== orders.orders[orders.orders.length - 1].id && <Divider sx={{ border: `1px solid ${C.border}`, my: 1 }} />}
                    </>
                  ))}
                </Stack>
              </CardDataDashboard>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <CardDataDashboard
                onClick={() => navigate(`${ROUTE_PATH.MANAGE}/${ROUTE_PATH.MANAGE_EXCHANGE_APPROVAL}`)}
                title={
                  <Stack gap={2.5} direction='row' alignItems='center'>
                    Đơn giao nhận chờ duyệt
                    <Badge badgeContent={exchangeOrders.total} color="warning" />
                  </Stack>
                }
              >
                <Divider sx={{ border: `1px solid ${C.border}`, my: 1 }} />
                <Stack direction='column' spacing={1.5}>
                  {exchangeOrders.exchangeOrders.map((exchangeOrder) => (
                    <>
                    <Stack key={exchangeOrder.id} direction='row' justifyContent='space-between' alignItems='center'>
                      <Stack direction='column' spacing={0.5}>
                        <Typography sx={{ color: C.text, fontSize: 15, fontWeight: 700 }}>{exchangeOrder.deliveryOrderCode} · {exchangeOrder.recipient.fullName} </Typography>
                        <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Từ đơn {exchangeOrder.order.code} · {exchangeOrder.shippingCarrier || "Không có"}</Typography>
                        <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Gửi lúc: {dayjs(exchangeOrder.createdAt).format('HH:mm DD/MM/YYYY')}</Typography>
                      </Stack>
                      <Stack direction='row' spacing={1}>
                        <Button
                          onClick={() => handleExchangeOrder('tu-choi', exchangeOrder)}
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
                        <Button
                          onClick={() => handleExchangeOrder('gui-duyet', exchangeOrder)}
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
                      </Stack>
                    </Stack>
                    {exchangeOrder.id !== exchangeOrders.exchangeOrders[exchangeOrders.exchangeOrders.length - 1].id && <Divider sx={{ border: `1px solid ${C.border}`, my: 1 }} />}
                    </>
                  ))}
                </Stack>
              </CardDataDashboard>
            </Grid>
          </Grid>

          {/* Lý do từ chối đơn sản xuất */}
          {rejectProductionOrder.open && rejectProductionOrder.order && (
            <DialogRejectedOrder
              open={rejectProductionOrder.open}
              onClose={() => { setRejectProductionOrder({ open: false, order: null })}}
              onReject={handleRejectProductionOrder}
            >
              <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                Nhân viên sale sẽ nhận được thông báo kèm lý do. Đơn chuyển sang mục Đơn hàng đã duyệt với trạng thái Bị từ chối.
              </Typography>
              <Box bgcolor={C.bgMuted} border={`1px solid ${C.border}`} p={2} borderRadius={2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Mã đơn</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectProductionOrder.order.code}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Tên đơn hàng</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectProductionOrder.order.name}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Người tạo</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectProductionOrder.order.createdBy.fullName}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Trạng thái</Typography>
                    <Chip
                      label={getOrderStatusLabel(rejectProductionOrder.order.status)}
                      color={getOrderStatusColor(rejectProductionOrder.order.status).color}
                    />
                  </Grid>
                  <Grid size={12}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Số lượng sản phẩm</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectProductionOrder.order.productQuantity}</Typography>
                  </Grid>
                </Grid>
              </Box>
            </DialogRejectedOrder>
          )}

          {/* Lý do từ chối đơn giao nhận */}
            {rejectExchangeOrder.open && rejectExchangeOrder.order && (
                <DialogRejectedOrder
                    open={rejectExchangeOrder.open}
                    onClose={() => { setRejectExchangeOrder({ open: false, order: null })}}
                    onReject={handleRejectExchangeOrder}
                >
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                        Nhân viên sale sẽ nhận được thông báo kèm lý do và có thể chỉnh sửa lại đơn giao nhận. Đơn chuyển sang mục Đơn hàng đã duyệt với trạng thái Bị từ chối.
                    </Typography>
                    <Box bgcolor={C.bgMuted} border={`1px solid ${C.border}`} p={2} borderRadius={2}>
                        <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Mã đơn giao nhận</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectExchangeOrder.order.deliveryOrderCode}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Người nhận</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectExchangeOrder.order.recipient.fullName}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Từ đơn sản xuất</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectExchangeOrder.order.order.code}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Trạng thái</Typography>
                            <Chip
                                label={getExchangeOrderStatusLabel(rejectExchangeOrder.order.deliveryStatus)}
                                color={getExchangeOrderStatusColor(rejectExchangeOrder.order.deliveryStatus).color}
                            />
                        </Grid>
                        <Grid size={12}>
                            <Typography sx={{ color: C.textMuted, fontSize: 15}}>Đơn vị vận chuyển</Typography>
                            <Typography sx={{ color: C.text, fontSize: 16}}>{rejectExchangeOrder.order.shippingCarrier}</Typography>
                        </Grid>
                        </Grid>
                    </Box>
                </DialogRejectedOrder>
            )}
        </Box>
    )
}

export default DashboardManager;

const Card = ({ children, sx }: { children: ReactNode; sx?: any }) => (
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
        {children}
    </Box>
);