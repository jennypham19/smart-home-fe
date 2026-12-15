import Page from "@/components/Page"
import { C } from "@/constants/colors"
import { Backdrop, Box, Button, Stack, Typography } from "@mui/material"
import SectionHeader from "../../components/SectionHeader"
import { ICancellationTicket } from "@/types/order"
import { ApprovedCancellationTicketPayload, approvedCancellationTicketsByManager, getCancellationTickets } from "@/services/order-service"
import useNotification from "@/hooks/useNotification"
import { useCallback, useEffect, useState } from "react";
import Grid from "@mui/material/Grid2"
import CardCancellationTicketPendingApproval from "./components/CardCancellationTicketPendingApproval"
import useAuth from "@/hooks/useAuth"
import dayjs from "dayjs"
import useWebSocket from "@/hooks/useWebSocket"
import CardCancellationTicketApproved from "./components/CardCancellationTicketApproved"

const CancelledOrderApproval = () => {
    const notify = useNotification();
    const { profile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [listCancellationTickets, setListCancellationTickets] = useState<{ pendingApproval: ICancellationTicket[], approved: ICancellationTicket[]}>({ pendingApproval: [], approved: []})
    const [total, setTotal] = useState<{ pendingApproval: number, approved: number}>({ pendingApproval: 0, approved: 0});
    const [typeButton, setTypeButton] = useState<{ type: string, cancellationTicket: ICancellationTicket | null}>({ type: '', cancellationTicket: null })
    const fetchDashboardData = useCallback(async () => {
        setLoading(true)
        try {
        const [
            cancellationTicketsWithPendingApproval,
            cancellationTicketsWithApproved
            // exchangeOrderResponse
        ] = await Promise.all([
            getCancellationTickets({ page: 1, limit: 3, status: 'pending_approval' }),
            getCancellationTickets({ page: 1, limit: 3, status: 'approved' }),
        ]);
        const dataCancellationTickets = {
            pendingApproval: cancellationTicketsWithPendingApproval.data?.data as any as ICancellationTicket[],
            approved: cancellationTicketsWithApproved.data?.data as any as ICancellationTicket[],
        };
        setListCancellationTickets({
            pendingApproval: dataCancellationTickets.pendingApproval,
            approved: dataCancellationTickets.approved
        });
        const totalCancellationTickets = {
            pendingApproval: cancellationTicketsWithPendingApproval.data?.total as any as number,
            approved: cancellationTicketsWithApproved.data?.total as any as number,
        };
        setTotal({
            pendingApproval: totalCancellationTickets.pendingApproval,
            approved: totalCancellationTickets.approved
        }) 
        } catch (error: any) {
            setError(error.message)
            notify({
                severity: 'error',
                message: error.message || 'Tải dữ liệu dashboard thất bại'
            });
        } finally {
          setLoading(false)
        }
    }, [notify]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // Realtime: BE broadcast { event, data } qua ws://<host>/ws (không cần token)
    useWebSocket({
        path: "/ws",
        withToken: false,
        onMessage: (msg) => {
        // BE gửi event 'production_orders:updated' kèm snapshot { data, statusCounts } ở msg.data
        if (msg?.event === "cancellation_tickets:updated" && msg.data) {
            fetchDashboardData()
        }
        // event 'connected' và các event khác: bỏ qua
        },
    });

    const handleButton = (type: string, data: ICancellationTicket) => {
        switch (type) {
            case 'duyet':
                handleApprovalCancellationTickets(data.id)
                break;
        
            default:
                break;
        }
    }

    const handleApprovalCancellationTickets = async(id: string) => {
        setLoading(true)
        try {
            const userId = profile && profile.id
            if(!userId) return;
            const payload: ApprovedCancellationTicketPayload = {
                approvedBy: userId,
                approvedDate: dayjs()
            }
            const res = await approvedCancellationTicketsByManager(id, payload);
            notify({
                message: res.message,
                severity: 'success'
            })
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
        <Page title="Duyệt đơn hủy">
            <Box
                sx={{
                    bgcolor: C.bg,
                    minHeight: '100%',
                    p: { xs: 2, sm: 3, md: 4 },
                }}
            >
                {loading && <Backdrop open={loading} />}
                <Stack
                    direction='column'
                    alignItems='stretch'
                    mb={3}
                >
                    <Typography sx={{ color: C.text, fontSize: { xs: 18, md: 20 }, fontWeight: 700, mb: 2 }}>Duyệt yêu cầu hủy đơn</Typography>
                    <Stack direction='row'>
                    <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{total.pendingApproval} đơn chờ duyệt •</Typography>
                    <Typography variant="subtitle2" sx={{ color: C.textMuted }}>{total.approved} đơn đã xử lý</Typography>
                    </Stack>
                </Stack>
                {/* Yêu cầu chờ duyệt */}
                <SectionHeader title="Yêu cầu chờ duyệt" onClick={() => {}}/>       
                <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
                    {listCancellationTickets.pendingApproval.map((cancellationTicket) => (
                        <Grid key={cancellationTicket.id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <CardCancellationTicketPendingApproval
                                cancellationTicket={cancellationTicket}
                            >
                                    <Button
                                        onClick={() => handleButton('duyet', cancellationTicket)}
                                        fullWidth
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
                            </CardCancellationTicketPendingApproval>
                        </Grid>
                    ))}
                </Grid>
                {/* Yêu cầu đã duyệt */}
                <SectionHeader title="Yêu cầu đã duyệt" onClick={() => {}}/>   
                <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
                    {listCancellationTickets.approved.map((cancellationTicket) => (
                        <Grid key={cancellationTicket.id} size={{ xs: 12, sm: 6, md: 4 }}>
                            <CardCancellationTicketApproved
                                cancellationTicket={cancellationTicket}
                            />
                        </Grid>
                    ))}
                </Grid>          
            </Box>    

        </Page>
     )
}

export default CancelledOrderApproval