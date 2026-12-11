import DialogComponent from "@/components/DialogComponent";
import InputText from "@/components/InputText";
import { C } from "@/constants/colors";
import { CancelOutlined, SettingsBackupRestore, WarningAmberOutlined } from "@mui/icons-material";
import { Button, Stack, Typography } from "@mui/material";
import { ReactNode, useState } from "react";

interface DialogRejectedOrderProps{
    children: ReactNode;
    open: boolean,
    onClose: () =>  void;
    onReject: (reason: string) => void;
}

const MIN_REASON = 10;
const MAX_REASON = 500;

const DialogRejectedOrder = (props: DialogRejectedOrderProps) => {
    const { children, open, onClose, onReject } = props;

    const [reason, setReason] = useState('');
    const isTooShort = reason.trim().length < MIN_REASON;

    const handleClose = () => {
        setReason('');
        onClose()
    }

    const handleReject = async() => {
        if (isTooShort) return;
        onReject(reason)
    }

    const handleInputChange = (_name: string, value: any) => {
        // Giới hạn tối đa MAX_REASON ký tự
        setReason(String(value).slice(0, MAX_REASON));
    }

    return(
        <DialogComponent
            dialogKey={open}
            handleClose={handleClose}
            isActiveHeader={false}
            isActiveFooter={false}
            dialogContentHeight={'auto'}
            maxWidth="sm"
            sx={{ bgcolor: C.card }}
            PaperProps={{
                sx: {
                    width: "100%",
                },
            }}
        >
            <Stack direction='column'>
                <Stack direction='row' spacing={1.5} alignItems='center'>
                    <WarningAmberOutlined color="error"/>
                    <Typography sx={{ fontSize: 17, color: C.text }}>Từ chối đơn hàng</Typography>
                </Stack>
                {children}
                <Stack direction='column'>
                    <Typography sx={{ color: C.textMuted, fontSize: 15 }}>
                        Lý do từ chối <span style={{ color: C.red }}>*</span>
                    </Typography>
                    <InputText
                        label=""
                        name="reasonRejected"
                        type="text"
                        value={reason}
                        onChange={handleInputChange}
                        multiline
                        rows={4}
                    />
                    {/* Dòng ghi chú + bộ đếm ký tự */}
                    <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ mt: 0.75 }}>
                        <Typography sx={{ color: isTooShort ? C.red : C.textMuted, fontSize: 13 }}>
                            Bắt buộc nhập, tối thiểu {MIN_REASON} ký tự
                        </Typography>
                        <Typography sx={{ color: C.textMuted, fontSize: 13 }}>
                            {reason.length}/{MAX_REASON}
                        </Typography>
                    </Stack>
                </Stack>
                <Stack direction='row' justifyContent='flex-end' spacing={1.5}>
                    <Button
                        disabled={isTooShort}
                        sx={{
                            bgcolor: C.red,
                            '&.Mui-disabled': { bgcolor: C.disabled, color: C.textMuted },
                        }}
                        startIcon={<CancelOutlined/>}
                        onClick={handleReject}
                    >
                        Từ chối đơn
                    </Button>
                    <Button
                        variant="outlined"
                        sx={{ border: `1px solid ${C.border}`, color: C.textMuted }}
                        startIcon={<SettingsBackupRestore/>}
                        onClick={handleClose}
                    >
                        Hủy
                    </Button>
                </Stack>
            </Stack>
        </DialogComponent>
    )
}

export default DialogRejectedOrder;