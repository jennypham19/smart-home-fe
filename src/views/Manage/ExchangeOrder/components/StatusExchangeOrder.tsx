import DialogComponent from "@/components/DialogComponent";
import { C } from "@/constants/colors";
import { EXCHANGE_ORDER_STATUS_LABEL, ExchangeOrderStatus } from "@/constants/status";
import { IExchangeOrder } from "@/types/order";
import DateTime from "@/utils/DateTime";
import { getExchangeOrderStatusColor, getExchangeOrderStatusLabel } from "@/utils/labelEntoVni";
import { Cancel, Check } from "@mui/icons-material";
import { Box, Chip, Stack, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";

interface StatusExchangeOrderProps {
    open: boolean;
    onClose: () => void;
    exchangeOrder: IExchangeOrder;
}

// 5 bước hiển thị trên stepper (mốc cuối đổi nhãn theo trạng thái)
const STEPS = ["Đã duyệt", "Chờ lấy hàng", "Đã lấy hàng", "Đang giao", "Giao thành công"];

// Index node đã "đạt tới" (0-based) theo trạng thái
const REACHED_INDEX_BY_STATUS: Record<string, number> = {
    [ExchangeOrderStatus.MANAGER_APPROVED]: 0,
    [ExchangeOrderStatus.AWAITING_PICKUP]: 1,
    [ExchangeOrderStatus.PICKED_UP]: 2,
    [ExchangeOrderStatus.OUT_OF_DELIVERY]: 3,
    [ExchangeOrderStatus.DELIVERED]: 4,
    [ExchangeOrderStatus.DELIVERY_FAILED]: 4,
    [ExchangeOrderStatus.CANCELLED]: 0,
    [ExchangeOrderStatus.REJECTED]: 0,
    [ExchangeOrderStatus.MANAGER_REJECTED]: 0,
};

// 1 ô thông tin ở card trên cùng
const InfoItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <Box>
        <Typography sx={{ color: C.textMuted, fontSize: 13, mb: 0.5 }}>{label}</Typography>
        <Typography sx={{ color: C.text, fontSize: 15, fontWeight: 600 }}>{value ?? "—"}</Typography>
    </Box>
);

const StatusExchangeOrder: React.FC<StatusExchangeOrderProps> = ({ open, onClose, exchangeOrder }) => {
    const status = exchangeOrder.deliveryStatus;
    const isFailed = status === ExchangeOrderStatus.DELIVERY_FAILED;
    const isDelivered = status === ExchangeOrderStatus.DELIVERED;
    const N = STEPS.length;
    const activeColor = isFailed ? C.red : C.cyan;

    // Node đã đạt tới (0-based). Khi delivered coi như mốc cuối đã hoàn thành.
    const reachedIndex = REACHED_INDEX_BY_STATUS[status] ?? 0;

    // Mốc cuối đổi nhãn theo trạng thái
    const lastLabel = isFailed ? "Giao thất bại" : "Giao thành công";
    const steps = STEPS.map((label, i) => (i === N - 1 ? lastLabel : label));

    // % đường progress liền (xanh) tới node đạt tới
    const progressFrac = N > 1 ? reachedIndex / (N - 1) : 0;
    const inset = 50 / N; // % từ mép để khớp tâm node đầu/cuối

    // Lịch sử trạng thái (type không có mảng history riêng -> dựng theo bước đạt được)
    const historyLabels = ["Đơn được duyệt", "Chờ lấy hàng", "Đã lấy hàng", "Đang trên đường giao", lastLabel];
    const reachedCount = reachedIndex + 1;
    const history = historyLabels.slice(0, reachedCount).map((label, i) => {
        const isCurrent = !isDelivered && i === reachedIndex;
        const time =
            i === 0
                ? exchangeOrder.createdAt
                : i === reachedIndex
                ? exchangeOrder.updatedAt
                : null;
        return {
            label,
            time: time ? DateTime.Format(time, "DD/MM/YYYY · HH:mm") : "—",
            isCurrent,
        };
    });

    return (
        <DialogComponent
            dialogTitle="Trạng thái giao hàng"
            dialogKey={open}
            handleClose={onClose}
            labelBtn="Đóng"
            dialogContentHeight="auto"
            isActiveFooter={false}
            maxWidth="sm"
            sx={{ bgcolor: C.card }}
            PaperProps={{ sx: { width: "100%" } }}
        >
            <Stack direction="column" spacing={2.5}>
                {/* ------------------- Card thông tin đơn ------------------- */}
                <Box sx={{ border: `1px solid ${C.border}`, borderRadius: 2, p: { xs: 2, sm: 2.5 } }}>
                    <Grid container rowSpacing={2} columnSpacing={2}>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <InfoItem label="Mã đơn" value={exchangeOrder.order?.code} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <InfoItem label="Người nhận" value={exchangeOrder.recipient?.fullName} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <InfoItem label="SĐT" value={exchangeOrder.recipient?.phone} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <InfoItem label="Địa chỉ nhận" value={exchangeOrder.recipient?.address ?? exchangeOrder.address} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <InfoItem label="Đơn vị VC" value={exchangeOrder.shippingCarrier} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <InfoItem label="Mã vận đơn" value={exchangeOrder.deliveryOrderCode} />
                        </Grid>
                    </Grid>
                </Box>

                {/* ------------------- Trạng thái hiện tại ------------------- */}
                <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" useFlexGap>
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Trạng thái hiện tại:</Typography>
                    <Chip
                        label={getExchangeOrderStatusLabel(status)}
                        color={getExchangeOrderStatusColor(status).color}
                        size="small"
                        sx={{
                            fontWeight: 600,
                            borderRadius: 999,
                        }}
                    />
                    {exchangeOrder.updatedAt && (
                        <Typography sx={{ color: C.textMuted, fontSize: 13 }}>
                            Cập nhật lúc {DateTime.Format(exchangeOrder.updatedAt, "DD/MM/YYYY · HH:mm")}
                        </Typography>
                    )}
                </Stack>

                {/* ------------------- Stepper ------------------- */}
                <Box sx={{ border: `1px solid ${C.border}`, borderRadius: 2, p: { xs: 2, sm: 3 } }}>
                    <Box sx={{ position: "relative" }}>
                        {/* Đường track liền (xám) - tâm node cao 16px */}
                        <Box
                            sx={{
                                position: "absolute",
                                top: 16,
                                left: `${inset}%`,
                                right: `${inset}%`,
                                height: 3,
                                bgcolor: C.track,
                            }}
                        />
                        {/* Đường progress liền (xanh) tới node đạt tới */}
                        <Box
                            sx={{
                                position: "absolute",
                                top: 16,
                                left: `${inset}%`,
                                width: `calc((100% - ${inset * 2}%) * ${progressFrac})`,
                                height: 3,
                                bgcolor: C.green,
                            }}
                        />
                        {/* Các node + nhãn */}
                        <Stack direction="row" sx={{ position: "relative" }}>
                            {steps.map((label, i) => {
                                const isDone = isDelivered ? true : i < reachedIndex;
                                const isActive = !isDelivered && i === reachedIndex;
                                const circleColor = isDone ? C.green : isActive ? activeColor : "transparent";

                                return (
                                    <Box
                                        key={i}
                                        sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center" }}
                                    >
                                        <Box
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                flexShrink: 0,
                                                borderRadius: "50%",
                                                bgcolor: circleColor,
                                                border: isDone || isActive ? "none" : `2px solid ${C.track}`,
                                                color: isDone || isActive ? C.text : C.textMuted,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: 14,
                                                fontWeight: 700,
                                            }}
                                        >
                                            {isDone ? <Check sx={{ fontSize: 18 }} /> : isFailed ? <Cancel sx={{ fontSize: 18 }} /> : i + 1}
                                        </Box>
                                        <Typography
                                            sx={{
                                                mt: 1,
                                                textAlign: "center",
                                                fontSize: { xs: 11, sm: 13 },
                                                color: isDone || isActive ? C.text : C.textMuted,
                                                fontWeight: isActive ? 700 : 400,
                                            }}
                                        >
                                            {label}
                                        </Typography>
                                    </Box>
                                );
                            })}
                        </Stack>
                    </Box>
                </Box>

                {/* ------------------- Lịch sử trạng thái ------------------- */}
                {/* <Box sx={{ border: `1px solid ${C.border}`, borderRadius: 2, p: { xs: 2, sm: 2.5 } }}>
                    <Typography sx={{ color: C.text, fontSize: 16, fontWeight: 700, mb: 2 }}>Lịch sử trạng thái</Typography>
                    <Stack direction="column">
                        {history.map((h, i) => {
                            const isLast = i === history.length - 1;
                            const dot = h.isCurrent ? (isFailed ? C.red : C.cyan) : C.green;
                            return (
                                <Stack key={i} direction="row" spacing={1.5}>
                                    <Stack alignItems="center" sx={{ flexShrink: 0 }}>
                                        <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: dot, mt: 0.5 }} />
                                        {!isLast && <Box sx={{ width: 2, flex: 1, bgcolor: C.border, my: 0.5 }} />}
                                    </Stack>
                                    <Box sx={{ pb: isLast ? 0 : 2 }}>
                                        <Typography sx={{ color: C.text, fontSize: 14, fontWeight: 700 }}>{h.label}</Typography>
                                        <Typography sx={{ color: C.textMuted, fontSize: 13 }}>{h.time}</Typography>
                                    </Box>
                                </Stack>
                            );
                        })}
                        {history.length === 0 && (
                            <Typography sx={{ color: C.textMuted, fontSize: 14 }}>Chưa có lịch sử</Typography>
                        )}
                    </Stack>
                </Box> */}
            </Stack>
        </DialogComponent>
    );
};

export default StatusExchangeOrder;
