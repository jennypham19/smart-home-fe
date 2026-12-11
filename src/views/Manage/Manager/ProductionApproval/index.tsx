import { useFetchData } from "@/hooks/useFetchData";
import { approvedByManager, getOrdersPaginatedWithStatusPendingManagerApproval, getOrdersWithStatus, rejectedByManager } from "@/services/order-service";
import { IOrder } from "@/types/order";
import { ArrowForward, CheckCircle, CheckCircleOutline, FilterList, HighlightOff, TaskAltOutlined } from "@mui/icons-material";
import { Avatar, Box, Button, Chip, Divider, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import { ReactNode, useState } from "react";
import avatar1 from '@/assets/images/users/avatar-1.png';
import Grid from "@mui/material/Grid2"
import { C } from "@/constants/colors";
import Backdrop from "@/components/Backdrop";
import useNotification from "@/hooks/useNotification";
import useAuth from "@/hooks/useAuth";
import SectionHeader from "../../components/SectionHeader";
import { getOrderStatusColor, getOrderStatusLabel, getRoleLabel } from "@/utils/labelEntoVni";
import DateTime from "@/utils/DateTime";
import FilterChip from "../../components/FilterChip";
import { OrderStatus } from "@/constants/status";
import dayjs, { Dayjs } from "dayjs";
import useWebSocket from "@/hooks/useWebSocket";
import DialogRejectedOrder from "../components/DialogRejectedOrder";
import Page from "@/components/Page";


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
  order
}: {
  primaryLabel: string;
  secondaryLabel: string;
  primaryIcon: ReactNode;
  secondaryIcon: ReactNode;
  primaryDisabled?: boolean;
  typePrimary: string;
  typeSecondary: string;
  order: IOrder;
  onHandle: (type: string, order: IOrder) => void;
}) => (
  <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: 2 }}>
    <Button
      key={typePrimary}
      onClick={() => onHandle(typePrimary, order)}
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
      onClick={() => onHandle(typeSecondary, order)}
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
const ProductionCard = ({ order, onHandle, title, from }: { from?: string, title: string, order: IOrder, onHandle: (type: string, order: IOrder) => void }) => (
  <CardShell>
    <CardHeader
      code={order.code}
      title={order.name}
      right={
        <Chip
          label={getOrderStatusLabel(order.status)}
          color={getOrderStatusColor(order.status).color}
        />
      }
    />
    <Stack mb={2} direction='row'>
      <Typography sx={{ color: C.text, fontSize: 14, flex: 1, minWidth: 0 }}>
        {title}
      </Typography>
    </Stack>
    <Divider sx={{ border: `1px solid ${C.border}`, mb: 2 }}/>
    <Stack direction='column' spacing={1.25}>
      {order.products.map((item, i) => (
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
              color: C.text,
              fontSize: 13,
            }}
          >
            {item.quantity}
          </Box>
        </Stack>
      ))}
    </Stack>
    <Divider sx={{ border: `1px solid ${C.border}`, mt: 2 }}/>
    {order.isRejected && (
      <Paper sx={{ display: 'flex', flexDirection: 'row', border: `1px solid ${C.red}`, bgcolor: C.bgMuted, gap: 1, p: 1.5 }}>
        <Typography sx={{ color: C.textMuted, fontSize: 14 }} noWrap>Lý do từ chối: </Typography>
        <Typography sx={{ color: C.text, fontSize: 14 }} noWrap>{order.reasonRejected}</Typography>
      </Paper>
    )}
    {from && (
      <ActionButtons
        order={order}
        typePrimary='gui-duyet'
        typeSecondary='tu-choi'
        primaryLabel="Duyệt"
        secondaryLabel="Từ chối"
        primaryIcon={<CheckCircleOutline sx={{ fontSize: 18 }} />}
        secondaryIcon={<HighlightOff color="error" sx={{ fontSize: 18 }} />}
        onHandle={onHandle}
      />
    )}
  </CardShell>
);

const ProductionApproval = () => {
    const notify = useNotification();
    const { profile } = useAuth();
    const [orderId, setOrderId] = useState<string>('')
    const [activeTableFilter, setActiveTableFilter] = useState('all');
    const [rejectOrder, setRejectOrder] = useState<{ open: boolean, order: IOrder | null }>({ open: false, order: null });
    const {
        listData: listOrdersWithPendingManagerApproval,
        loading,
        error,
        page,
        rowsPerPage,
        fetchData,
        total: totalOrdersWithPendingManagerApproval,
        handlePageChange,
        handleSearch,
        setListData,
        setLoading
    } = useFetchData<IOrder>((params) => getOrdersPaginatedWithStatusPendingManagerApproval(params), 6);

    const {
        listData: listOrdersWithStatus,
        fetchData: fetchOrdersWithStatus,
        total: totalOrdersWithStatus,
        page: pageOrdersWithStatus,
        rowsPerPage: rowsPerPageOrdersWithStatus
    } = useFetchData<IOrder>((params) => getOrdersWithStatus(params), 6);

  // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
  useWebSocket({
    path: "/ws",
    withToken: false,
    onMessage: (msg) => {
      // BE gửi event 'production_orders:updated' kèm snapshot { data, statusCounts } ở msg.data
      if (msg?.event === "production-orders-in-role-manager:updated" && msg.data) {
        fetchData(page, rowsPerPage)
        fetchOrdersWithStatus(pageOrdersWithStatus, rowsPerPageOrdersWithStatus)
      }
      // event 'connected' và các event khác: bỏ qua
    },
  });
    
    const onHandlePrimaryButton = (type: string, order: IOrder) => {
        if(!order) return;
        switch (type) {
            case 'gui-duyet':
              handleApprovedByManager(order.id)
              break;
            case 'tu-choi':
              setRejectOrder({ open: true, order: order })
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
          const res = await approvedByManager(orderId, payload)
        notify({
            message: res.message,
            severity: 'success'
        })
        fetchData(page, rowsPerPage)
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
      const userId = profile && profile.id
      if(!userId) return;
      const payload: { type: string, status: string, approvedBy: string, reasonRejected: string, rejectedDate: Dayjs } = {
        type: 'production-order',
        status,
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
    return(
      <Page title="Duyệt sản xuất">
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
            <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700, mb: 2 }}>Duyệt đơn sản xuất</Typography>
            <Stack direction='row'>
              <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{totalOrdersWithPendingManagerApproval} đơn chờ duyệt •</Typography>
              <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{totalOrdersWithStatus} đơn đã xử lý</Typography>
            </Stack>
          </Stack>
          {/* Đơn chờ duyệt */}
          <SectionHeader title="Đơn hàng chờ duyệt" onClick={() => {}}/>
          <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
            {listOrdersWithPendingManagerApproval.slice(0,3).map((order) => (
              <Grid key={order.code} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProductionCard 
                  from="order-pending"
                  order={order} onHandle={onHandlePrimaryButton} 
                  title={`${getRoleLabel(order.createdBy.role)} ${order.createdBy.fullName} tạo - Gửi lúc ${DateTime.Format(order.createdAt)}`}
                />
              </Grid>
            ))}
          </Grid>

          {/* Đơn hàng đã duyệt */}
          <SectionHeader title="Đơn hàng đã duyệt" onClick={() => {}}/>
          <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
            {listOrdersWithStatus.slice(0,3).map((order) => (
              <Grid key={order.code} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProductionCard 
                  order={order} onHandle={onHandlePrimaryButton} 
                  title={`Duyệt bởi ${getRoleLabel(order.approvedBy.role)} ${order.approvedBy.fullName} - ${DateTime.FormatDate(order.updatedAt)}`}
                />
              </Grid>
            ))}
          </Grid>
          {rejectOrder.open && rejectOrder.order && (
            <DialogRejectedOrder
              open={rejectOrder.open}
              onClose={() => { setRejectOrder({ open: false, order: null })}}
              onReject={handleReject}
            >
              <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                Nhân viên sale sẽ nhận được thông báo kèm lý do. Đơn chuyển sang mục Đơn hàng đã duyệt với trạng thái Bị từ chối.
              </Typography>
              <Box bgcolor={C.bgMuted} border={`1px solid ${C.border}`} p={2} borderRadius={2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Mã đơn</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.code}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Tên đơn hàng</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.name}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Người tạo</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.createdBy.fullName}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Trạng thái</Typography>
                    <Chip
                      label={getOrderStatusLabel(rejectOrder.order.status)}
                      color={getOrderStatusColor(rejectOrder.order.status).color}
                    />
                  </Grid>
                  <Grid size={12}>
                    <Typography sx={{ color: C.textMuted, fontSize: 15}}>Số lượng sản phẩm</Typography>
                    <Typography sx={{ color: C.text, fontSize: 16}}>{rejectOrder.order.productQuantity}</Typography>
                  </Grid>
                </Grid>
              </Box>
            </DialogRejectedOrder>
          )}
        </Box>
      </Page>  
    )
}

export default ProductionApproval;