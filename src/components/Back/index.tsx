import IconButton from "@/components/IconButton/IconButton";
import { C } from "@/constants/colors";
import { NavigateBefore } from "@mui/icons-material";
import { Stack, Typography } from "@mui/material";
import { ReactNode } from "react";

interface NavigateBackProps{
    title: string | ReactNode;
    onBack: () => void;
}

const NavigateBack = (props: NavigateBackProps) => {
    const { title, onBack } = props;
    return(
        <Stack direction='row' alignItems='center' spacing={1}>
            <IconButton
                handleFunt={onBack}
                icon={<NavigateBefore sx={{ width: '28px', height: '28px', color: C.textMuted }}/>}
            />
            <Typography pt={0.2} fontWeight={600} sx={{ fontSize: 15, color: C.textMuted }}>{title}</Typography>
        </Stack>
    )
}

export default NavigateBack;