import "knex";

export type UserRole = "customer" | "admin";

export interface UserRow {
    id: number;
    name: string;
    email: string;
    password_hash: string;
    role: UserRole;
    updated_at: Date;
    created_at: Date;
}

export interface CategoriesRow {
    id: number;
    name: string;
    description: string | null;
    updated_at: Date;
    created_at: Date;
}

export interface ProductsRow {
    id: number;
    name: string;
    category_id: number;
    description: string;
    stock: number;
    price: number;
    listed: boolean;
    updated_at: Date;
    created_at: Date;
}

export interface CartItemsRow {
    id: number;
    user_id: number;
    product_id: number;
    quantity: number;
    updated_at: Date;
    created_at: Date;
}

export interface OrdersRow {
    id: number;
    user_id: number | null;
    state:
        | "unconfirmed"
        | "processing"
        | "delivering"
        | "arrived"
        | "cancelled";
    total_amount: number;
    updated_at: Date;
    created_at: Date;
}

export interface OrderItemsRow {
    id: number;
    order_id: number;
    product_id: number | null;
    product_name: string;
    unit_price: number;
    quantity: number;
    line_subtotal: number;
    updated_at: Date;
    created_at: Date;
}

export interface SessionsRow {
    id: string;
    user_id: number;
    expires_at: Date;
    created_at: Date;
}

declare module "knex/types/tables" {
    interface Tables {
        users: UserRow;
        categories: CategoriesRow;
        products: ProductsRow;
        cart_items: CartItemsRow;
        orders: OrdersRow;
        order_items: OrderItemsRow;
        sessions: SessionsRow;
    }
}
