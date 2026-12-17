import { PaginatedResponse } from "@/services/base-service";
import { HttpResponse } from "@/types/common";
import { debounce } from "lodash";
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

interface FetchParams {
    id: string;
    page: number;
    limit: number;
    searchTerm?: string;
    status?: string;
}

export const useGetData = <T>(
    fn: (params: FetchParams) => Promise<HttpResponse<PaginatedResponse<T>>>,
    rowsPerPage: number = 10,
    id: string,
    status?: string 
) => {
    const [listData, setListData] = useState<T[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Lưu request mới nhất
    const latestFetchRef = useRef<number>(0);

    // Tránh việc fn thay đổi reference làm hook fetch liên tục
    const fnRef = useRef(fn);
    fnRef.current = fn

    // Hàm gọi API
    const fetchData = useCallback(async(id: string, page: number, limit: number, status?: string, searchTerm?: string) => {
        const fetchId = ++latestFetchRef.current;
        setLoading(true);
        setError(null)
        try {
            const res = await fnRef.current({ id: id, page: page, limit: limit,  status: status, searchTerm: searchTerm });
            // Chặn kết quả cũ ghi đè khi debounce bị overlap, chỉ nhận kết quả của request mới nhất
            if (latestFetchRef.current !== fetchId) return;

            const data = res.data?.data as any as T[];
            const total = res.data?.total as any as number;

            setListData(data);
            setTotal(total)
        } catch (error: any) {
            if (latestFetchRef.current !== fetchId) return;
            setError(error.message);
            setListData([]);
            setTotal(0)
        }finally {
            if (latestFetchRef.current === fetchId) {
                setLoading(false);
            }
        }
        // Dùng fnRef.current (luôn là bản mới nhất) nên không cần fn trong deps.
        // Để [] giúp fetchData ổn định, tránh tái tạo gây fetch lặp vô hạn.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const debounceGet = useMemo(
        () => debounce((id: string, page: number, limit: number, status?: string, searchTerm?: string) => {
            fetchData(id, page, limit, status, searchTerm);
        }, 500),
        [fetchData]
    )

    // Lần đầu hoặc khi page/status/curator thay đổi -> fetch ngay, fetch khi id, page, limit hoặc searchTerm thay đổi
    useEffect(() => {
        debounceGet.cancel();

        // Guard: chưa có id (vd profile chưa load xong) thì không gọi API
        if (!id) return;

        if (searchTerm.trim()) {
            // Có tìm kiếm -> debounce, kèm theo status đang lọc
            debounceGet(id, page, rowsPerPage, status, searchTerm.trim());
        } else {
            // Không tìm kiếm -> fetch ngay, vẫn kèm status (lọc theo trạng thái)
            fetchData(id, page, rowsPerPage, status);
        }

        return () => {
            debounceGet.cancel();

            // Vô hiệu hóa request cũ khi dependencies thay đổi
            latestFetchRef.current++;
        };
    }, [id, page, rowsPerPage, searchTerm, fetchData, debounceGet, status]);

    // Chuyển trang
    const handlePageChange = useCallback((newPage: number) => {
        setPage(newPage);
    }, []);

    // Tìm kiếm và reset trang
    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
        setPage(1);
    }, []);

    // Reset dữ liệu phân trang
    const resetPagination = useCallback(() => {
        setPage(1);
        setSearchTerm("");
    }, []);

    return {
        listData,
        searchTerm,
        loading,
        error,
        handlePageChange,
        handleSearch,
        total,
        page,
        rowsPerPage,
        fetchData,
        setPage,
        setLoading,
        setListData,
        resetPagination
    }
}