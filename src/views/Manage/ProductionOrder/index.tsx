import { ReactNode, useMemo, useState } from 'react';

import {
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  InputBase,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  Add,
  ArchiveOutlined,
  CancelOutlined,
  CheckCircle,
  CheckCircleOutline,
  DeleteOutline,
  EditOutlined,
  FilterList,
  HighlightOff,
  NearMeOutlined,
  NoteAddOutlined,
  Search,
  ShoppingBasketOutlined,
  TaskAltOutlined,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';

import avatar1 from '@/assets/images/users/avatar-1.png';
import CustomPagination from '@/components/Pagination/CustomPagination';
import AddProductionOrder from './components/AddProductionOrder';
import { approvedByAppEmployee, archivedOrder, ArchivedProductionOrderPayload, cancelledOrSendApprovalProductionOrder, CancelledProductionOrderPayload, deleteOrderWithStatusPendingManagerApproval, getOrders, handleGenerateOrderCode } from '@/services/order-service';
import { useFetchData } from '@/hooks/useFetchData';
import { IOrder } from '@/types/order';
import { getApprovedStatusColor, getApprovedStatusLabel, getOrderStatusColor, getOrderStatusLabel } from '@/utils/labelEntoVni';
import useWebSocket from '@/hooks/useWebSocket';
import useNotification from '@/hooks/useNotification';
import Backdrop from '@/components/Backdrop';
import { OrderStatus } from '@/constants/status';
import ViewProductionOrder from './components/ViewProductionOrder';
import EditProductionOrder from './components/EditProductionOrder';
import InformationProductionOrder from './components/InformationProductionOrder';
import DialogConfirm from '@/views/components/DialogConfirm';
import SectionHeader from '../components/SectionHeader';
import TableActionButton from '../components/TableActionButton';
import DialogArchivedOrder from '../components/DialogArchivedOrder';
import { C } from '@/constants/colors';
import useAuth from '@/hooks/useAuth';
import dayjs from 'dayjs';
import CancelProductionOrder from './components/CancelProductionOrder';
import Page from '@/components/Page';
import CompletedOrder from '../ProductionEmployee/components/CompletedOrder';
import { useDataList } from '@/hooks/useDataList';
import { useGetData } from '@/hooks/useGetData';
import SearchTextBox from '../components/SearchTextBox';
import InputSelect from '@/components/InputSelect';

/* ------------------------------------------------------------------ */
/* Dữ liệu mẫu                                                         */
/* ------------------------------------------------------------------ */
type BtnKind = 'submit' | 'edit';
type BtnStyle = 'primary' | 'outlined' | 'disabled';
type CardButton = { kind: BtnKind; style: BtnStyle };

const STATUS_DATA = [
  { id: 1, label: "Tất cả", value: 'all' },
  { id: 2, label: "Chờ quản lý duyệt", value: 'pending_manager_approval' },
  { id: 3, label: "Chờ sản xuất", value: 'pending_production' },
  { id: 4, label: "Đang sản xuất", value: 'in_production' },
  { id: 5, label: "Đã sản xuất", value: 'production_completed' },
  { id: 6, label: "Quản lý duyệt", value: 'manager_approved' },
  { id: 7, label: "Quản lý từ chối", value: 'manager_rejected' },
  { id: 8, label: "Khách hàng hủy", value: 'cancelled' },
]

const CardActionButton = ({ order, onHandleButton }: { order: IOrder, onHandleButton: (type: string, order: IOrder) => void }) => {
  const base = {
    fullWidth: true as const,
    sx: {
      textTransform: 'none',
      fontWeight: 600,
      borderRadius: 2,
      py: 1,
    },
  };

  if (order.status === OrderStatus.PRODUCTION_COMPLETED && !order.isOrderShippingCreated) {
    return (
      <Button
        onClick={() => onHandleButton('nhap-thong-tin', order)}
        {...base}
        variant="contained"
        sx={{ ...base.sx, color: '#fff' }}
        startIcon={<NearMeOutlined sx={{ fontSize: 18 }} />}
      >
        Nhập thông tin
      </Button>
    );
  }
  if (order.process === 0) {
    return (
      <Button
        onClick={() => onHandleButton('edit', order)}
        {...base}
        variant="contained"
        sx={{
          ...base.sx,
        }}
        startIcon={<EditOutlined sx={{ fontSize: 18 }} />}
      >
        Chỉnh sửa
      </Button>
    );
  }
};

const ProductionCard = ({ order, onHandleButton }: { order: IOrder, onHandleButton: (type: string, order: IOrder) => void }) => (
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
    {/* Header */}
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
      <Avatar src={avatar1} sx={{ width: 48, height: 48 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap sx={{ color: C.text, fontWeight: 700, fontSize: 16 }}>
          {order.code}
        </Typography>
        <Typography noWrap sx={{ color: C.text, fontSize: 15 }}>
          {order.name}
        </Typography>
      </Box>
      <Typography sx={{ color: C.green, fontWeight: 700, fontSize: 18 }}>
        {order.process}%
      </Typography>
    </Stack>

    {/* Progress */}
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

    {/* Items */}
    <Stack direction='column' spacing={1.25}>
      {order.products.map((item, i) => (
        <Stack key={i} direction="row" alignItems="center" spacing={1.25}>
          {!!item.isChecked ? (
            <CheckCircle sx={{ color: C.green, fontSize: 20 }} />
          ) : (
            <CheckCircleOutline sx={{ color: C.textMuted, fontSize: 20 }} />
          )}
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

    {/* Buttons */}
    <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: 2 }}>
      <CardActionButton order={order} onHandleButton={onHandleButton}/>
    </Stack>
  </Box>
);



/* ================================================================== */
const ProductionOrder = () => {
  const { profile } = useAuth();
  const [typeProductionOrder, setTypeProductionOrder] = useState<{ open: boolean, type: string | null }>({ open: false, type: null });
  const [orderCode, setOrderCode] = useState<{order_code: string}>({order_code: ''});
  const [orderId, setOrderId] = useState<string>('')
  const notify = useNotification();
  const [order, setOrder] = useState<IOrder | null>(null);
  const [cancelOrderType, setCancelOrderType] = useState<{ open: boolean, status: string | null}>({ open: false, status: null })
  const [status, setStatus] = useState('all')

  const {
    listData,
    loading,
    error,
    page,
    rowsPerPage,
    fetchData,
    total,
    handlePageChange,
    handleSearch,
    setLoading,
    searchTerm,
  } = useGetData<IOrder>((params) => getOrders(params.id, params), 5, profile?.id ?? '');
  
  // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
  useWebSocket({
    path: "/ws",
    withToken: false,
    onMessage: (msg) => {
      // BE gửi event 'orders:updated' kèm snapshot { data, statusCounts } ở msg.data
      if (msg?.event === "orders:updated" && msg.data) {
        // Giữ nguyên bộ lọc đang áp dụng (searchTerm) khi refetch realtime,
        // nếu không list sẽ bị ghi đè bằng toàn bộ bản ghi.
        profile && fetchData(profile?.id, page, rowsPerPage)
        // setListData(msg.data.data as IOrder[])
      }
      // event 'connected' và các event khác: bỏ qua
    },
  });

  const handleCreateNewProductionOrder = async () => {
      try {
          const response = await handleGenerateOrderCode();
          const newOrderCode = response.data as any;
          if (!newOrderCode) {
              throw new Error('Không lấy được mã đơn hàng');
          }

          setOrderCode(newOrderCode);

          // Mở form tạo đơn hàng
          setTypeProductionOrder({ open: true, type: 'add' })
      } catch (error) {
          console.error(error);
      }
  };

  const handleOpenTypeProductionOrder = (type: string | null, order: IOrder) => {
    if(type === null) return;
    setOrder(order)
    setTypeProductionOrder({ open: true, type: type })
  } 

  const handleCloseTypeProductionOrder = (type: string | null) => {
    if(type === null) return;
    setTypeProductionOrder({ open: false, type: type })
  } 

  const handleButton = (type: string, order: IOrder) => {
    setOrder(order);
    switch (type) {
      case 'nhap-thong-tin':
        setTypeProductionOrder({ open: true, type: 'nhap-thong-tin'})
        break;
      case 'edit':
        setTypeProductionOrder({ open: true, type: 'edit' })
        break;
    }
  }

    const handleDeleteOrder = async() => {
      setLoading(true)
      try {
        const res = order && await deleteOrderWithStatusPendingManagerApproval(order.id)
        notify({
          message: res.message,
          severity: 'success'
        })
        handleCloseTypeProductionOrder('delete')
        profile && fetchData(profile.id, page, rowsPerPage, searchTerm)
      } catch (error: any) {
        notify({
          message: error.message,
          severity: 'error'
        })
        handleCloseTypeProductionOrder('delete')
      } finally{
        setLoading(false)
      }
    }
  
  const handleArchivedOrder = async(reason: string) => {
    setLoading(true);
    try {
      const userId = profile && profile.id
      if(!userId) return;
      const payload: ArchivedProductionOrderPayload = {
        type: 'production_order',
        archivedBy: userId,
        archivedDate: dayjs(),
        archivedReason: reason
      }
      const res = order && await archivedOrder(order.id, payload)
      notify({
        message: res.message,
        severity: 'success'
      })
      handleCloseTypeProductionOrder('luu-tru')
    } catch (error: any) {
      notify({
        message: error.message,
        severity: 'error'
      })
    } finally{
      setLoading(false)
    }

  }

  // Hủy đơn hàng
  const handleOpenCancelOrder = (status: string, order: IOrder) => {
    setCancelOrderType({ open: true, status: status });
    setOrder(order)
  }

  const handleCloseCancelOrder = (status: string) => {
    setCancelOrderType({ open: false, status: status });
    setOrder(null)
  }

  const handleCancel = async(reason: string) => {
    setLoading(true)
    try {
      const userId = profile && profile.id
      if(!userId) return;
      if(!cancelOrderType.status) return;
      const cancelledPayload: CancelledProductionOrderPayload = {
        type: cancelOrderType.status,
        cancelledBy: userId,
        cancelledDate: dayjs(),
        cancelledReason: reason
      }

      order && await cancelledOrSendApprovalProductionOrder(order.id, cancelledPayload)

      notify({
        message: cancelOrderType.status === OrderStatus.PENDING_MANAGER_APPROVAL ? "Hủy đơn hàng thành công" : "Gửi yêu cầu hủy đơn thành công",
        severity: "success"
      })
      handleCloseCancelOrder(cancelOrderType.status)
    } catch (error: any) {
      notify({
        message: error.message,
        severity: 'error'
      })
    } finally{
      setLoading(false)
    }
  }

  const handleSearchStatus = (name: string, value: any) => {
      setStatus(value)
      profile && fetchData(profile.id, page, rowsPerPage, value)
  }
  const completedOrder = listData.filter(order => order.status === OrderStatus.PRODUCTION_COMPLETED)
  
  const liveOrder = useMemo(() => {
    if(!order) return null;
    return(
      listData.find((o) => o.id === order.id) || order
    )
  }, [listData, order])

  return (
    <Page title='Đơn sản xuất'>
      <Box sx={{ bgcolor: C.bg, minHeight: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
        {/* Toolbar trên cùng */}
        {loading && <Backdrop open={loading} />}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Stack direction='column' mb={{ xs: 2, md: 0 }}>
            <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700, mb: 2 }}>
              Đơn sản xuất
            </Typography>
            <Stack direction='row'>
              <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{total} đơn hàng •</Typography> 
              <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{completedOrder.length} đã sản xuất</Typography> 
            </Stack>
          </Stack>
          <Button
            variant="contained"
            startIcon={<Add />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              px: 2.5,
              py: 1,
              whiteSpace: 'nowrap',
              bgcolor: C.cyan,
              color: '#fff',
              '&:hover': { bgcolor: '#1FA3E0' },
            }}
            onClick={handleCreateNewProductionOrder}
          >
            Tạo đơn hàng mới
          </Button>
        </Stack>

        {/* Đơn hàng đã sản xuất */}
        <SectionHeader title='Đơn hàng đã sản xuất' onClick={() => {}}/>
        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
          {completedOrder.slice(0,3).map((order) => (
            <Grid key={order.code} size={{ xs: 12, sm: 6, md: 4 }}>
              <ProductionCard order={order} onHandleButton={handleButton}/>
            </Grid>
          ))}
        </Grid>

        {/* Danh sách đơn hàng sản xuất */}
        <SectionHeader title='Danh sách đơn hàng sản xuất' onClick={() => {}}/>
        <Box
          sx={{
            bgcolor: C.surface,
            border: `1px solid ${C.border}`,
            borderRadius: 3,
            p: { xs: 2, md: 3 },
          }}
        >
          {/* Toolbar bảng */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'stretch', md: 'center' }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <SearchTextBox
              initialValue={searchTerm}
              onSearch={handleSearch}
              placeholder='Tìm kiếm theo mã, tên đơn hàng'
            />
            <Stack width={{ xs: '50%', md: '20%' }}>
              <InputSelect
                label='Trạng thái'
                name='status'
                value={status}
                onChange={handleSearchStatus}
                options={STATUS_DATA}
                transformOptions={(data) =>
                  data.map((item) => ({
                    label: item.label,
                    value: item.value
                  }))
                }
              />
            </Stack>
          </Stack>

          {/* Bảng (cuộn ngang trên màn nhỏ) */}
          <Box sx={{ overflowX: 'auto' }}>
            <Table sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow>
                  {['Mã đơn', 'Tên đơn hàng', 'Số lượng SP', 'Độ hoàn thiện', 'Trạng thái', 'Trạng thái duyệt', "Trạng thái chờ duyệt hủy", 'Đơn giao nhận', 'Thao tác'].map(
                    (h) => (
                      <TableCell
                        key={h}
                        align={h === 'Thao tác' ? 'center' : 'left'}
                        sx={{
                          color: C.textMuted,
                          fontWeight: 700,
                          borderColor: C.border,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {listData.map((row) => (
                  <TableRow key={row.id} hover sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                    {/* <TableCell sx={{ borderColor: C.border }}>
                      <Checkbox
                        sx={{
                          color: C.textMuted,
                          '&.Mui-checked': { color: C.cyan },
                        }}
                      />
                    </TableCell> */}
                    <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: 'nowrap' }}>
                      {row.code}
                    </TableCell>
                    <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: 'nowrap' }}>
                      {row.name}
                    </TableCell>
                    <TableCell sx={{ color: C.text, borderColor: C.border }}>{row.productQuantity}</TableCell>
                    <TableCell sx={{ color: C.text, borderColor: C.border }}>{row.process}%</TableCell>
                    <TableCell sx={{ borderColor: C.border }}>
                      <Chip
                        label={`${getOrderStatusLabel(row.status)}`}
                        color={getOrderStatusColor(row.status).color}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          borderRadius: 999,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ borderColor: C.border }}>
                      <Chip
                        label={getApprovedStatusLabel(row.approvedStatus)}
                        color={getApprovedStatusColor(row.approvedStatus).color}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          borderRadius: 999,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ borderColor: C.border }}>
                      {row.status === OrderStatus.MANAGER_APPROVED && row.cancelledReason ? (
                        <Chip
                          label="Chờ duyệt hủy đơn do khách yêu cầu"
                          color="warning"
                          size="small"
                          sx={{
                            fontWeight: 600,
                            borderRadius: 999,
                          }}
                        />                     
                      ) : (
                        <Chip
                          label="Không có"
                          color="primary"
                          size="small"
                          sx={{
                            fontWeight: 600,
                            borderRadius: 999,
                          }}
                        /> 
                      )}
                    </TableCell>
                    <TableCell sx={{ color: C.text, borderColor: C.border }}>
                      {row.isOrderShippingCreated ? "Đã tạo" : "Chưa tạo"}
                    </TableCell>
                    <TableCell align="center" sx={{ borderColor: C.border }}>
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <TableActionButton toolTip='Xem chi tiết' onHandleOpenButton={() => handleOpenTypeProductionOrder('view', row)} icon={<VisibilityOutlined fontSize="small" />} />
                        {(row.status === OrderStatus.PENDING_PRODUCTION || row.status === OrderStatus.PENDING_MANAGER_APPROVAL) && (
                          <TableActionButton toolTip='Chỉnh sửa' onHandleOpenButton={() => handleOpenTypeProductionOrder('edit', row)} icon={<EditOutlined fontSize="small" />} />
                        )}
                        {row.status === OrderStatus.PENDING_MANAGER_APPROVAL && (
                          <TableActionButton toolTip='Xóa' onHandleOpenButton={() => handleOpenTypeProductionOrder('delete', row)} icon={<DeleteOutline fontSize="small" />} />
                        )}
                        {(row.status === OrderStatus.PRODUCTION_COMPLETED && !row.isOrderShippingCreated) && (
                          <TableActionButton toolTip='Nhập thông tin' onHandleOpenButton={() => handleOpenTypeProductionOrder('nhap-thong-tin', row)} icon={<NearMeOutlined fontSize='small'/>} />
                        )}
                        {(row.status === OrderStatus.MANAGER_REJECTED || row.status === OrderStatus.CANCELLED) && (
                          <TableActionButton toolTip='Lưu trữ' onHandleOpenButton={() => handleOpenTypeProductionOrder('luu-tru', row)} icon={<ArchiveOutlined fontSize='small'/>}/>
                        )}
                        {(row.status === OrderStatus.PENDING_MANAGER_APPROVAL) && (
                          <TableActionButton toolTip='Hủy đơn' onHandleOpenButton={() => handleOpenCancelOrder(OrderStatus.PENDING_MANAGER_APPROVAL, row)} icon={<CancelOutlined fontSize='small' color='error'/>}/>
                        )}
                        {(row.status === OrderStatus.MANAGER_APPROVED && !row.cancelledReason) && (
                          <TableActionButton toolTip='Hủy đơn' onHandleOpenButton={() => handleOpenCancelOrder(OrderStatus.MANAGER_APPROVED, row)} icon={<CancelOutlined fontSize='small' color='error'/>}/>
                        )}
                        {row.status !== OrderStatus.CANCELLED && (
                          <TableActionButton
                            toolTip='Ẩn đơn hàng'
                            onHandleOpenButton={() => {}}
                            icon={<VisibilityOffOutlined fontSize='small'/>}
                          />
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>

          {/* Footer phân trang */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
            sx={{ pt: 3 }}
          >
            <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                    {total === 0
                      ? 'Hiển thị 0 của 0 đơn hàng'
                      : `Hiển thị ${(page - 1) * rowsPerPage + 1} - ${Math.min(page * rowsPerPage, total)} của ${total} đơn hàng`
                    }
            </Typography>
            <CustomPagination
              page={page}
              count={total}
              rowsPerPage={rowsPerPage}
              onPageChange={handlePageChange}
            />
          </Stack>
        </Box>
        {typeProductionOrder.open && typeProductionOrder.type === 'add' && (
          <AddProductionOrder
            open={typeProductionOrder.open}
            onClose={() => {
              handleCloseTypeProductionOrder('add')
            }}
            orderCode={orderCode.order_code}
          />
        )}
        {typeProductionOrder.open && typeProductionOrder.type === 'view' && liveOrder && (
          <CompletedOrder
            open={typeProductionOrder.open}
            onClose={() => handleCloseTypeProductionOrder('view')}
            order={liveOrder}
          />
        )}
        {typeProductionOrder.open && typeProductionOrder.type === 'edit' && order && (
          <EditProductionOrder
            open={typeProductionOrder.open}
            onClose={() => handleCloseTypeProductionOrder('edit')}
            order={order}
          />
        )}
        {typeProductionOrder.open && typeProductionOrder.type === 'nhap-thong-tin' && order && (
          <InformationProductionOrder
            open={typeProductionOrder.open}
            onClose={() => handleCloseTypeProductionOrder('nhap-thong-tin')}
            order={order}
          />
        )}
        {typeProductionOrder.open && typeProductionOrder.type === 'delete' && order && (
          <DialogConfirm
            open={typeProductionOrder.open}
            onAgree={handleDeleteOrder}
            onClose={() => handleCloseTypeProductionOrder('delete')}
            title={`Bạn chắc chắn muốn xóa đơn hàng ${order.code}?`}
          />
        )}
        {typeProductionOrder.open && typeProductionOrder.type === 'luu-tru' && order && (
          <DialogArchivedOrder
            open={typeProductionOrder.open}
            onClose={() => handleCloseTypeProductionOrder('luu-tru')}
            onArchived={handleArchivedOrder}
          >
            <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
              Đơn sẽ chuyển sang mục Đơn lưu trữ và ẩn khỏi danh sách Đơn hàng sản xuất. Bạn có thể xem chi tiết.
            </Typography>
                <Box bgcolor={C.bg} border={`1px solid ${C.border}`} p={2} borderRadius={2}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography sx={{ color: C.textMuted, fontSize: 15}}>Mã đơn</Typography>
                      <Typography sx={{ color: C.text, fontSize: 16}}>{order.code}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography sx={{ color: C.textMuted, fontSize: 15}}>Tên đơn hàng</Typography>
                      <Typography sx={{ color: C.text, fontSize: 16}}>{order.name}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography sx={{ color: C.textMuted, fontSize: 15}}>Số lượng sản phẩm</Typography>
                      <Typography sx={{ color: C.text, fontSize: 16}}>{order.productQuantity}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <Typography sx={{ color: C.textMuted, fontSize: 15}}>Trạng thái</Typography>
                      <Chip
                        label={getOrderStatusLabel(order.status)}
                        color={getOrderStatusColor(order.status).color}
                      />
                    </Grid>
                  </Grid>
                </Box>
          </DialogArchivedOrder>
        )}
        {cancelOrderType.open && cancelOrderType.status === OrderStatus.PENDING_MANAGER_APPROVAL && order && (
          <CancelProductionOrder
            open={cancelOrderType.open}
            onClose={() => handleCloseCancelOrder(OrderStatus.PENDING_MANAGER_APPROVAL)}
            order={order}
            type={OrderStatus.PENDING_MANAGER_APPROVAL}
            onCancel={handleCancel}
          />
        )}
        {cancelOrderType.open && cancelOrderType.status === OrderStatus.MANAGER_APPROVED && order && (
          <CancelProductionOrder
            open={cancelOrderType.open}
            onClose={() => handleCloseCancelOrder(OrderStatus.MANAGER_APPROVED)}
            order={order}
            type={OrderStatus.MANAGER_APPROVED}
            onCancel={handleCancel}
          />
        )}
      </Box>
    </Page>
  );
};

export default ProductionOrder;
