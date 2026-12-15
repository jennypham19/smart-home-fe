import Backdrop from "@/components/Backdrop"
import CustomPagination from "@/components/Pagination/CustomPagination"
import { C } from "@/constants/colors"
import { useFetchData } from "@/hooks/useFetchData"
import { getArchiveOrder } from "@/services/order-service"
import { IArchiveOrder } from "@/types/order"
import DateTime from "@/utils/DateTime"
import { NewReleases, Search } from "@mui/icons-material"
import { Alert, Box, InputBase, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material"
import SearchTextBox from "../components/SearchTextBox"

const ArchiveOrdersSale = () => {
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
    } = useFetchData<IArchiveOrder>((params) => getArchiveOrder(params), 5)
    return(
        <Box sx={{ bgcolor: C.bg, minHeight: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
            {loading && <Backdrop open={loading} />}
            {!loading && error && (
                <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>
            )}
            {!loading && !error && (
                <>
                    <Stack direction='column' mb={{ xs: 2, md: 0 }}>
                        <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700, mb: 2 }}>
                            Đơn lưu trữ
                        </Typography>
                        <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{total} đơn hàng đã lưu trữ</Typography> 
                    </Stack>
                    <Paper sx={{ display: 'flex', flexDirection: 'row', gap: 1, bgcolor: C.surface, my: 2, p: 2, borderRadius: 2, border: `1px solid ${C.cyan}`}}>
                        <NewReleases sx={{ color: C.textMuted }}/>
                        <Typography sx={{ fontSize: 14, color: C.text }}>Đơn lưu trữ không hiển thị ở Đơn sản xuất và Đơn giao nhận</Typography>
                    </Paper>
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
                            justifyContent="end"
                            spacing={2}
                            sx={{ mb: 2 }}
                        >
                        {/* <Stack direction="row" spacing={1.5} sx={{ overflowX: 'auto', pb: { xs: 1, md: 0 } }}>
                            <FilterChip
                            icon={<FilterList sx={{ fontSize: 18 }} />}
                            label="Bộ lọc"
                            active={activeTableFilter === 'filter'}
                            onClick={() => setActiveTableFilter('filter')}
                            />
                            <FilterChip
                            icon={<HighlightOff sx={{ fontSize: 18 }} />}
                            label="Đơn chưa duyệt"
                            active={activeTableFilter === 'pending'}
                            onClick={() => setActiveTableFilter('pending')}
                            />
                            <FilterChip
                            icon={<TaskAltOutlined sx={{ fontSize: 18 }} />}
                            label="Đơn đã duyệt"
                            active={activeTableFilter === 'approved'}
                            onClick={() => setActiveTableFilter('approved')}
                            />
                        </Stack> */}
                            <SearchTextBox
                                initialValue={searchTerm}
                                onSearch={handleSearch}
                                placeholder="Tìm kiếm theo mã đơn, tên đơn hàng"
                            />
                        </Stack> 
                        {/* Bảng (cuộn ngang trên màn nhỏ) */}
                        <Box sx={{ overflowX: 'auto' }}>
                            <Table sx={{ minWidth: 820 }}>
                                <TableHead>
                                    <TableRow>
                                        {['Mã đơn', "Tên đơn hàng", "Số lượng SP", "Ngày lưu trữ", "Người lưu trữ", "Lý do lưu trữ", "Loại đơn hàng"].map(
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
                                            )
                                        )}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {listData.map((row) => {
                                        const type = row.type === "production_order" ? "Đơn sản xuất" : "Đơn giao nhận"
                                        return (
                                            <TableRow key={row.order.code} hover sx={{ m: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                                                <TableCell sx={{ p: 2, color: C.text, borderColor: C.border, whiteSpace: 'nowrap' }}>
                                                    {row.order.code}
                                                </TableCell>
                                                <TableCell sx={{ color: C.text, borderColor: C.border, whiteSpace: 'nowrap' }}>
                                                    {row.order.name}
                                                </TableCell>
                                                <TableCell sx={{ color: C.text, borderColor: C.border }}>{row.order.productQuantity}</TableCell>
                                                <TableCell sx={{ color: C.text, borderColor: C.border }}>{DateTime.FormatDate(row.archivedDate)}</TableCell>
                                                <TableCell sx={{ color: C.text, borderColor: C.border }}>{row.archiveBy.fullName}</TableCell>
                                                <TableCell sx={{ color: C.text, borderColor: C.border }}>{row.archivedReason}</TableCell>
                                                <TableCell sx={{ color: C.text, borderColor: C.border }}>{type}</TableCell>
                                            </TableRow>
                                        )
                                    })}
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
                </>
            )}
        </Box>
    )
}

export default ArchiveOrdersSale;