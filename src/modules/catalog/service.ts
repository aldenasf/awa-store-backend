import { db } from "../../db/knex";

export async function listCategories(limit: number = 100) {
    return await db("categories").select().limit(limit);
}

export async function getCategory(id: number) {
    return await db("categories").where({ id }).first();
}

export async function createCategory(name: string, description: string | null) {
    const [category] = await db("categories")
        .insert({ name, description })
        .returning("*");

    return category;
}

export async function updateCategory(
    id: number,
    name: string,
    description: string | null,
) {
    const [category] = await db("categories")
        .where({ id })
        .update({
            name,
            description,
        })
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
