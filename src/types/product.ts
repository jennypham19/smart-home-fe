export interface ProductPayload{
    skuCode: string,
    name: string,
    brand: string,
    amount: number,
    category: string,
    status: string
}

export interface CategoryPayload {
    name: string,
    parentId: string | null,
    color: string,
    icon: string | null,
    description: string | null
}

export interface IProduct{
    id: string,
    skuCode: string,
    name: string,
    brand: string,
    amount: number,
    category: string,
    status: string,
    createdAt?: string,
    updatedAt?: string,
}