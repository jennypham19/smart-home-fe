import { useFetchData } from "@/hooks/useFetchData";
import { approvedByManager, getOrdersPaginatedWithStatusPendingManagerApproval, getOrdersWithStatus, rejectedByManager } from "@/services/order-service";
import { ApprovedPayload, IOrder, RejectedPayload } from "@/types/order";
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
import { ApprovedStatus, OrderStatus } from "@/constants/status";
import dayjs, { Dayjs } from "dayjs";
import useWebSocket from "@/hooks/useWebSocket";
import DialogRejectedOrder from "../components/DialogRejectedOrder";
import Page from "@/components/Page";
import ListAllProductionOrder from "./ListAllProductionOrder";
import ProductionOrderCard from "./components/ProductionOrderCard";
import ListAllPendingProductionOrder from "./ListAllPendingProductionOrder";


const ProductionApproval = () => {
    const notify = useNotification();
    const { profile } = useAuth();
    const [orderId, setOrderId] = useState<string>('')
    const [activeTableFilter, setActiveTableFilter] = useState('all');
    const [rejectOrder, setRejectOrder] = useState<{ open: boolean, order: IOrder | null }>({ open: false, order: null });
    const [openAllProductionOrder, setOpenAllProductionOrder] = useState<{ open: boolean, type: string }>({ open: false, type: '' })
    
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
    } = useFetchData<IOrder>((params) => getOrdersPaginatedWithStatusPendingManagerApproval(params), 3);

    const {
        listData: listOrdersWithStatus,
        fetchData: fetchOrdersWithStatus,
        total: totalOrdersWithStatus,
        page: pageOrdersWithStatus,
        rowsPerPage: rowsPerPageOrdersWithStatus
    } = useFetchData<IOrder>((params) => getOrdersWithStatus(params), 3);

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
          const status = 'manager_approved';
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
      const approvedStatus = 'rejected';
      const userId = profile && profile.id
      if(!userId) return;
      const payload: RejectedPayload = {
        type: 'production-order',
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

    // Xử lý khi ấn Xem tất cả
    const handleOpenAllProductionOrder = (type: string) => {
        setOpenAllProductionOrder({ open: true, type: type })
    }

    const handleCloseAllProductionOrder = (type: string) => {
        setOpenAllProductionOrder({ open: false, type: type })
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
          {!openAllProductionOrder.open && (
            <>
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
              <SectionHeader title="Đơn hàng chờ duyệt" onClick={() => handleOpenAllProductionOrder(ApprovedStatus.PENDING)}/>
              <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
                {listOrdersWithPendingManagerApproval.map((order) => (
                  <Grid key={order.code} size={{ xs: 12, sm: 6, md: 4 }}>
                    <ProductionOrderCard 
                      from="order-pending"
                      order={order} onHandle={onHandlePrimaryButton} 
                      title={`${getRoleLabel(order.createdBy.role)} ${order.createdBy.fullName} tạo - Gửi lúc ${DateTime.Format(order.createdAt)}`}
                    />
                  </Grid>
                ))}
              </Grid>

              {/* Đơn hàng đã duyệt */}
              <SectionHeader title="Đơn hàng đã duyệt" onClick={() => handleOpenAllProductionOrder(ApprovedStatus.APPROVED)}/>
              <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
                {listOrdersWithStatus.map((order) => (
                  <Grid key={order.code} size={{ xs: 12, sm: 6, md: 4 }}>
                    <ProductionOrderCard 
                      order={order} onHandle={onHandlePrimaryButton} 
                      title={`Duyệt bởi ${getRoleLabel(order.approvedBy.role)} ${order.approvedBy.fullName} - ${DateTime.FormatDate(order.updatedAt)}`}
                    />
                  </Grid>
                ))}
              </Grid>            
            </>
          )}

          {/* Giao diện khi ấn xem tất cả Đơn hàng đã duyệt */}
          {openAllProductionOrder.open && openAllProductionOrder.type === ApprovedStatus.APPROVED && (
            <ListAllProductionOrder
              onBack={() => handleCloseAllProductionOrder(ApprovedStatus.APPROVED)}
              type={openAllProductionOrder.type}
            />
          )}

          {openAllProductionOrder.open && openAllProductionOrder.type === ApprovedStatus.PENDING && (
            <ListAllPendingProductionOrder
              onBack={() => handleCloseAllProductionOrder(ApprovedStatus.PENDING)}
              type={openAllProductionOrder.type}
            />
          )}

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