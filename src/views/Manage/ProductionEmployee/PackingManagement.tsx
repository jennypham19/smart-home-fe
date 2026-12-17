// Packing Management - Quản lý đóng hàng

import { ReactNode, useEffect, useState } from "react";

import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import {
  Archive,
  ArrowForward,
  ArrowForwardIos,
  CheckCircleOutline,
  LockOutlined,
  NearMeOutlined,
  ShoppingBagOutlined,
  Visibility,
} from "@mui/icons-material";

import avatar1 from "@/assets/images/users/avatar-1.png";
import { getListOrdersForProductionEmployee } from "@/services/order-service";
import useNotification from "@/hooks/useNotification";
import useWebSocket from "@/hooks/useWebSocket";
import PendingPackaging from "./components/PendingPackaging";
import CompletedOrder from "./components/CompletedOrder";
import Page from "@/components/Page";
import useAuth from "@/hooks/useAuth";
import { OrderStatus } from "@/constants/status";
import ListProductionOrderByStatus from "./ListProductionOrderByStatus";

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */
const C = {
  bg: "#0B1220",
  card: "#0E1726",
  border: "rgba(255,255,255,0.08)",
  text: "#FFFFFF",
  textMuted: "#9AA4B2",
  green: "#22C55E",
  red: "#EF4444",
  blue: "#2F80ED",
  yellow: "#F5C518",
  track: "rgba(255,255,255,0.12)",
  btnGradient: "linear-gradient(180deg, #3BA7F0 0%, #2F80ED 100%)",
};

/* ------------------------------------------------------------------ */
/* Kiểu dữ liệu                                                        */
/* ------------------------------------------------------------------ */
interface OrderItem {
  id: string;
  code: string;
  name: string;
  productQuantity: number;
  process: number;
  status: string;
  products?: any[];
}

type StatusKey = "pending_production" | "in_production" | "production_completed";

interface OrdersData {
  data: Record<StatusKey, OrderItem[]>;
  statusCounts: Record<StatusKey, number>;
}

/* ------------------------------------------------------------------ */
/* Cấu hình 3 cột theo trạng thái                                      */
/* ------------------------------------------------------------------ */
type ColumnConfig = {
  key: StatusKey;
  title: string;
  iconColor: string;
  buttonLabel: string;
  buttonIcon: ReactNode;
};

const columns: ColumnConfig[] = [
  {
    key: "pending_production",
    title: "Đơn đóng hàng",
    iconColor: C.blue,
    buttonLabel: "Đóng đơn",
    buttonIcon: <LockOutlined sx={{ fontSize: 18 }} />,
  },
  {
    key: "in_production",
    title: "Đang đóng hàng",
    iconColor: C.yellow,
    buttonLabel: "Đóng tiếp đơn",
    buttonIcon: <>
      <ArrowForwardIos sx={{ fontSize: 18 }} />
      <ArrowForwardIos sx={{ fontSize: 18 }} />
    </>,
  },
  {
    key: "production_completed",
    title: "Đơn hoàn thành",
    iconColor: C.green,
    buttonLabel: "Xem chi tiết",
    buttonIcon: <Visibility sx={{ fontSize: 18 }} />,
  },
];

const pad2 = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Thẻ đơn                                                             */
/* ------------------------------------------------------------------ */
const OrderCard = ({ order, column, onHandleOpen }: { order: OrderItem; column: ColumnConfig, onHandleOpen: (key: string, orderId: string) => void }) => (
  <Box
    sx={{
      bgcolor: C.card,
      border: `1px solid ${C.border}`,
      borderRadius: 3,
      p: 2,
      width: '100%'
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
      <Avatar src={avatar1} sx={{ width: 44, height: 44 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap sx={{ color: C.text, fontWeight: 700, fontSize: 15 }}>
          {order.code}
        </Typography>
        <Typography noWrap sx={{ color: C.text, fontSize: 14 }}>
          {order.name}
        </Typography>
      </Box>
      <Typography sx={{ color: C.green, fontWeight: 700, fontSize: 16 }}>
        {order.process}%
      </Typography>
    </Stack>

    <LinearProgress
      variant="determinate"
      value={Math.min(Math.max(order.process, 0), 100)}
      sx={{
        height: 7,
        borderRadius: 999,
        bgcolor: C.track,
        mb: 2,
        "& .MuiLinearProgress-bar": { bgcolor: C.green, borderRadius: 999 },
      }}
    />

    <Stack direction='row'>
      <Button
        onClick={() => onHandleOpen(column.key, order.id)}
        fullWidth
        startIcon={column.buttonIcon}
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
        {column.buttonLabel}
      </Button>
      {order.status === OrderStatus.PRODUCTION_COMPLETED && (
        <Button
          fullWidth
          startIcon={<Archive/>}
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
          Lưu trữ
        </Button>
      )}
    </Stack>
  </Box>
);

/* ------------------------------------------------------------------ */
/* Cột theo trạng thái                                                 */
/* ------------------------------------------------------------------ */
const StatusColumn = ({
  column,
  orders,
  count,
  onHandleOpen,
  onViewAll
}: {
  column: ColumnConfig;
  orders: OrderItem[];
  count: number;
  onHandleOpen: (key: string, orderId: string) => void;
  onViewAll: (status: string) => void;
}) => (
  <Box>
    {/* Header cột */}
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: column.iconColor,
          color: "#fff",
        }}
      >
        <ShoppingBagOutlined sx={{ fontSize: 22 }} />
        
      </Box>
      <Typography sx={{ color: C.text, fontWeight: 700, fontSize: 18 }}>
        {column.title}
      </Typography>
      <Box
        sx={{
          minWidth: 28,
          height: 28,
          px: 1,
          borderRadius: "50%",
          bgcolor: C.red,
          color: "#fff",
          fontWeight: 700,
          fontSize: 13,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {pad2(count)}
      </Box>
    </Stack>

    {/* Danh sách thẻ */}
    <Stack mb={2} spacing={2} direction='column'>
      {orders.length === 0 ? (
        <Typography sx={{ color: C.textMuted, fontSize: 14, textAlign: "center", py: 3 }}>
          Không có đơn hàng
        </Typography>
      ) : (
        orders.slice(0,3).map((order) => (
          <OrderCard key={order.id} order={order} column={column} onHandleOpen={onHandleOpen} />
        ))
      )}
    </Stack>
    <Button
      onClick={() => onViewAll(column.key)}
      fullWidth
      variant="outlined"
      endIcon={<ArrowForward/>}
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
      Xem tất cả
    </Button>
  </Box>
);

const PackingManagement = () => {
  const notify = useNotification();
  const { profile } = useAuth();
  const [orders, setOrders] = useState<OrdersData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [typeOrder, setTypeOrder] = useState<{ open: boolean, type: string | null, orderId: string | null }>({ open: false, type: null, orderId: null });
  const [productionOrderStatus, setProductionOrderStatus] = useState<{ status: string | null, open: boolean }>({ status: null, open: false })

  const fetchOrders = async (id: string) => {
    setLoading(true);
    try {
      const res = await getListOrdersForProductionEmployee(id);
      // res = body API; phần dữ liệu nhóm nằm ở res.data (có { data, statusCounts })
      setOrders(res.data as OrdersData);
    } catch (error: any) {
      notify({
        message: error?.message || "Lấy danh sách đơn hàng thất bại",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(profile)
    fetchOrders(profile?.id);
  }, []);

  // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
  useWebSocket({
    path: "/ws",
    withToken: false,
    onMessage: (msg) => {
      // BE gửi event 'production_orders:updated' kèm snapshot { data, statusCounts } ở msg.data
      if (msg?.event === "production_orders:updated" && msg.data) {
        setOrders(msg.data as OrdersData);
      }
      // event 'connected' và các event khác: bỏ qua
    },
  });

  const groups = orders?.data;
  const counts = orders?.statusCounts;
  
  // Mở dialog theo key trạng thái + kèm id của đơn được bấm để xem chi tiết
  const handleOpenButton = (type: string, orderId: string) => {
    switch (type) {
      case 'pending_production' :
        setTypeOrder({ open: true, type: 'pending_production', orderId })
        break;
      case 'in_production':
        setTypeOrder({ open: true, type: 'in_production', orderId })
        break;
      case 'production_completed':
         setTypeOrder({ open: true, type: 'production_completed', orderId })
        break;
    }
  }

  const handleCloseButton = (type: string) => {
    switch (type) {
      case 'pending_production':
        setTypeOrder({ open: false, type: 'pending_production', orderId: null })
        break;
      case 'in_production':
        setTypeOrder({ open: false, type: 'pending_production', orderId: null })
        break;
      case 'production_completed':
        setTypeOrder({ open: false, type: 'production_completed', orderId: null })
        break;
    }
  }

  const handleOpenViewAll = (status: string) => {
    if(!status) return;
    setProductionOrderStatus({ open: true, status: status })
  }
  
  const handleCloseViewAll = () => {
    setProductionOrderStatus({ open: false, status: status })
  }
  return (
    <Page title="Quản lý đóng hàng">
      {!productionOrderStatus.open && (
        <Box sx={{ bgcolor: C.bg, minHeight: "100%", p: { xs: 2, sm: 3, md: 4 } }}>
          {loading ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 10 }}>
              <CircularProgress sx={{ color: C.blue }} />
            </Stack>
          ) : (
            <Grid container spacing={{ xs: 2, md: 8 }}>
              {columns.map((column) => (
                <Grid key={column.key} size={{ xs: 12, md: 4 }}>
                  <StatusColumn
                    onViewAll={handleOpenViewAll}
                    column={column}
                    orders={groups?.[column.key] ?? []}
                    count={counts?.[column.key] ?? 0}
                    onHandleOpen={handleOpenButton}
                  />
                </Grid>
              ))}
            </Grid>
          )}
          {typeOrder.open && typeOrder.type === 'pending_production' && (
            <PendingPackaging
              open={typeOrder.open}
              orderId={typeOrder.orderId}
              onClose={() => handleCloseButton('pending_production')}
            />
          )}
          {typeOrder.open && typeOrder.type === 'in_production' && (
            <PendingPackaging
              open={typeOrder.open}
              orderId={typeOrder.orderId}
              onClose={() => handleCloseButton('in_production')}
            />
          )}
          {typeOrder.open && typeOrder.type === 'production_completed' && (
            <CompletedOrder
              open={typeOrder.open}
              orderId={typeOrder.orderId}
              onClose={() => handleCloseButton('production_completed')}
            />
          )}
        </Box>        
      )}
      {productionOrderStatus.open && productionOrderStatus.status && profile?.id && (
        <ListProductionOrderByStatus
          status={productionOrderStatus.status}
          onClose={handleCloseViewAll}
          id={profile.id}
        />
      )}
    </Page>
  );
}

export default PackingManagement;