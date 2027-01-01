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
    name?: string | null | undefined,
    description?: string | null | undefined,
) {
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;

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
