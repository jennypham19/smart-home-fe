import DialogComponent from "@/components/DialogComponent";
import { C } from "@/constants/colors";
import { IOrder } from "@/types/order";
import { Stack } from "@mui/material";
import { ReactNode } from "react";

interface DialogArchivedOrderPros{
    open: boolean,
    order: IOrder;
    onClose: () => void;
    children: ReactNode;
}

const DialogArchivedOrder = (props: DialogArchivedOrderPros) => {
    const { open, order, onClose } = props;

    const handleClose = () => {
        onClose();
    }
    return(
        <DialogComponent
            dialogKey={open}
            handleClose={handleClose}
            isActiveHeader={false}
            isActiveFooter={false}
            maxWidth="xs"
            dialogContentHeight="auto"
            sx={{ bgcolor: C.card }}
        >
            <Stack></Stack>
        </DialogComponent>
    )
}

export default DialogArchivedOrder;