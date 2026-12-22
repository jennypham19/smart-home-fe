import NavigateBack from "@/components/Back";
import { C } from "@/constants/colors";
import { Add, NewReleases } from "@mui/icons-material";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import React, { useState } from "react";
import AddCategories from "./components/AddCategories";

interface CategoriesProps{
    onClose: () => void;
}

const Categories: React.FC<CategoriesProps> = (props) => {
    const { onClose } = props;
    const [typeCategories, setTypeCategories] = useState<{ open: boolean, type: string }>({ open: false, type: '' });

    const handleOpenTypeCategories = (type: string) => {
        setTypeCategories({ open: true, type: type })
    }

    const handleCloseTypeCategories = (type: string) => {
        setTypeCategories({ open: false, type: type })
    }
    return(
        <Box sx={{ bgcolor: C.bg, p: { xs: 2, sm: 3, md: 4 } }}>
            <NavigateBack
                title="Sản phẩm"
                onBack={onClose}
            />
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
              spacing={2}
              sx={{ mb: 3 }}
            >
              <Box>
                <Typography sx={{ color: C.text, fontSize: { xs: 22, md: 28 }, fontWeight: 700 }}>
                  Quản lý danh mục
                </Typography>
                <Typography sx={{ color: C.textMuted, fontSize: 14 }}>
                  Quản lý danh mục sản phẩm: thêm, sửa, ẩn/hiện
                </Typography>
              </Box>

                <Button
                    onClick={() => handleOpenTypeCategories('add')}
                    variant="contained"
                    startIcon={<Add />}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 2.5,
                        py: 1,
                        whiteSpace: 'nowrap',
                        bgcolor: C.cyan,
                        color: C.text,
                        '&:hover': { bgcolor: '#1FA3E0' },
                    }}
                >
                  Thêm danh mục
                </Button>
            </Stack>  
            <Paper sx={{ display: 'flex', flexDirection: 'row', gap: 1, bgcolor: C.surface, my: 2, p: 2, borderRadius: 2, border: `1px solid ${C.cyan}`}}>
                <NewReleases sx={{ color: C.textMuted }}/>
                <Typography sx={{ fontSize: 14, color: C.text }}>Danh mục con hiển thị thụt vào dưới danh mục cha. Danh mục còn sản phẩm không xóa được, chỉ ẩn.</Typography>
            </Paper>
            {typeCategories.open && typeCategories.type === 'add' && (
                <AddCategories
                    open={typeCategories.open}
                    onClose={() => handleCloseTypeCategories('add')}
                />
            )}
        </Box>        
    )
}

export default Categories;