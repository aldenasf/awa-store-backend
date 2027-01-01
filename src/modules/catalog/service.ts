import { db } from "../../db/knex";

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

export async function listProducts(limit: number = 100) {
    return await db("products")
        .select(
            "id",
            "name",
            "category_id",
            "description",
            "price",
            "stock",
            "updated_at",
            "created_at",
        )
        .where({ listed: true })
        .limit(limit);
}

export async function getProduct(id: number) {
    return await db("products")
        .select(
            "id",
            "name",
            "category_id",
            "description",
            "price",
            "stock",
            "updated_at",
            "created_at",
        )
        .where({ id })
        .andWhere({ listed: true })
        .first();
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
