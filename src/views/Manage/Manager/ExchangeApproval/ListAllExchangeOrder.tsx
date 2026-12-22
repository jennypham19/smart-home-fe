import NavigateBack from "@/components/Back";
import CustomPagination from "@/components/Pagination/CustomPagination";
import { C } from "@/constants/colors";
import { ExchangeOrderStatus } from "@/constants/status";
import { useFetchData } from "@/hooks/useFetchData";
import { getExchangeOrdersWithStatus } from "@/services/order-service";
import { IExchangeOrder } from "@/types/order";
import DateTime from "@/utils/DateTime";
import { GridViewOutlined, LocalShipping, TableRowsOutlined, Visibility } from "@mui/icons-material";
import {
    Box,
    Button,
    Chip,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useEffect, useRef, useState } from "react";
import SearchTextBox from "../../components/SearchTextBox";
import TableActionButton from "../../components/TableActionButton";
import CardExchangeOrder from "./components/CardExchangeOrder";
import IconButton from "@/components/IconButton/IconButton";
import ViewExchangeOrder from "../../ExchangeOrder/components/ViewExchangeOrder";

interface ListAllExchangeOrderProps {
    onBack: () => void;
}

type FilterKey = "all" | "approved" | "rejected";

// Map filter UI -> status gửi xuống BE
const STATUS_PARAM: Record<FilterKey, string> = {
    all: "all",
    approved: ExchangeOrderStatus.MANAGER_APPROVED,
    rejected: ExchangeOrderStatus.MANAGER_REJECTED,
};

// Các trạng thái coi là "bị từ chối"
const REJECTED_STATUSES: string[] = [
    ExchangeOrderStatus.MANAGER_REJECTED,
    ExchangeOrderStatus.REJECTED,
    ExchangeOrderStatus.DELIVERY_FAILED,
];

const statusDisplay = (status: string) => {
    const rejected = REJECTED_STATUSES.includes(status);
    return {
        label: rejected ? "Bị từ chối" : "Đã duyệt",
        color: rejected ? C.red : C.green,
    };
};

const soft = (hex: string, alpha = 0.18) => {
    const h = hex.replace("#", "");
    return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${alpha})`;
};

const StatusChip = ({ status }: { status: string }) => {
    const { label, color } = statusDisplay(status);
    return (
        <Chip
            label={label}
            size="small"
            sx={{ bgcolor: color, color: "#fff", fontWeight: 600, borderRadius: 1.5, height: 26 }}
        />
    );
};

const ListAllExchangeOrder = (props: ListAllExchangeOrderProps) => {
    const { onBack } = props;

    const [viewMode, setViewMode] = useState<"table" | "card">("table");
    const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
    const [counts, setCounts] = useState<Record<FilterKey, number | null>>({ all: null, approved: null, rejected: null });

    const [openView, setOpenView] = useState(false);
    const [openStatusOrder, setOpenStatusOrder] = useState(false);
    const [selected, setSelected] = useState<IExchangeOrder | null>(null);

    // statusRef để fetcher luôn đọc status mới nhất mà không cần tạo lại hook
    const statusRef = useRef<string>("all");

    const {
        listData,
        total,
        page,
        rowsPerPage,
        searchTerm,
        handleSearch,
        handlePageChange,
        fetchData,
        setPage,
    } = useFetchData<IExchangeOrder>(
        (params) => getExchangeOrdersWithStatus({ ...params, status: statusRef.current }),
        6
    );

    // Đổi bộ lọc -> refetch theo status, về trang 1 (bỏ qua lần mount đầu để tránh gọi 2 lần)
    const didMount = useRef(false);
    useEffect(() => {
        statusRef.current = STATUS_PARAM[activeFilter];
        if (!didMount.current) {
            didMount.current = true;
            return;
        }
        setPage(1);
        fetchData(1, rowsPerPage, searchTerm);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeFilter]);

    // Cập nhật số đếm cho chip theo bộ lọc đang xem
    useEffect(() => {
        setCounts((prev) => ({ ...prev, [activeFilter]: total }));
    }, [total, activeFilter]);

    const handleOpenView = (order: IExchangeOrder) => {
        setSelected(order);
        setOpenView(true);
    };

    const filters: { key: FilterKey; label: string }[] = [
        { key: "all", label: "Tất cả" },
        { key: "approved", label: "Đã duyệt" },
        { key: "rejected", label: "Bị từ chối" },
    ];

    return (
        <Box>
            <NavigateBack onBack={onBack} title="Duyệt đơn giao nhận" />

            {/* Tiêu đề */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "flex-end" }}
                spacing={1}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography sx={{ color: C.text, fontSize: { xs: 22, md: 28 }, fontWeight: 700 }}>
                        Đơn hàng đã duyệt
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: C.textMuted }}>
                        Danh sách đầy đủ các đơn đã duyệt / bị từ chối • {total} đơn
                    </Typography>
                </Box>
                <Typography variant="subtitle2" sx={{ color: C.textMuted, whiteSpace: "nowrap" }}>
                    Tổng {counts.all ?? total} đơn
                </Typography>
            </Stack>

            {/* Toolbar: toggle Bảng/Thẻ + search */}
            <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "stretch", md: "center" }}
                spacing={2}
                sx={{ mb: 2 }}
            >
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ bgcolor: C.surface, p: 0.5, borderRadius: 2, border: `1px solid ${C.border}`, width: "fit-content" }}
                >
                    <Button
                        onClick={() => setViewMode("table")}
                        startIcon={<TableRowsOutlined sx={{ fontSize: 18 }} />}
                        sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            color: viewMode === "table" ? "#fff" : C.textMuted,
                            bgcolor: viewMode === "table" ? C.cyan : "transparent",
                            "&:hover": { bgcolor: viewMode === "table" ? C.base : "rgba(255,255,255,0.04)" },
                        }}
                    >
                        Bảng
                    </Button>
                    <Button
                        onClick={() => setViewMode("card")}
                        startIcon={<GridViewOutlined sx={{ fontSize: 18 }} />}
                        sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            color: viewMode === "card" ? "#fff" : C.textMuted,
                            bgcolor: viewMode === "card" ? C.cyan : "transparent",
                            "&:hover": { bgcolor: viewMode === "card" ? C.base : "rgba(255,255,255,0.04)" },
                        }}
                    >
                        Thẻ
                    </Button>
                </Stack>
                <SearchTextBox initialValue={searchTerm} onSearch={handleSearch} placeholder="Tìm kiếm nội dung..." />
            </Stack>

            {/* Filter chips */}
            <Stack direction="row" spacing={1.5} sx={{ mb: 2, overflowX: "auto", pb: 0.5 }}>
                {filters.map((f) => {
                    const active = activeFilter === f.key;
                    const count = counts[f.key];
                    return (
                        <Button
                            key={f.key}
                            onClick={() => setActiveFilter(f.key)}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 2,
                                px: 2,
                                flexShrink: 0,
                                color: active ? "#fff" : C.text,
                                bgcolor: active ? C.cyan : C.surface,
                                border: `1px solid ${active ? C.cyan : C.border}`,
                                "&:hover": { bgcolor: active ? C.base : "rgba(255,255,255,0.04)" },
                            }}
                        >
                            {f.label}
                            <Box
                                component="span"
                                sx={{
                                    ml: 1,
                                    px: 1,
                                    borderRadius: 999,
                                    fontSize: 12,
                                    bgcolor: active ? "rgba(255,255,255,0.25)" : soft(C.textMuted, 0.15),
                                    color: active ? "#fff" : C.textMuted,
                                }}
                            >
                                {count ?? "–"}
                            </Box>
                        </Button>
                    );
                })}
            </Stack>

            {/* ------------------- Bảng ------------------- */}
            {viewMode === "table" && (
                <Box sx={{ bgcolor: C.surface, border: `1px solid ${C.border}`, borderRadius: 3, overflow: "hidden" }}>
                    <Box sx={{ overflowX: "auto" }}>
                        <Table sx={{ minWidth: 980 }}>
                            <TableHead>
                                <TableRow sx={{ bgcolor: "rgba(255,255,255,0.03)" }}>
                                    {["Mã GN", "Khách hàng", "Từ SX", "Số sản phẩm", "ĐVVC", "Người duyệt", "Ngày xử lý", "Trạng thái", ""].map((h, i) => (
                                        <TableCell key={i} sx={{ color: C.textMuted, fontWeight: 700, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {h}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {listData.map((row) => (
                                    <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(255,255,255,0.03)" } }}>
                                        <TableCell sx={{ color: C.text, fontWeight: 700, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {row.deliveryOrderCode}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {row.recipient?.fullName}
                                        </TableCell>
                                        <TableCell sx={{ color: C.textMuted, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {row.order?.code}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {row.order?.productQuantity} loại, {row.order?.products?.length} sản phẩm
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {row.shippingCarrier}
                                        </TableCell>
                                        <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {(row as any).approvedBy?.fullName ?? row.order?.approvedBy?.fullName ?? "—"}
                                        </TableCell>
                                        <TableCell sx={{ color: C.textMuted, borderColor: C.border, whiteSpace: "nowrap" }}>
                                            {DateTime.FormatDate(row.updatedAt)}
                                        </TableCell>
                                        <TableCell sx={{ borderColor: C.border }}>
                                            <StatusChip status={row.deliveryStatus} />
                                        </TableCell>
                                        <TableCell align="center" sx={{ borderColor: C.border, display: 'flex', gap: 1 }}>
                                            <TableActionButton
                                                toolTip="Xem chi tiết"
                                                onHandleOpenButton={() => handleOpenView(row)}
                                                icon={<Visibility fontSize="small" />}
                                            />
                                            {row.deliveryStatus !== ExchangeOrderStatus.MANAGER_REJECTED && (
                                                <TableActionButton
                                                    toolTip="Xem trạng thái giao hàng"
                                                    onHandleOpenButton={() => { setSelected(row), setOpenStatusOrder(true)}}
                                                    icon={<LocalShipping fontSize="small"/>}
                                                />
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {listData.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={9} align="center" sx={{ color: C.textMuted, borderColor: C.border, py: 4 }}>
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
                        <Grid key={order.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                            <CardExchangeOrder exchangeOrder={order}>
                                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: "100%" }}>
                                    <StatusChip status={order.deliveryStatus} />
                                    <IconButton
                                        tooltip="Xem chi tiết"
                                        handleFunt={() => handleOpenView(order)}
                                        icon={<Visibility sx={{ color: C.text }} />}
                                        border={`1px solid ${C.border}`}
                                        width={36}
                                        height={36}
                                    />
                                </Stack>
                            </CardExchangeOrder>
                        </Grid>
                    ))}
                    {listData.length === 0 && (
                        <Grid size={{ xs: 12 }}>
                            <Typography sx={{ color: C.textMuted, textAlign: "center", py: 4 }}>Không có đơn nào</Typography>
                        </Grid>
                    )}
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
                        : `Hiển thị ${Math.min(rowsPerPage, total - (page - 1) * rowsPerPage)} / ${total} đơn`}
                </Typography>
                <CustomPagination page={page} count={total} rowsPerPage={rowsPerPage} onPageChange={handlePageChange} />
            </Stack>

            {openView && selected && (
                <ViewExchangeOrder open={openView} exchangeOrder={selected} onClose={() => setOpenView(false)} />
            )}
        </Box>
    );
};

export default ListAllExchangeOrder;
