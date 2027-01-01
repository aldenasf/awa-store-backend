import { db } from "../../db/knex";

export async function listCartItems(userId: number) {
    return await db("cart_items")
        .where({ user_id: userId })
        .orderBy("updated_at", "desc");
}

export async function getCartItem(userId: number, productId: number) {
    const cartItem = await db("cart_items")
        .where({
            user_id: userId,
            product_id: productId,
        })
        .first();

    return cartItem;
}

export async function addCartItem(
    userId: number,
    productId: number,
    quantity: number = 1,
) {
    // try {
    //     const [cartItem] = await db("cart_items")
    //         .insert({
    //             user_id: userId,
    //             product_id: productId,
    //         })
    //         .returning("*");
    //     return cartItem;
    // } catch (err: any) {
    //     const pgCode = err?.code ?? err?.cause?.code;
    //     if (pgCode === "23505") {
    //         const [cartItem] = await db("cart_items")
    //             .where({
    //                 user_id: userId,
    //                 product_id: productId,
    //             })
    //             .increment("quantity", 1)
    //             .returning("*");

    //         return cartItem;
    //     }
    //     throw err;
    // }

    const [cartItem] = await db("cart_items")
        .insert({
            user_id: userId,
            product_id: productId,
            quantity,
        })
        .onConflict(["user_id", "product_id"])
        .merge({
            quantity: db.raw("cart_items.quantity + ?", [quantity]),
        })
        .returning("*");

    return cartItem;
}

export async function updateCartItem(
    userId: number,
    productId: number,
    quantity: number,
) {
    if (quantity === 0) {
        const deleted = await deleteCartItem(userId, productId);
        return deleted ? { ...deleted, quantity: 0 } : undefined;
    }

    const [cartItem] = await db("cart_items")
        .where({
            user_id: userId,
            product_id: productId,
        })
        .update({ quantity })
        .returning("*");

    return cartItem;
}

export async function deleteCartItem(userId: number, productId: number) {
    const [cartItem] = await db("cart_items")
        .where({
            user_id: userId,
            product_id: productId,
        })
        .delete()
        .returning("*");

    return cartItem;
}
