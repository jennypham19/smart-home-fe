import NavigateBack from "@/components/Back";
import { ApprovedStatus } from "@/constants/status";
import { useFetchData } from "@/hooks/useFetchData";
import { approvedByManager, getOrdersPaginatedWithStatusPendingManagerApproval, rejectedByManager } from "@/services/order-service";
import { ApprovedPayload, IOrder, RejectedPayload } from "@/types/order";
import { Box, Button, Chip, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import ApprovedOrdersPage from "../components/ApprovedOrdersPage";
import { C } from "@/constants/colors";
import DateTime from "@/utils/DateTime";
import TableActionButton from "../../components/TableActionButton";
import { Visibility } from "@mui/icons-material";
import CompletedOrder from "../../ProductionEmployee/components/CompletedOrder";
import CustomPagination from "@/components/Pagination/CustomPagination";
import Grid from "@mui/material/Grid2"
import ProductionOrderCard from "./components/ProductionOrderCard";
import { getOrderStatusColor, getOrderStatusLabel, getRoleLabel } from "@/utils/labelEntoVni";
import useNotification from "@/hooks/useNotification";
import useAuth from "@/hooks/useAuth";
import dayjs from "dayjs";
import DialogRejectedOrder from "../components/DialogRejectedOrder";

interface ListAllPendingProductionOrderProps{
    onBack: () => void;
    type: string
}


const ListAllPendingProductionOrder = (props: ListAllPendingProductionOrderProps) => {
    const { onBack, type } = props;
    const { profile } = useAuth();
    const notify = useNotification();
    const [rejectOrder, setRejectOrder] = useState<{ open: boolean, order: IOrder | null }>({ open: false, order: null });

    const [viewMode, setViewMode] = useState<"table" | "card">("table");

    const [openView, setOpenView] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);



    const {
        listData,
        page,
        rowsPerPage,
        fetchData,
        total,
        handlePageChange,
        handleSearch,
        setLoading,
        searchTerm,
    } = useFetchData<IOrder>((params) => getOrdersPaginatedWithStatusPendingManagerApproval(params), 6);


    const handleOpenView = (order: IOrder) => {
        setSelectedOrder(order);
        setOpenView(true);
    };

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
    return(
        <Box>
            <NavigateBack onBack={onBack} title="Duyệt đơn sản xuất" />
            <ApprovedOrdersPage
                total={total}
                viewMode={viewMode}
                onHandleViewMode={setViewMode}
                searchTerm={searchTerm}
                onSearch={handleSearch}
                type={type}
            />

            {/* ------------------- Bảng ------------------- */}
            {viewMode === "table" && (
                <Box 
                    sx={{
                        bgcolor: C.surface,
                        border: `1px solid ${C.border}`,
                        borderRadius: 3,
                        overflow: 'hidden'
                    }}
                >
                    <Box sx={{ overflowX: "auto" }}>
                        <Table sx={{ minWidth: 980 }}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: "rgba(255,255,255,0.03)"}}>
                                    {["Mã đơn", "Tên đơn hàng", "NV sale tạo", "Số sản phẩm", "Gửi lúc", "Thao tác"].map((h,i) => (
                                        <TableCell key={i} sx={{ color: C.textMuted, fontWeight: 700, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {h}
                                        </TableCell>       
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {listData.map((row) => {
                                    const totalProducts = row.products.reduce((total, product) => total + product.quantity, 0)
                                    return (
                                    <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(255,255,255,0.03)" } }}>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            {row.code}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            {row.name}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            {row.createdBy.fullName}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            {row.productQuantity} loại, {totalProducts} sản phẩm
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            {DateTime.Format(row.createdDate)}
                                        </TableCell>
                                        <TableCell align="center" sx={{ borderColor: C.border, display: 'flex', gap: 1 }}>
                                            <TableActionButton
                                                toolTip="Xem chi tiết"
                                                onHandleOpenButton={() => handleOpenView(row)}
                                                icon={<Visibility fontSize="small" />}
                                            />
                                            <Button
                                                onClick={() => onHandlePrimaryButton("gui-duyet", row)}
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
                                                onClick={() => onHandlePrimaryButton("tu-choi", row)}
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
                                        </TableCell>
                                    </TableRow>
                                )
                                })}
                                {listData.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ color: C.textMuted, borderColor: C.border, py: 4 }}>
                                            Không có đơn nào
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Box>
                </Box>
            )}

            {/* ------------------- Thẻ ------------------- */}
            {viewMode === "card" && (
                <Grid container spacing={{ xs: 2, md: 3 }}>
                    {listData.map((order) => (
                        <Grid key={order.code} size={{ xs: 12, sm: 6, md: 4 }}>
                            <ProductionOrderCard 
                                from="order-pending"
                                order={order} onHandle={onHandlePrimaryButton} 
                                title={`${getRoleLabel(order.createdBy.role)} ${order.createdBy.fullName} tạo - Gửi lúc ${DateTime.Format(order.createdAt)}`}
                            />                           
                        </Grid>
                    ))}
                </Grid>
            )}
            {/* ------------------- Footer phân trang ------------------- */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems="center"
                spacing={2}
                sx={{ pt: 3 }}
            >
                <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                    {total === 0
                        ? "Hiển thị 0 / 0 đơn"
                        : `Hiển thị ${Math.min(rowsPerPage, total - (page - 1) * rowsPerPage)} / ${total} đơn`
                    }
                </Typography>
                <CustomPagination
                    page={page}
                    count={total}
                    rowsPerPage={rowsPerPage}
                    onPageChange={handlePageChange}
                />
            </Stack>

            {openView && selectedOrder && (
                <CompletedOrder
                    open={openView}
                    onClose={() => { setOpenView(false)}}
                    order={selectedOrder}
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
    )
}

export default ListAllPendingProductionOrder;