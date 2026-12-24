import { C } from "@/constants/colors";
import { GridViewOutlined, TableRowsOutlined } from "@mui/icons-material";
import { Box, Button, Stack, Typography } from "@mui/material";
import SearchTextBox from "../../components/SearchTextBox";
import { FilterKey } from "../ProductionApproval/ListAllProductionOrder";
import { ApprovedStatus } from "@/constants/status";

interface ApprovedOrdersPageProps{
    total: number
    counts?: {
        all: number | null,
        approved: number| null,
        rejected: number | null
    },
    viewMode: string,
    onHandleViewMode: (item: any) => void;
    searchTerm: string,
    onSearch: (item: string) => void,
    activeFilter?: FilterKey,
    filters?: { key: FilterKey; label: string }[] ,
    handleFilter?: (key: FilterKey) => void,
    type: string
}

const soft = (hex: string, alpha = 0.18) => {
    const h = hex.replace("#", "");
    return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${alpha})`;
};

const ApprovedOrdersPage = (props: ApprovedOrdersPageProps) => {
    const { total, counts , viewMode, onHandleViewMode, searchTerm, onSearch, activeFilter, filters, handleFilter, type } = props;
    const handleChange = (newValue: string) => {
        onHandleViewMode(newValue as any);
    }
    return(
        <Box>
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
                        {type === ApprovedStatus.APPROVED ? "Đơn hàng đã duyệt" : "Đơn hàng chờ duyệt"}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ color: C.textMuted }}>
                        {type === ApprovedStatus.APPROVED ? "Danh sách đầy đủ các đơn đã duyệt / bị từ chối" : "Danh sách đầy đủ, chọn Bảng hoặc Thẻ"} • {total} đơn
                    </Typography>                   
                </Box>
                <Typography variant="subtitle2" sx={{ color: C.textMuted, whiteSpace: "nowrap" }}>
                    Tổng {counts?.all ?? total} đơn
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
                        onClick={() => handleChange('table')}
                        startIcon={<TableRowsOutlined sx={{ fontSize: 18 }}/>}
                        sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            color: viewMode === "table" ? "#fff" : C.textMuted,
                            bgcolor: viewMode === "table" ? C.cyan : "transparent",
                            "&:hover": { bgcolor: viewMode === "table" ? C.base : "rgba(255,255,255,0.04)"}
                        }}
                    >
                        Bảng
                    </Button>
                    <Button
                        onClick={() => handleChange('card')}
                        startIcon={<GridViewOutlined sx={{ fontSize: 18 }}/>}
                        sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            color: viewMode === "card" ? "#fff" : C.textMuted,
                            bgcolor: viewMode === "card" ? C.cyan : "transparent",
                            "&:hover": { bgcolor: viewMode === "card" ? C.base : "rgba(255,255,255,0.04)"}
                        }}
                    >
                        Thẻ
                    </Button>
                </Stack>
                <SearchTextBox initialValue={searchTerm} onSearch={onSearch} placeholder="Tìm kiếm nội dung..."/>
            </Stack>

            {/* Filter chips */}
            {type === ApprovedStatus.APPROVED && (
                <Stack direction="row" spacing={1.5} sx={{ mb: 2, overflowX: "auto", pb: 0.5 }}>
                    {filters && filters.map((f) => {
                        const active = activeFilter === f.key;
                        const count = counts && counts[f.key];
                        return(
                            <Button
                                key={f.key}
                                onClick={() => handleFilter && handleFilter(f.key)}
                                sx={{
                                    textTransform: "none",
                                    fontWeight: 600,
                                    borderRadius: 2,
                                    px: 2,
                                    flexShrink: 0,
                                    color: active ? "#fff" : C.text,
                                    bgcolor: active ? C.cyan : C.surface,
                                    border: `1px solid ${active ? C.cyan : C.border}`,
                                    "&:hover": { bgcolor: active ? C.base : "rgba(255,255,255,0.04)"}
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
                                    {count ?? "-"}
                                </Box>
                            </Button>
                        )
                    })}
                </Stack>
            )}
        </Box>
    )
}

export default ApprovedOrdersPage;