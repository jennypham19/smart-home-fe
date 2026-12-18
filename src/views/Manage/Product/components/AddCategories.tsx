import DialogComponent from "@/components/DialogComponent";
import IconButton from "@/components/IconButton/IconButton";
import InputSelect from "@/components/InputSelect";
import InputText from "@/components/InputText";
import { C } from "@/constants/colors";
import {
    Add,
    CameraOutdoor,
    Category,
    Check,
    Close,
    Lock,
    NewReleases,
    SensorsOutlined,
    SettingsBackupRestore,
    Widgets,
} from "@mui/icons-material";
import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useState } from "react";

interface AddCategoriesProps {
    open: boolean;
    onClose: () => void;
}

// Bảng màu nhãn cho danh mục
const LABEL_COLORS = ["#2E8BF6", "#22C55E", "#F59E0B", "#EF4444", "#A855F7", "#14B8A6"];

// Danh mục hiện có (tránh tạo trùng)
const EXISTING_CATEGORIES = ["Phụ kiện", "Thiết bị điện tử", "Cảm biến", "Camera an ninh", "Khóa thông minh"];

interface FormDataCategory {
    name: string;
    parent: string;
    color: string;
    icon: string;
    description: string;
}

const AddCategories = (props: AddCategoriesProps) => {
    const { open, onClose } = props;

    const [formData, setFormData] = useState<FormDataCategory>({
        name: "",
        parent: "root",
        color: LABEL_COLORS[1], // mặc định xanh lá như ảnh
        icon: "",
        description: "",
    });

    const reset = () => {
        setFormData({ name: "", parent: "root", color: LABEL_COLORS[1], icon: "", description: "" });
    };

    const handleClose = () => {
        onClose();
        reset();
    };

    const handleInputChange = (name: string, value: any) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = () => {
        console.log("data: ", formData);
        
        // TODO: gọi API tạo danh mục
    };

    return (
        <DialogComponent
            dialogKey={open}
            handleClose={handleClose}
            isActiveFooter={false}
            isActiveHeader={false}
            dialogContentHeight="auto"
            maxWidth="sm"
            sx={{ bgcolor: C.card }}
            PaperProps={{ sx: { width: "100%" } }}
        >
            {/* ------------------- Tiêu đề ------------------- */}
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography sx={{ color: C.text, fontSize: 18, fontWeight: 700 }}>Thêm danh mục</Typography>
                <IconButton handleFunt={handleClose} icon={<Close sx={{ color: C.textMuted }} />} />
            </Box>

            {/* ------------------- Ghi chú ------------------- */}
            <Paper
                elevation={0}
                sx={{
                    display: "flex",
                    flexDirection: "row",
                    gap: 1,
                    bgcolor: "rgba(47,183,246,0.08)",
                    my: 2,
                    p: 1.5,
                    borderRadius: 2,
                    border: `1px solid ${C.cyan}`,
                }}
            >
                <NewReleases sx={{ color: C.cyan, fontSize: 20, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 13, color: C.text }}>
                    Danh mục mới sẽ được thêm vào và <b>tự chọn</b> cho sản phẩm đang tạo.
                </Typography>
            </Paper>

            <Grid container spacing={2}>
                {/* Tên danh mục */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ fontSize: 15, color: "#fff", mb: 0.5 }}>
                        Tên danh mục <span style={{ color: C.red }}>*</span>
                    </Typography>
                    <InputText
                        label=""
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Nhập tên danh mục"
                    />
                </Grid>

                {/* Danh mục cha */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ fontSize: 15, color: "#fff", mb: 0.5 }}>Danh mục cha</Typography>
                    <InputSelect
                        label=""
                        name="parent"
                        value={formData.parent}
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Chọn danh mục cha"
                        options={[
                            { label: "Không có (danh mục gốc)", value: "root" },
                            ...EXISTING_CATEGORIES.map((c) => ({ label: c, value: c })),
                        ]}
                        transformOptions={(data) => data.map((item) => ({ label: item.label, value: item.value }))}
                    />
                </Grid>

                {/* Màu nhãn */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ fontSize: 15, color: "#fff", mb: 1 }}>Màu nhãn</Typography>
                    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                        {LABEL_COLORS.map((color) => {
                            const selected = formData.color === color;
                            return (
                                <Box
                                    key={color}
                                    onClick={() => handleInputChange("color", color)}
                                    sx={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: "50%",
                                        bgcolor: color,
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        boxShadow: selected ? `0 0 0 2px ${C.card}, 0 0 0 4px ${color}` : "none",
                                        transition: "box-shadow .15s",
                                    }}
                                >
                                    {selected && <Check sx={{ color: "#fff", fontSize: 18 }} />}
                                </Box>
                            );
                        })}
                    </Stack>
                </Grid>

                {/* Biểu tượng */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ fontSize: 15, color: "#fff", mb: 0.5 }}>Biểu tượng</Typography>
                    <InputSelect
                        label=""
                        name="icon"
                        value={formData.icon}
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Chọn biểu tượng"
                        options={[
                            { label: "Thiết bị", value: "widgets", icon: <Widgets fontSize="small" /> },
                            { label: "Danh mục", value: "category", icon: <Category fontSize="small" /> },
                            { label: "Cảm biến", value: "sensor", icon: <SensorsOutlined fontSize="small" /> },
                            { label: "Camera", value: "camera", icon: <CameraOutdoor fontSize="small" /> },
                            { label: "Khóa", value: "lock", icon: <Lock fontSize="small" /> },
                        ]}
                        transformOptions={(data) =>
                            data.map((item) => ({ label: item.label, value: item.value, icon: item.icon }))
                        }
                    />
                </Grid>

                {/* Mô tả ngắn */}
                <Grid size={{ xs: 12 }}>
                    <Typography sx={{ fontSize: 15, color: "#fff", mb: 0.5 }}>Mô tả ngắn (tùy chọn)</Typography>
                    <InputText
                        label=""
                        name="description"
                        type="text"
                        value={formData.description}
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Mô tả danh mục..."
                        multiline
                        rows={3}
                    />
                </Grid>

                {/* Danh mục hiện có */}
                <Grid size={{ xs: 12 }}>
                    <Typography sx={{ fontSize: 14, color: C.textMuted, mb: 1 }}>
                        Danh mục hiện có (tránh tạo trùng)
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {EXISTING_CATEGORIES.map((c) => (
                            <Chip
                                key={c}
                                label={c}
                                size="small"
                                sx={{
                                    bgcolor: C.surface,
                                    color: C.text,
                                    border: `1px solid ${C.border}`,
                                    borderRadius: 2,
                                    fontSize: 13,
                                    height: 30,
                                }}
                            />
                        ))}
                    </Stack>
                </Grid>
            </Grid>

            {/* ------------------- Footer ------------------- */}
            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="flex-end"
                spacing={1.5}
                sx={{ mt: 3 }}
            >
                <Button
                    variant="outlined"
                    startIcon={<SettingsBackupRestore />}
                    onClick={handleClose}
                    sx={{ textTransform: "none", borderRadius: 2, color: C.text, borderColor: C.border, px: 3 }}
                >
                    Hủy
                </Button>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleSubmit}
                    sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 3,
                        bgcolor: C.cyan,
                        color: "#fff",
                        "&:hover": { bgcolor: C.base },
                    }}
                >
                    Thêm danh mục
                </Button>
            </Stack>
        </DialogComponent>
    );
};

export default AddCategories;
