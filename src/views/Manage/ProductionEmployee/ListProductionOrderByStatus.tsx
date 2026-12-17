import NavigateBack from "@/components/Back";
import { C } from "@/constants/colors";
import { OrderStatus } from "@/constants/status";
import { ArchiveOutlined, ArrowForwardIos, LockOutlined, ShoppingBagOutlined, Visibility } from "@mui/icons-material";
import { Box, Button, LinearProgress, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import React, { useState } from "react";
import SearchTextBox from "../components/SearchTextBox";
import { useDataList } from "@/hooks/useDataList";
import { IOrder } from "@/types/order";
import { getOrdersForProductionEmployeeByStatus } from "@/services/order-service";
import CustomPagination from "@/components/Pagination/CustomPagination";
import PendingPackaging from "./components/PendingPackaging";
import CompletedOrder from "./components/CompletedOrder";
import useWebSocket from "@/hooks/useWebSocket";

interface ListProductionOrderByStatusProps{
    status: string,
    onClose: () => void;
    id: string
}

const iconColor = (status: string) => {
    return status === OrderStatus.PENDING_PRODUCTION ? C.blue : status === OrderStatus.IN_PRODUCTION ? C.orange : C.green
} 

const labelStatus = (status: string) => {
    return status === OrderStatus.PENDING_PRODUCTION ? "Đơn đóng hàng" : status === OrderStatus.IN_PRODUCTION ? "Đang đóng đơn" : "Đơn hoàn thành"
}

const iconButton = (status: string) => {
    return status === OrderStatus.PENDING_PRODUCTION ? <LockOutlined sx={{ fontSize: 18 }} /> : status === OrderStatus.IN_PRODUCTION ? <>
          <ArrowForwardIos sx={{ fontSize: 18 }} />
          <ArrowForwardIos sx={{ fontSize: 18 }} />
        </> : <Visibility sx={{ fontSize: 18 }} />
}

const labelButton = (status: string) => {
    return status === OrderStatus.PENDING_PRODUCTION ? "Đóng đơn" : status === OrderStatus.IN_PRODUCTION ? "Đóng tiếp đơn" : "Xem chi tiết"
}

const ListProductionOrderByStatus: React.FC<ListProductionOrderByStatusProps> = (props) => {
    const { status, onClose, id } = props;
    const [typeOrder, setTypeOrder] = useState<{ open: boolean, type: string | null, orderId: string | null }>({ open: false, type: null, orderId: null });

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
        setListData,
        setLoading,
        searchTerm
    } = useDataList<IOrder>((params) => getOrdersForProductionEmployeeByStatus(params.id, params), 8, id, status)

    // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
    useWebSocket({
        path: "/ws",
        withToken: false,
        onMessage: (msg) => {
        // BE gửi event 'production_orders:updated' kèm snapshot { data, statusCounts } ở msg.data
        if (msg?.event === "list_order_by_status:updated" && msg.data) {
            fetchData(id, page, rowsPerPage, status);
        }
        // event 'connected' và các event khác: bỏ qua
        },
    });

    // Mở dialog theo key trạng thái + kèm id của đơn được bấm để xem chi tiết
    const handleOpenButton = (type: string, orderId: string) => {
        setTypeOrder({ open: true, type: type, orderId })
    }
    
    const handleCloseButton = (type: string) => {
        setTypeOrder({ open: false, type: type, orderId: null })
    }
    return(
        <Box sx={{ bgcolor: C.bg, minHeight: "100%", p: { xs: 2, sm: 3, md: 4 } }}>
            <NavigateBack
                onBack={onClose}
                title="Quản lý đóng gói"
            />
            <Stack gap={2} mt={1} display='flex' flexDirection={{ xs: 'column', md: 'row' }} justifyContent={{ xs: 'flex-start', md: 'space-between' }}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                    <Box
                        sx={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: iconColor(status),
                        color: "#fff",
                        }}
                    >
                        <ShoppingBagOutlined sx={{ fontSize: 22 }} />
                        
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography noWrap sx={{ color: C.text, fontWeight: 700, fontSize: { xs: 16, sm: 18 } }}>
                            {labelStatus(status)}
                        </Typography>
                        <Typography noWrap sx={{ color: C.textMuted, fontWeight: 700, fontSize: 12 }}>
                            Tất cả đơn ở cột "{labelStatus(status)}" • {total} đơn
                        </Typography>
                    </Box>
                </Stack>
                <SearchTextBox
                    initialValue={searchTerm}
                    onSearch={handleSearch}
                    placeholder="Tìm kiếm theo mã, tên đơn hàng"
                />
            </Stack>
            <Box
            sx={{
                bgcolor: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 3,
                p: { xs: 2, md: 3 },
                mt: 3
            }}
            >
                {/* Bảng (cuộn ngang trên màn nhỏ) */}
                <Box sx={{ overflowX: 'auto' }}>
                    <Table sx={{ minWidth: 820 }}>
                        <TableHead>
                            <TableRow>
                                {['Mã đơn', 'Tên đơn hàng', 'Số lượng SP', 'Tiến độ đóng gói', 'Thao tác'].map(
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
                                    <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: 'nowrap' }}>
                                        {row.code}
                                    </TableCell> 
                                    <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: 'nowrap' }}>
                                        {row.name}
                                    </TableCell>
                                    <TableCell sx={{ color: C.text, borderColor: C.border }}>{row.productQuantity}</TableCell>
                                    <TableCell sx={{ color: C.text, borderColor: C.border, minWidth: 260 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                                            <LinearProgress
                                                variant="determinate"
                                                value={Math.min(Math.max(row.process, 0), 100)}
                                                sx={{
                                                    height: 7,
                                                    width: '100%',
                                                    borderRadius: 999,
                                                    bgcolor: C.track,
                                                    "& .MuiLinearProgress-bar": { bgcolor: C.green, borderRadius: 999 },
                                                }}
                                            />
                                            <Typography sx={{ color: C.green, fontWeight: 700, fontSize: 16, whiteSpace: 'nowrap' }}>
                                                {row.process}%
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell align="center" sx={{ color: C.text, borderColor: C.border }}>
                                        <Stack direction="row" spacing={1} justifyContent="center" sx={{ display: 'inline-flex', width: 'fit-content' }}>
                                            <Button
                                                onClick={() => handleOpenButton(status, row.id)}
                                                startIcon={iconButton(status)}
                                                sx={{
                                                    textTransform: "none",
                                                    fontWeight: 600,
                                                    borderRadius: 2,
                                                    py: 1,
                                                    color: "#fff",
                                                    background: C.btnGradient,
                                                    "&:hover": { background: C.btnGradient, filter: "brightness(1.08)" },
                                                }}
                                            >
                                                {labelButton(status)}
                                            </Button>
                                            {status === OrderStatus.PRODUCTION_COMPLETED && (
                                                <Button
                                                    startIcon={<ArchiveOutlined/>}
                                                    sx={{
                                                        textTransform: "none",
                                                        fontWeight: 600,
                                                        borderRadius: 2,
                                                        py: 1,
                                                        color: "#fff",
                                                        background: C.btnGradient,
                                                        "&:hover": { background: C.btnGradient, filter: "brightness(1)" },
                                                    }}
                                                >
                                                    Lưu trữ
                                                </Button>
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
            {typeOrder.open && typeOrder.type === OrderStatus.PENDING_PRODUCTION && (
                <PendingPackaging
                    open={typeOrder.open}
                    orderId={typeOrder.orderId}
                    onClose={() => handleCloseButton(OrderStatus.PENDING_PRODUCTION)}
                />
            )}
            {typeOrder.open && typeOrder.type === OrderStatus.IN_PRODUCTION && (
                <PendingPackaging
                    open={typeOrder.open}
                    orderId={typeOrder.orderId}
                    onClose={() => handleCloseButton(OrderStatus.IN_PRODUCTION)}
                />
            )}
            {typeOrder.open && typeOrder.type === OrderStatus.PRODUCTION_COMPLETED && (
                <CompletedOrder
                    open={typeOrder.open}
                    orderId={typeOrder.orderId}
                    onClose={() => handleCloseButton(OrderStatus.PRODUCTION_COMPLETED)}
                />
            )}
        </Box>
    )
}

export default ListProductionOrderByStatus;