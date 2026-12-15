import Page from "@/components/Page";
import { ROLE } from "@/constants/roles";
import useAuth from "@/hooks/useAuth";
import ArchiveOrdersSale from "../ApplicationEmployee/ArchiveOrdersSale";

const ArchiveOrder = () => {
    const { profile} = useAuth();
    return(
        <Page title="Đơn lưu trữ">
            {profile?.role === ROLE.APPLICATION_EMPLOYEE && (
                <ArchiveOrdersSale/>
            )}
        </Page>
    )
}

export default ArchiveOrder;