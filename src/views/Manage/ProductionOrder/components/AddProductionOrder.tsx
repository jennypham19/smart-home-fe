import DialogComponent from "@/components/DialogComponent";
import InputSelect from "@/components/InputSelect";
import InputText from "@/components/InputText";
import { C, COLORS } from "@/constants/colors";
import useAuth from "@/hooks/useAuth";
import useNotification from "@/hooks/useNotification";
import { createOrder } from "@/services/order-service";
import { getAllProduct } from "@/services/product-service";
import { uploadImage } from "@/services/upload-service";
import { createAccount } from "@/services/user-service";
import { OrderPayload } from "@/types/order";
import { IProduct } from "@/types/product";
import { UserPayload } from "@/types/user";
import { checkPhoneRegext, resizeImage } from "@/utils/common";
import { Add, NewReleases, PhotoCamera, SettingsBackupRestore } from "@mui/icons-material";
import { Avatar, Box, Button, Paper, Stack, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2"
import dayjs, { Dayjs } from "dayjs";
import { ChangeEvent, useEffect, useRef, useState } from "react";

interface AddProductionOrderProps{
    open: boolean,
    onClose: () => void;
    orderCode: string
}

export interface FormDataOrder{
    code: string;
    name: string;
    productQuantity: any;
    note: string | null
}

export type FormErrors = {
    [K in keyof FormDataOrder]?: string
}

export interface ProductRow {
    id: string,        // dùng để binding value cho Select (= item.id)
    skuCode: string,   // dùng để lưu xuống payload
    name: string,
    quantity: string,
    description: string
}

const AddProductionOrder = (props: AddProductionOrderProps) => {
    const { open, onClose, orderCode } = props;
    const { profile } = useAuth();
    const notify = useNotification();
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<FormDataOrder>({
        code: orderCode, name: '', productQuantity: null, note: null
    })
    const [allProducts, setAllProducts] = useState<IProduct[]>([])
    useEffect(() => {
        if(open) {
            const handleGetAllProducts = async() => {
                const res = await getAllProduct();
                const data = res.data as IProduct[];
                setAllProducts(data);
            }
            handleGetAllProducts();
        }
    }, [open])

    // Số lượng sản phẩm nhập vào + danh sách dòng sản phẩm render động
    const [products, setProducts] = useState<ProductRow[]>([]);

    const reset = () => {
        setImageFile(null);
        setErrors({});
        setFormData({ code: '', name: '', productQuantity: null, note: null });
        setProducts([]);
    }

    // Nhập số lượng -> tạo/bớt số dòng sản phẩm tương ứng (giữ lại dữ liệu đã nhập)
    // const handleProductCountChange = (_name: string, value: any) => {
    //     const raw = String(value).replace(/\D/g, ''); // chỉ cho nhập chữ số
    //     setProductCount(raw);
    //     const n = Math.min(Number(raw) || 0, 50); // giới hạn an toàn
    //     setProducts(prev => {
    //         const next = [...prev];
    //         if (n > prev.length) {
    //             for (let i = prev.length; i < n; i++) next.push({ name: '', quantity: '', description: '' });
    //         } else {
    //             next.length = n;
    //         }
    //         return next;
    //     });
    // }

    const handleClose = () => {
        onClose();
        reset()
    }


    const handleInputChange = (name: string, value: any) => {
        const validName = name as keyof FormDataOrder; 
        if(validName === 'productQuantity'){
            // Chỉ cho phép nhập số
            const raw = String(value).replace(/[^0-9]/g, '');
            setFormData(prev => ({
                ...prev,
                productQuantity: raw
            }))
            const n = Math.min(Number(raw) || 0, 50); // giới hạn an toàn
            setProducts(prev => {
                const next = [...prev];
                if (n > prev.length) {
                    for (let i = prev.length; i < n; i++) next.push({ id: '', skuCode: '', name: '', quantity: '', description: '' });
                } else {
                    next.length = n;
                }
                return next;
            });
        } else {
            setFormData(prev => ({
                ...prev,
                [validName]: value
            }))
        }

        if(errors[name as keyof typeof errors]){
            setErrors(prev => ({ ...prev, [name]: undefined}))
        }
    }

    // Cập nhật 1 ô của 1 dòng sản phẩm. name có dạng: prod_{index}_{field}
    const handleProductFieldChange = (name: string, value: any) => {
        const [, idxStr, field] = name.split('_');
        const index = Number(idxStr);
        setProducts(prev => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
    }

    // Chọn sản phẩm từ InputSelect: value chính là id (duy nhất),
    // tra ngược allProducts để lấy đầy đủ cả name + skuCode. name có dạng: prod_{index}
    const handleProductSelect = (name: string, value: any) => {
        const [, idxStr] = name.split('_');
        const index = Number(idxStr);
        const selected = allProducts.find(p => p.id === value);

        setProducts(prev => prev.map((p, i) => (
            i === index
                ? {
                    ...p,
                    id: selected?.id ?? '',          // binding cho Select
                    skuCode: selected?.skuCode ?? '', // lưu xuống payload
                    name: selected?.name ?? '',
                }
                : p
        )));
    }


    const validateForm = () : boolean => {
        const newErrors: FormErrors = {};
        if(!formData.name) newErrors.name = 'Vui lòng nhập tên đơn hàng';
        if(!formData.productQuantity) newErrors.productQuantity = 'Vui lòng nhập số lượng sản phẩm';
        // if(!imageFile){
        //     setErrorImage("Vui lòng tải lên hình ảnh")
        // };
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async() => {
        if(!validateForm()){
            return;
        }

        setIsSubmitting(true);
        try {
            const payload: OrderPayload = {
                code: formData.code,
                name: formData.name,
                productQuantity: Number(formData.productQuantity),
                note: formData.note ? formData.note : null,
                createdDate: dayjs(),
                productsOrder: products.map((product) => ({
                    skuCode: product.skuCode,
                    name: product.name,
                    quantity: Number(product.quantity),
                    description: product.description ? product.description : null
                })),
                createdBy: profile ? profile?.id : null
            }   
            console.log("payload: ", payload);
            const res = await createOrder(payload);
            notify({
                message: res.message,
                severity: 'success'
            })
            handleClose()
        } catch (error: any) {
            notify({
                message: error.message,
                severity: 'error'
            })
        } finally {
            setIsSubmitting(false)
        }
    }
    

    return(
        <DialogComponent
            dialogKey={open}
            handleClose={handleClose}
            sx={{ bgcolor: C.card }}
            isActiveHeader={false}
            isActiveFooter={false}
            dialogContentHeight={'auto'}
            // Khi nội dung tràn height và xuất hiện scroll: nền paper theo C.card + thu nhỏ thanh cuộn
            PaperProps={{
                sx: {
                    bgcolor: C.card,
                    // Firefox
                    scrollbarWidth: 'thin',
                    scrollbarColor: `rgba(255,255,255,0.25) ${C.card}`,
                    '&, & *': {
                        scrollbarWidth: 'thin',
                        scrollbarColor: `rgba(255,255,255,0.25) ${C.card}`,
                    },
                    // Chrome / Edge / Safari
                    '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
                        width: '6px',
                        height: '6px',
                    },
                    '&::-webkit-scrollbar-track, & *::-webkit-scrollbar-track': {
                        backgroundColor: C.card,
                    },
                    '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
                        backgroundColor: 'rgba(255,255,255,0.25)',
                        borderRadius: '8px',
                    },
                    '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: 'rgba(255,255,255,0.4)',
                    },
                },
            }}
        >
            <Grid container spacing={2}>
                {/* ------------------- Phần tiêu đề dialog ---------------- */}
                <Grid size={{ xs: 12 }}>
                    <Stack direction='row' alignItems='center' spacing={1}>
                        <NewReleases sx={{ color: C.text }}/>
                        <Typography variant="h6" sx={{ color: C.text }}>Thông tin đơn hàng</Typography>
                    </Stack>
                </Grid>

                {/* ------------------- Phần thông tin ---------------- */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ fontSize: '15px', color: '#fff'}}>Mã đơn hàng</Typography>
                    <InputText
                        label=""
                        name="code"
                        value={formData.code}
                        type="text"
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Nội dung...."
                        disabled

                    />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography sx={{ fontSize: '15px', color: '#fff'}}>Tên đơn hàng</Typography>
                    <InputText
                        label=""
                        name="name"
                        value={formData.name}
                        type="text"
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Nội dung...."
                        error={!!errors.name}
                        helperText={errors.name}
                    />
                </Grid>
                <Grid size={{ xs: 12 }}>
                    <Typography sx={{ fontSize: '15px', color: '#fff'}}>Số lượng sản phẩm</Typography>
                    <InputText
                        label=""
                        name="productQuantity"
                        value={formData.productQuantity}
                        type="text"
                        onChange={handleInputChange}
                        margin="dense"
                        placeholder="Nhập số lượng sản phẩm...."
                        error={!!errors.productQuantity}
                        helperText={errors.productQuantity}
                    />
                </Grid>
                <Grid size={{ xs: 12 }} display='flex' justifyContent='space-between'>
                    <Typography sx={{ color: C.text }}>Danh sách sản phẩm</Typography>
                    <Typography sx={{ color: C.textMuted, fontSize: 14 }}>{formData.productQuantity} loại • {products.length} sản phẩm</Typography>
                </Grid>
                {/* ---------------- Danh sách sản phẩm (render động theo số lượng nhập) ---------------- */}
                {products.map((product, index) => (
                    <Grid key={index} size={{ xs: 12 }}>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 5.5 }}>
                                <Typography sx={{ fontSize: '15px', color: '#fff'}}>Sản phẩm {index + 1} <span style={{ color: C.red }}>*</span></Typography>
                                <InputSelect
                                    label=""
                                    name={`prod_${index}`}
                                    value={product.id}
                                    onChange={handleProductSelect}
                                    margin='dense'
                                    placeholder="Chọn sản phẩm..."
                                    options={allProducts}
                                    transformOptions={(data) =>
                                        data.map((item) => ({
                                            label: item.name,
                                            value: item.id
                                        }))
                                    }
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 2.5 }}>
                                <Typography sx={{ fontSize: '15px', color: '#fff'}}>Số lượng <span style={{ color: C.red }}>*</span></Typography>
                                <InputText
                                    label=""
                                    name={`prod_${index}_quantity`}
                                    value={product.quantity}
                                    type="text"
                                    onChange={handleProductFieldChange}
                                    margin="dense"
                                    placeholder="Số lượng..."
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Typography sx={{ fontSize: '15px', color: '#fff'}}>Mô tả</Typography>
                                <InputText
                                    label=""
                                    name={`prod_${index}_description`}
                                    value={product.description}
                                    type="text"
                                    onChange={handleProductFieldChange}
                                    margin="dense"
                                    placeholder="Mô tả..."
                                />
                            </Grid>
                        </Grid>
                    </Grid>
                ))}
                <Grid size={12}>
                    <Typography sx={{ color: C.text, fontSize: 15 }}>Ghi chú</Typography>
                    <InputText
                        label=""
                        name="note"
                        type="text"
                        onChange={handleInputChange}
                        multiline
                        rows={4}
                        margin="dense"
                        placeholder="Ví dụ: ưu tiên sản xuất trước ngày 05/12"
                    />
                </Grid>
                {/* ------------------- Button -------------------- */}
                <Grid size={{ xs: 12 }} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, my: 1.5}}>
                    <Typography sx={{ fontSize: 14, color: C.textMuted }}>Đơn mới có trạng thái Chờ phê duyệt</Typography>
                    <Stack direction='row' spacing={1.5}>
                        <Button
                            sx={{
                                bgcolor: C.cyan
                            }}
                            startIcon={<Add/>}
                            onClick={handleSubmit}
                        >
                            Tạo đơn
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
                </Grid>
            </Grid>
        </DialogComponent>
    )
}

export default AddProductionOrder;