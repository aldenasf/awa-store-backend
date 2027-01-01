import { db } from "../../db/knex";
import { ProductsRow } from "../../db/knex-tables";

export async function listCategories(limit: number = 100) {
    return await db("categories").select().limit(limit);
}

export async function getCategory(id: number) {
    return await db("categories").where({ id }).first();
}

export async function createCategory(
    name: string,
    description: string | null | undefined,
) {
    const [category] = await db("categories")
        .insert({ name, description })
        .returning("*");

    return category;
}

export async function updateCategory(
    id: number,
    name?: string | undefined,
    description?: string | null | undefined,
) {
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;

    if (Object.keys(updates).length === 0) {
        return db("products").where({ id }).first();
    }

    const [category] = await db("categories")
        .where({ id })
        .update(updates)
        .returning("*");

    return category;
}

export async function deleteCategory(id: number) {
    const [category] = await db("categories")
        .where({ id })
        .delete()
        .returning("*");
    return category;
}

const BASE_PRODUCT_COLUMNS = [
    "id",
    "name",
    "category_id",
    "description",
    "price",
    "stock",
    "updated_at",
    "created_at",
] as const;

function productColumns(includeListed: boolean) {
    return includeListed
        ? ([...BASE_PRODUCT_COLUMNS, "listed"] as const)
        : BASE_PRODUCT_COLUMNS;
}

export async function listProducts(
    limit: number = 100,
    showUnlisted: boolean = false,
) {
    return await db("products")
        .select(...productColumns(showUnlisted))
        .limit(limit)
        .modify((qb) => {
            if (!showUnlisted) qb.where({ listed: true });
        });
}

export async function getProduct(id: number, showUnlisted: boolean = false) {
    return await db("products")
        .select(...productColumns(showUnlisted))
        .where({ id })
        .modify((qb) => {
            if (!showUnlisted) qb.where({ listed: true });
        })
        .first();
}

export async function getProductsById(
    productIds: number[],
    showUnlisted: boolean = false,
): Promise<ProductsRow[]> {
    const ids = [...new Set(productIds)];
    if (ids.length === 0) return [];

    return await db("products")
        .select(BASE_PRODUCT_COLUMNS)
        .whereIn("id", ids)
        .modify((qb) => {
            if (!showUnlisted) qb.where({ listed: true });
        });
}

export async function createProduct(
    name: string,
    category_id: number,
    description: string,
    stock: number,
    price: number,
    listed: boolean = true,
) {
    const [product] = await db("products")
        .insert({ name, category_id, description, stock, price, listed })
        .returning("*");

    return product;
}

export async function updateProduct(
    id: number,
    name?: string,
    category_id?: number,
    description?: string,
    stock?: number,
    price?: number,
    listed?: boolean,
) {
    const updates: Record<string, unknown> = {};

    if (name !== undefined) updates.name = name;
    if (category_id !== undefined) updates.category_id = category_id;
    if (description !== undefined) updates.description = description;
    if (stock !== undefined) updates.stock = stock;
    if (price !== undefined) updates.price = price;
    if (listed !== undefined) updates.listed = listed;

    if (Object.keys(updates).length === 0) {
        return db("products").where({ id }).first();
    }

    const [product] = await db("products")
        .where({ id })
        .update(updates)
        .returning("*");

    return product;
}

export async function deleteProduct(id: number) {
    const [product] = await db("products")
        .where({ id })
        .delete()
        .returning("*");
    return product;
}
