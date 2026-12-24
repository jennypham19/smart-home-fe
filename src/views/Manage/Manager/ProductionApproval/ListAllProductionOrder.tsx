import NavigateBack from "@/components/Back";
import { C } from "@/constants/colors";
import { ApprovedStatus } from "@/constants/status";
import { useFetchData } from "@/hooks/useFetchData";
import { getOrdersWithStatus } from "@/services/order-service";
import { ApprovedPayload, IOrder } from "@/types/order";
import { GridViewOutlined, TableRowsOutlined, Visibility } from "@mui/icons-material";
import { Box, Button, Chip, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import SearchTextBox from "../../components/SearchTextBox";
import Grid from "@mui/material/Grid2";
import DateTime from "@/utils/DateTime";
import { getApprovedStatusColor, getApprovedStatusLabel, getOrderStatusColor, getOrderStatusLabel, getRoleLabel } from "@/utils/labelEntoVni";
import CustomPagination from "@/components/Pagination/CustomPagination";
import ProductionOrderCard from "./components/ProductionOrderCard";
import TableActionButton from "../../components/TableActionButton";
import CompletedOrder from "../../ProductionEmployee/components/CompletedOrder";
import ApprovedOrdersPage from "../components/ApprovedOrdersPage";

interface ListAllProductionOrderProps{
    onBack: () => void;
    type: string
}

export type FilterKey = "all" | "approved" | "rejected";

// Map filter UI -> status gửi xuống BE
const STATUS_PARAM: Record<FilterKey, string> = {
    all: 'all',
    approved: ApprovedStatus.APPROVED,
    rejected: ApprovedStatus.REJECTED
}

const ListAllProductionOrder: React.FC<ListAllProductionOrderProps> = (props) => {
    const { onBack, type } = props;

    const [viewMode, setViewMode] = useState<"table" | "card">("table");
    const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
    const [counts, setCounts] = useState<Record<FilterKey, number | null>>({ all: null, approved: null, rejected: null })
    
    const [openView, setOpenView] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

    // statusRef để fetcher luôn đọc status mới nhất mà không cần tạo lại hook
    const statusRef = useRef<string>('all');

    const {
        listData,
        total,
        page,
        rowsPerPage,
        searchTerm,
        handlePageChange,
        handleSearch,
        fetchData,
        setPage
    } = useFetchData<IOrder>(
        (params) => getOrdersWithStatus({ ...params, status: statusRef.current }),
        6
    )

    // Đổi bộ lọc: cập nhật status rồi refetch NGAY trong handler (không dùng effect
    // để tránh bị StrictMode gọi 2 lần). Lúc mount chỉ còn hook tự fetch.
    const handleFilter = (key: FilterKey) => {
        if (key === activeFilter) return;
        statusRef.current = STATUS_PARAM[key];
        setActiveFilter(key);
        if (page !== 1) {
            // đổi page -> hook tự refetch (đã đọc statusRef mới)
            setPage(1);
        } else {
            // đang ở trang 1 -> refetch thủ công 1 lần
            fetchData(1, rowsPerPage, searchTerm);
        }
    };

    // Cập nhật số đếm cho chip theo bộ lọc đang xem
    useEffect(() => {
        setCounts((prev) => ({ ...prev, [activeFilter]: total }))
    }, [total, activeFilter])

    const filters: { key: FilterKey; label: string }[] = [
        { key: "all", label: "Tất cả" },
        { key: "approved", label: "Đã duyệt" },
        { key: "rejected", label: "Bị từ chối" },
    ];

    const handleOpenView = (order: IOrder) => {
        setSelectedOrder(order);
        setOpenView(true);
    };
    return(
        <Box>
            <NavigateBack onBack={onBack} title="Duyệt đơn sản xuất" />

            <ApprovedOrdersPage
                total={total}
                counts={counts}
                viewMode={viewMode}
                onHandleViewMode={setViewMode}
                searchTerm={searchTerm}
                onSearch={handleSearch}
                activeFilter={activeFilter}
                filters={filters}
                handleFilter={handleFilter}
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
                                    {["Mã đơn", "Tên đơn hàng", "NV sale tạo", "Số sản phẩm", "Ngày xử lý", "Trạng thái", "Trạng thái duyệt", ""].map((h,i) => (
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
                                            {row.approvedStatus === ApprovedStatus.APPROVED ? DateTime.FormatDate(row.approvedDate) : DateTime.FormatDate(row.rejectedDate)}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            <Chip
                                                label={getOrderStatusLabel(row.status)}
                                                color={getOrderStatusColor(row.status).color}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap"}}>
                                            <Chip
                                                label={getApprovedStatusLabel(row.approvedStatus)}
                                                color={getApprovedStatusColor(row.approvedStatus).color}
                                            />
                                        </TableCell>
                                        <TableCell align="center" sx={{ borderColor: C.border, display: 'flex', gap: 1 }}>
                                            <TableActionButton
                                                toolTip="Xem chi tiết"
                                                onHandleOpenButton={() => handleOpenView(row)}
                                                icon={<Visibility fontSize="small" />}
                                            />
                                        </TableCell>
                                    </TableRow>
                                )
                                })}
                                {listData.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center" sx={{ color: C.textMuted, borderColor: C.border, py: 4 }}>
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
                                order={order} onHandle={() => {}} 
                                title={`Duyệt bởi ${getRoleLabel(order.approvedBy.role)} ${order.approvedBy.fullName} - ${DateTime.FormatDate(order.updatedAt)}`}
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
        </Box>
    )
}

export default ListAllProductionOrder;