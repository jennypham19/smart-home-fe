// Input

import { Dayjs } from "dayjs";


// Payload
export interface OrderPayload {
    code: string;
    name: string;
    productQuantity: any;
    note: string | null,
    createdDate: Dayjs
    createdBy: string | null,
    productsOrder:{
        skuCode: string,
        name: string,
        quantity: any,
        description: string | null
    }[],
}

export interface DeliveryOrderPayload {
    deliveryOrderCode: string,
    deliveryDate: Dayjs | null,
    shippingCarrier: string | null,
    shippingFee: any,
    createdBy: string | null,
    orderId: string
}

interface DeliveryPersonPayload{
    nameDeliveryPerson: string,
    phoneDeliveryPerson: string,
    licensePlate: string,
    addressGetDelivery: string,
}

interface RecipientPayload{
    nameRecipient: string,
    phoneRecipient: string,
    addressReceivedDelivery: string,
}

export interface BodyPayload{
    deliveryOrder: DeliveryOrderPayload,
    deliveryPerson: DeliveryPersonPayload,
    recipient: RecipientPayload
}

export interface ApprovedPayload {
    status: string,
    approvedStatus: string,
    approvedBy: string,
    approvedDate: Dayjs
}

export interface RejectedPayload {
    type: string,
    status: string,
    approvedStatus: string,
    approvedBy: string, 
    reasonRejected: string, 
    rejectedDate: Dayjs
}
// Output
export interface IOrder{
    id: string,
    code: string,
    name: string,
    productQuantity: any,
    process: number,
    status: string,
    createdBy: {
        fullName: string,
        role: string
    },
    approvedBy: {
        fullName: string,
        role: string
    },
    assignedTo: {
        fullName: string,
        role: string
    },
    isOrderShippingCreated: boolean,
    isApproved: boolean,
    isRejected: boolean,
    reasonRejected: string,
    isArchived: boolean,
    packingDate: string | null,
    createdDate: string,
    approvedDate: string | null,
    note: string,
    cancelledReason: string,
    rejectedDate: string | null,
    approvedStatus: string,
    createdAt?: string,
    updatedAt?: string,
    products: {
        id: string,
        name: string,
        skuCode: string,
        quantity: any,
        description: string,
        isChecked: boolean,
        createdAt?: string,
        updatedAt?: string, 
    }[]
}

export interface IExchangeOrder{
    id: string,
    deliveryOrderCode: string,
    deliveryOrderName: string,
    isRejected: boolean,
    reasonRejected: string,
    rejectedDate: string | null,
    order: IOrder,
    createdBy: {
        fullName: string,
        role: string
    },
    approvedBy: {
        fullName: string,
        role: string
    },
    assignedTo: {
        fullName: string,
        role: string
    },
    deliveryPerson: {
        id: string,
        fullName: string,
        phone: string,
        vehicleType: string,
        licensePlate: string
    },
    recipient: {
        id: string,
        fullName: string,
        phone: string,
        email: string | null,
        address: string    
    },
    deliveryDate: string,
    deliveryStatus: string,
    shippingFee: string,
    shippingCarrier: string,
    address: string,
    approvedStatus: string,
    createdAt: string,
    updatedAt: string
    
}

export interface ICancellationTicket{
    id: string,
    status: string,
    createdDate: string,
    approvedDate: string,
    createdBy: {
        id: string,
        fullName: string,
        role: string
    },
    approvedBy: {
        id: string,
        fullName: string,
        role: string
    },
    order: IOrder,
    createdAt: string,
    updatedAt: string
}


export interface IArchiveOrder{
    id: string,
    order: {
        code: string,
        name: string,
        productQuantity: number
    },
    archivedDate: string,
    archiveBy: {
        fullName: string,
        role: string
    },
    archivedReason: string,
    note: string,
    type: string,
    status: string,
    createdAt: string,
    updatedAt: string
}