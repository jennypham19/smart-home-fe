import { ReactNode } from 'react';
import { Box, Button, Chip, Stack, Tooltip, Typography } from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
    Add,
    AccessTime,
    ArrowForward,
    BarChart,
    CheckCircleOutline,
    Inventory2Outlined,
    LocalShippingOutlined,
    NearMe,
    Replay,
    WarningAmber,
    WidgetsOutlined,
} from '@mui/icons-material';

import { C, soft } from '@/constants/colors';
import CardDataDashboard from './components/CardDataDashboard';
import { getExchangeOrderStatusColor, getExchangeOrderStatusLabel, getOrderStatusColor, getOrderStatusLabel } from '@/utils/labelEntoVni';
import { ExchangeOrderStatus, OrderStatus } from '@/constants/status';
import useBreakpoints from '@/hooks/useBreakpoint';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Link "Xem tất cả →"
const SeeAll = ({ onClick, md }: { onClick?: () => void, md: any }) => (
    <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        onClick={onClick}
        sx={{ cursor: 'pointer', color: C.cyan, '&:hover': { opacity: 0.85 } }}
    >
        {!md && (<Typography sx={{ fontSize: 14, color: 'inherit' }}>Xem tất cả</Typography>)}
        {!md ? 
            (<ArrowForward sx={{ fontSize: 16 }} />) 
            : 
            (<Tooltip title="Xem chi tiết"><ArrowForward sx={{ fontSize: 16 }}/></Tooltip>)
        }
    </Stack>
);

// Chip trạng thái dạng pill mờ
const StatusChip = ({ label, color, colorText }: { label: string; color: any, colorText?: any }) => (
    <Chip
        label={label}
        color={color}
        size="small"
        sx={{
            // bgcolor: soft(color, 0.18),
            color: colorText,
            fontWeight: 600,
            fontSize: 13,
            borderRadius: 999,
            height: 26,
        }}
    />
);

// Khung card chung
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

// Thanh phân đoạn nhiều màu dưới số liệu
const SegmentBar = ({ segments }: { segments: { flex: number; color: string }[] }) => (
    <Stack direction="row" spacing={0.5} sx={{ width: '100%' }}>
        {segments.map((s, i) => (
            <Box
                key={i}
                sx={{ flex: s.flex, height: 6, borderRadius: 999, bgcolor: s.color }}
            />
        ))}
    </Stack>
);

/* ------------------------------------------------------------------ */
/* Dữ liệu mẫu                                                         */
/* ------------------------------------------------------------------ */

const stats = [
    {
        label: 'Đơn sản xuất',
        value: 4,
        icon: <BarChart />,
        color: C.blue,
        caption: '3 chờ sản xuất · 1 đã sản xuất',
        segments: [
            { flex: 3, color: C.orange },
            { flex: 1, color: C.green },
        ],
    },
    {
        label: 'Đơn giao nhận',
        value: 12,
        icon: <LocalShippingOutlined />,
        color: C.orange,
        caption: '1 chờ phê duyệt · 1 giao thất bại',
        segments: [
            { flex: 8, color: C.green },
            { flex: 1, color: C.yellow },
            { flex: 1, color: C.red },
        ],
    },
    {
        label: 'Đơn lưu trữ',
        value: 2,
        icon: <Inventory2Outlined />,
        color: C.textMuted,
        caption: 'Lưu trữ gần nhất 20/11/2026',
        segments: [{ flex: 1, color: C.track }],
    },
    {
        label: 'Sản phẩm',
        value: 24,
        icon: <WidgetsOutlined />,
        color: C.green,
        caption: '3 sắp hết hàng',
        segments: [
            { flex: 5, color: C.green },
            { flex: 1, color: C.red },
        ],
    },
];

const tasks = [
    {
        icon: <CheckCircleOutline />,
        color: C.green,
        title: 'DH-0007 · Đơn hàng 01',
        subtitle: 'Đã sản xuất 100%, chưa có đơn giao nhận',
        actions: 'produce',
    },
    {
        icon: <AccessTime />,
        color: C.yellow,
        title: 'GN-0001 · Đơn hàng 01',
        subtitle: 'Đang chờ phê duyệt từ 10:45',
        actions: 'detail',
    },
    {
        icon: <WarningAmber />,
        color: C.red,
        title: '3 sản phẩm sắp hết hàng',
        subtitle: 'Công tắc ATHENA 6 nút còn 12',
        actions: 'product',
    },
];

const recentProduction = [
    { code: 'DH-0009', name: 'Đơn hàng 03', percent: 0, status: 'pending_production', color: C.yellow },
    { code: 'DH-0008', name: 'Đơn hàng 02', percent: 0, status: 'pending_production', color: C.yellow },
    { code: 'DH-0007', name: 'Đơn hàng 01', percent: 100, status: 'production_completed', color: C.green },
];

const recentExchange = [
    { code: 'GN-0001', name: 'Lê Thị Mai', sub: 'Viettel Post · giao 23/11/2026', status: 'pending_approval', color: C.yellow },
    { code: 'GN-0000', name: 'Phạm Văn Long', sub: 'GHN · giao 18/11/2026', status: 'delivered', color: C.green },
    { code: 'GN-0002', name: 'Đỗ Thu Hà', sub: 'GHN · giao 15/11/2026', status: 'delivery_failed', color: C.red },
];

const recentArchive = [
    { code: 'DH-0005 · Đơn hàng 00', sub: 'Lưu trữ 12/11/2026' },
    { code: 'DH-0004 · Đơn hàng 0', sub: 'Lưu trữ 05/11/2026' },
];

const lowStock = [
    { name: 'Công tắc ATHENA 6 nút', sku: 'SKU 023568 · Fuji', left: 'Còn 12', color: C.red },
    { name: 'Camera FPT SE2S', sku: 'SKU 018204', left: 'Còn 20', color: C.yellow },
];

/* ================================================================== */
const DashboardApplicationEmployee = () => {
    const md = useBreakpoints('md')
    return (
        <Box sx={{ bgcolor: C.bg, minHeight: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
            {/* ------------------- Header ------------------- */}
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'flex-start' }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography sx={{ color: C.text, fontSize: { xs: 24, md: 30 }, fontWeight: 700 }}>
                        Tổng quan
                    </Typography>
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Thứ Hai, 23/11/2026</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: 2,
                        bgcolor: C.cyan,
                        color: C.text,
                        px: 2.5,
                        '&:hover': { bgcolor: C.base },
                    }}
                >
                    Tạo đơn hàng mới
                </Button>
            </Stack>

            {/* ------------------- Stat cards ------------------- */}
            <Grid container spacing={{ xs: 2, md: 2.5 }} sx={{ mb: 3 }}>
                {stats.map((s) => (
                    <Grid key={s.label} size={{ xs: 6, sm: 6, lg: 3 }}>
                        <Card>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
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
                                <SeeAll md={md} />
                            </Stack>
                            <Typography sx={{ color: C.textMuted, fontSize: 14 }}>{s.label}</Typography>
                            <Typography sx={{ color: C.text, fontSize: 34, fontWeight: 700, lineHeight: 1.2, mb: 1.5 }}>
                                {s.value}
                            </Typography>
                            <SegmentBar segments={s.segments} />
                            <Typography sx={{ color: C.textMuted, fontSize: 13, mt: 1 }}>{s.caption}</Typography>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* ------------------- Cần xử lý ------------------- */}
            <Card sx={{ mb: 3, borderColor: soft(C.cyan, 0.25) }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <Typography sx={{ color: C.text, fontSize: 18, fontWeight: 700 }}>Cần xử lý</Typography>
                    <Chip
                        label="3"
                        size="small"
                        sx={{ bgcolor: soft(C.yellow, 0.2), color: C.yellow, fontWeight: 700, height: 22 }}
                    />
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Việc đang chờ bạn</Typography>
                </Stack>

                <Stack direction='column' divider={<Box sx={{ height: 1, bgcolor: C.border }} />} spacing={0}>
                    {tasks.map((t, i) => (
                        <Stack
                            key={i}
                            direction={{ xs: 'column', sm: 'row' }}
                            justifyContent="space-between"
                            alignItems={{ xs: 'flex-start', sm: 'center' }}
                            spacing={1.5}
                            sx={{ py: 1.75 }}
                        >
                            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                                <Box
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        flexShrink: 0,
                                        borderRadius: 2,
                                        bgcolor: soft(t.color, 0.15),
                                        color: t.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {t.icon}
                                </Box>
                                <Box sx={{ minWidth: 0 }}>
                                    <Typography sx={{ color: C.text, fontSize: 15, fontWeight: 600 }}>{t.title}</Typography>
                                    <Typography sx={{ color: C.textMuted, fontSize: 13 }}>{t.subtitle}</Typography>
                                </Box>
                            </Stack>

                            <Stack
                                direction="row"
                                spacing={1}
                                sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}
                                justifyContent={{ xs: 'flex-start', sm: 'flex-end' }}
                            >
                                {t.actions === 'produce' && (
                                    <>
                                        <Button
                                            variant="contained"
                                            startIcon={<NearMe />}
                                            sx={{
                                                textTransform: 'none',
                                                fontWeight: 600,
                                                borderRadius: 2,
                                                bgcolor: C.cyan,
                                                color: C.text,
                                                '&:hover': { bgcolor: C.base },
                                                width: { xs: '100%', md: 'auto'}
                                            }}
                                        >
                                            Nhập thông tin
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            startIcon={<Inventory2Outlined />}
                                            sx={{ textTransform: 'none', borderRadius: 2, color: C.textMuted, borderColor: C.border, width: { xs: '100%', md: 'auto'} }}
                                        >
                                            Lưu trữ
                                        </Button>
                                    </>
                                )}
                                {t.actions === 'detail' && (
                                    <Button
                                        variant="outlined"
                                        sx={{ textTransform: 'none', borderRadius: 2, color: C.text, borderColor: C.border, width: { xs: '100%', md: 'auto'} }}
                                    >
                                        Xem chi tiết
                                    </Button>
                                )}
                                {t.actions === 'product' && (
                                    <Button
                                        variant="outlined"
                                        sx={{ textTransform: 'none', borderRadius: 2, color: C.text, borderColor: C.border, width: { xs: '100%', md: 'auto'} }}
                                    >
                                        Xem sản phẩm
                                    </Button>
                                )}
                            </Stack>
                        </Stack>
                    ))}
                </Stack>
            </Card>

            {/* ------------------- Section cards ------------------- */}
            <Grid container spacing={{ xs: 2, md: 2.5 }}>
                {/* Đơn sản xuất gần đây */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <CardDataDashboard
                    onClick={() => {}}
                    title='Đơn sản xuất gần đây'
                  >
                    {recentProduction.map((o) => {
                        const colorText = (o.status === OrderStatus.PENDING_PRODUCTION || o.status === OrderStatus.PENDING_MANAGER_APPROVAL) ? '#000' : '#fff'
                        return(
                            <>
                                {md ? (
                                    <ProductionOrderCardMdDown order={o} colorText={colorText}/>
                                ) : (
                                    <Stack key={o.code} direction='row' alignItems='center' spacing={2}>
                                        <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 700, width: 70, flexShrink: 0 }}>
                                            {o.code}
                                        </Typography>
                                        <Typography sx={{ color: C.textMuted, fontSize: 14, width: 90, flexShrink: 0 }} noWrap>
                                            {o.name}
                                        </Typography>
                                        <Box sx={{ flex: 1, minWidth: 40, height: 6, borderRadius: 999, bgcolor: C.track, overflow: 'hidden'}}>
                                            <Box sx={{ width: `${o.percent}%`, height: '100%', bgcolor: o.color }}/>
                                        </Box>
                                        <Typography sx={{ color: C.textMuted, fontSize: 13, width: 40, textAlign: 'right', flexShrink: 0 }}>
                                            {o.percent}%
                                        </Typography>
                                        <Box sx={{ flexShrink: 0 }}>
                                            <StatusChip label={getOrderStatusLabel(o.status)} color={getOrderStatusColor(o.status).color} colorText={colorText} />
                                        </Box>
                                    </Stack>
                                )}
                            </>
                        )
                    })}
                  </CardDataDashboard>
                </Grid>

                {/* Đơn giao nhận gần đây */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <CardDataDashboard title='Đơn giao nhận gần đây' onClick={() => {}}>
                        <Stack direction='column' spacing={2}>
                            {recentExchange.map((o) => {
                              const colorText = (o.status === ExchangeOrderStatus.PENDING_APPROVAL || o.status === ExchangeOrderStatus.AWAITING_PICKUP) ? '#000' : '#fff'
                              return (
                                <>
                                    {md ? (
                                        <ExchangeOrderCardMdDown exchangeOrder={o} colorText={colorText}/>
                                    ) : (
                                        <Stack key={o.code} direction="row" alignItems="center" spacing={2}>
                                            <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 700, width: 70, flexShrink: 0 }}>
                                                {o.code}
                                            </Typography>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 600 }} noWrap>{o.name}</Typography>
                                                <Typography sx={{ color: C.textMuted, fontSize: 13 }} noWrap>{o.sub}</Typography>
                                            </Box>
                                            <Box sx={{ flexShrink: 0 }}>
                                                <StatusChip colorText={colorText} label={getExchangeOrderStatusLabel(o.status)} color={getExchangeOrderStatusColor(o.status).color} />
                                            </Box>
                                        </Stack>
                                    )}
                                </>
                              )
                            })}
                        </Stack>
                    </CardDataDashboard>
                </Grid>

                {/* Đơn lưu trữ gần đây */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <CardDataDashboard title='Đơn lưu trữ gần đây' onClick={() => {}}>
                        <Stack direction='column' spacing={1.5}>
                            {recentArchive.map((o) => (
                                <Stack key={o.code} direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 600 }} noWrap>{o.code}</Typography>
                                        <Typography sx={{ color: C.textMuted, fontSize: 13 }} noWrap>{o.sub}</Typography>
                                    </Box>
                                    <Button
                                        variant="outlined"
                                        startIcon={<Replay sx={{ transform: 'scaleX(-1)' }} />}
                                        sx={{ textTransform: 'none', borderRadius: 2, color: C.text, borderColor: C.border, flexShrink: 0 }}
                                    >
                                        Khôi phục
                                    </Button>
                                </Stack>
                            ))}
                        </Stack>
                    </CardDataDashboard>
                </Grid>

                {/* Sản phẩm sắp hết hàng */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <CardDataDashboard title='Sản phẩm sắp hết hàng' onClick={() => {}}>
                        <Stack direction='column' spacing={1.5}>
                            {lowStock.map((p) => (
                                <Stack key={p.sku} direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 600 }} noWrap>{p.name}</Typography>
                                        <Typography sx={{ color: C.textMuted, fontSize: 13 }} noWrap>{p.sku}</Typography>
                                    </Box>
                                    <Box sx={{ flexShrink: 0 }}>
                                        <StatusChip label={p.left} colorText={p.color} color='default' />
                                    </Box>
                                </Stack>
                            ))}
                        </Stack>
                    </CardDataDashboard>
                </Grid>
            </Grid>
        </Box>
    );
};

export default DashboardApplicationEmployee;

const ProductionOrderCardMdDown = ({ order, colorText }: { order: {
    code: string;
    name: string;
    percent: number;
    status: string;
    color: string;
}, colorText: any }) => {
    return(
        <Stack direction='column' gap={1}>
            <Stack display='flex' justifyContent='space-between'>
                <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 700 }}>
                    {order.code} · {order.name}
                </Typography>
                <Box sx={{ flexShrink: 0 }}>
                    <StatusChip label={getOrderStatusLabel(order.status)} color={getOrderStatusColor(order.status).color} colorText={colorText} />
                </Box>
            </Stack>
            <Stack direction='row' alignItems='center' spacing={2}>
                <Box sx={{ flex: 1, height: 6, borderRadius: 999, bgcolor: C.track, overflow: 'hidden' }}>
                    <Box sx={{ width: `${order.percent}%`, height: '100%', bgcolor: order.color }}/>
                </Box>
                <Typography sx={{ color: C.textMuted, fontSize: 13, width: 40, textAlign: 'right' }}>
                    {order.percent}%
                </Typography>   
            </Stack>
        </Stack>
    )
}

const ExchangeOrderCardMdDown = ({ exchangeOrder, colorText } : { exchangeOrder: {
    code: string;
    name: string;
    sub: string;
    status: string;
    color: string;
}, colorText: any }) => {
    return(
        <Stack display='flex' justifyContent='space-between'>
            <Stack direction='column'>
                <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 700 }}>
                    {exchangeOrder.code} · {exchangeOrder.name}
                </Typography>
                <Typography sx={{ color: C.textMuted, fontSize: 13 }}>{exchangeOrder.sub}</Typography>
            </Stack>
            <Box sx={{ flexShrink: 0 }}>
                <StatusChip label={getExchangeOrderStatusLabel(exchangeOrder.status)} color={getExchangeOrderStatusColor(exchangeOrder.status).color} colorText={colorText} />
            </Box>
        </Stack>
    )
}