import DialogComponent from "@/components/DialogComponent";
import InputText from "@/components/InputText";
import { C } from "@/constants/colors";
import { ArchiveOutlined, CancelOutlined, SettingsBackupRestore, WarningAmberOutlined } from "@mui/icons-material";
import { Button, Stack, Typography } from "@mui/material";
import { ReactNode, useState } from "react";

interface DialogArchivedOrderProps{
    children: ReactNode;
    open: boolean,
    onClose: () =>  void;
    onArchived: (reason: string) => void;
}

const DialogArchivedOrder = (props: DialogArchivedOrderProps) => {
    const { children, open, onClose, onArchived } = props;

    const [reason, setReason] = useState('');

    const handleClose = () => {
        setReason('');
        onClose()
    }

    const handleArchived = async() => {
        onArchived(reason)
    }

    const handleInputChange = (_name: string, value: any) => {
        // Giới hạn tối đa MAX_REASON ký tự
        setReason(value);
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
                    <ArchiveOutlined color="primary"/>
                    <Typography sx={{ fontSize: 17, color: C.text }}>Lưu trữ đơn hàng</Typography>
                </Stack>
                {children}
                <Stack direction='column'>
                    <Typography sx={{ color: C.textMuted, fontSize: 15 }}>
                        Lý do lưu trữ <span style={{ color: C.red }}>*</span>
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
                </Stack>
                <Stack direction='row' justifyContent='flex-end' spacing={1.5}>
                    <Button
                        sx={{
                            bgcolor: C.cyan,
                            '&.Mui-disabled': { bgcolor: C.disabled, color: C.textMuted },
                        }}
                        startIcon={<ArchiveOutlined/>}
                        onClick={handleArchived}
                    >
                        Lưu trữ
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

export default DialogArchivedOrder;