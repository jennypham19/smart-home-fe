import { C } from "@/constants/colors";
import { Avatar, Box, Button, Chip, Divider, Paper, Stack, Typography } from "@mui/material";
import { ReactNode } from "react";
import avatar1 from '@/assets/images/users/avatar-1.png';
import { IOrder } from "@/types/order";
import { getOrderStatusColor, getOrderStatusLabel } from "@/utils/labelEntoVni";
import { CheckCircleOutline, HighlightOff } from "@mui/icons-material";

interface ProductionOrderCardProps{
    from?: string, 
    title: string, 
    order: IOrder, 
    onHandle: (type: string, order: IOrder) => void
}

const CardShell = ({ children }: { children: ReactNode }) => (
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
    {children}
  </Box>
);

const CardHeader = ({
  code,
  title,
  right,
}: {
  code: string;
  title: string;
  right?: ReactNode;
}) => (
  <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
    <Avatar src={avatar1} sx={{ width: 48, height: 48 }} />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography noWrap sx={{ color: C.text, fontWeight: 700, fontSize: 16 }}>
        {code}
      </Typography>
      <Typography noWrap sx={{ color: C.text, fontSize: 15 }}>
        {title}
      </Typography>
    </Box>
    {right}
  </Stack>
);

const ActionButtons = ({
  primaryLabel,
  secondaryLabel,
  primaryIcon,
  secondaryIcon,
  primaryDisabled = false,
  typePrimary,
  typeSecondary,
  onHandle,
  order
}: {
  primaryLabel: string;
  secondaryLabel: string;
  primaryIcon: ReactNode;
  secondaryIcon: ReactNode;
  primaryDisabled?: boolean;
  typePrimary: string;
  typeSecondary: string;
  order: IOrder;
  onHandle: (type: string, order: IOrder) => void;
}) => (
  <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', pt: 2 }}>
    <Button
      key={typePrimary}
      onClick={() => onHandle(typePrimary, order)}
      fullWidth
      variant="contained"
      startIcon={primaryIcon}
      disabled={primaryDisabled}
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
      {primaryLabel}
    </Button>
    <Button
      key={typeSecondary}
      onClick={() => onHandle(typeSecondary, order)}
      fullWidth
      variant="outlined"
      startIcon={secondaryIcon}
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
      {secondaryLabel}
    </Button>
  </Stack>
);

const ProductionOrderCard = (props: ProductionOrderCardProps) => {
    const { onHandle, order, title, from } = props;
    return(
        <CardShell>
            <CardHeader
                code={order.code}
                title={order.name}
                right={
                    <Chip
                    label={getOrderStatusLabel(order.status)}
                    color={getOrderStatusColor(order.status).color}
                    />
                }
            />  
            <Stack mb={2} direction='row'>
            <Typography sx={{ color: C.text, fontSize: 14, flex: 1, minWidth: 0 }}>
                {title}
            </Typography>
            </Stack> 
            <Divider sx={{ border: `1px solid ${C.border}`, mb: 2 }}/>    
            <Stack direction='column' spacing={1.25}>
                {order.products.map((item, i) => (
                    <Stack key={i} direction="row" alignItems="center" spacing={1.25}>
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
                        color: C.text,
                        fontSize: 13,
                        }}
                    >
                        {item.quantity}
                    </Box>
                    </Stack>
                ))}
            </Stack>
            <Divider sx={{ border: `1px solid ${C.border}`, my: 1.5 }}/>  
            {order.isRejected && (
                <Paper sx={{ display: 'flex', flexDirection: 'row', border: `1px solid ${C.red}`, bgcolor: C.bgMuted, gap: 1, p: 1.5 }}>
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }} noWrap>Lý do từ chối: </Typography>
                    <Typography sx={{ color: C.text, fontSize: 14 }} noWrap>{order.reasonRejected}</Typography>
                </Paper>
            )}
            {from && (
            <ActionButtons
                order={order}
                typePrimary='gui-duyet'
                typeSecondary='tu-choi'
                primaryLabel="Duyệt"
                secondaryLabel="Từ chối"
                primaryIcon={<CheckCircleOutline sx={{ fontSize: 18 }} />}
                secondaryIcon={<HighlightOff color="error" sx={{ fontSize: 18 }} />}
                onHandle={onHandle}
            />
            )}  
        </CardShell>
    )
}

export default ProductionOrderCard;