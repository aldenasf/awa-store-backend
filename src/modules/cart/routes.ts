import Elysia, { t } from "elysia";
import { authPlugin, guardPlugin } from "../auth/plugin";
import { getProductsById } from "../catalog/service";
import {
    addCartItem,
    deleteCartItem,
    getCartItem,
    listCartItems,
    updateCartItem,
} from "./service";

export const cartRoutes = new Elysia({ prefix: "cart" })
    .use(authPlugin)
    .use(guardPlugin)
    .get("/", ({ user }) => listCartItems(user.id), {
        requireAuth: true,
    })
    .post(
        "/:id",
        async ({ user, body, params, status }) => {
            const [product] = await getProductsById([params.id]);

            if (!product) {
                return status("Not Found", "Product does not exist");
            }

            if (product.stock < 1) {
                return status("Conflict", "Product is out of stock");
            }

            if (product.stock < body.quantity) {
                return status(
                    "Conflict",
                    "Quantity is more than available stock",
                );
            }

            const existing = await getCartItem(user.id, product.id);

            if (existing && existing.quantity + body.quantity > product.stock) {
                return status(
                    "Conflict",
                    "Quantity is more than available stock",
                );
            }

            const cartItem = await addCartItem(
                user.id,
                params.id,
                body.quantity,
            );

            return status("Created", cartItem);
        },
        {
            requireAuth: true,
            params: t.Object({
                id: t.Integer({ minimum: 1 }),
            }),
            body: t.Object({
                quantity: t.Integer({ minimum: 1 }),
            }),
        },
    )
    .patch(
        "/:id",
        async ({ user, body, params, status }) => {
            const [product] = await getProductsById([params.id]);

            if (!product) {
                return status("Not Found", "Product does not exist");
            }

            if (product.stock < body.quantity) {
                return status(
                    "Conflict",
                    "Quantity is more than available stock",
                );
            }

            const updated = await updateCartItem(
                user.id,
                params.id,
                body.quantity,
            );

            if (!updated) {
                return status("Not Found", "Cart item does not exist");
            }

            return updated;
        },
        {
            requireAuth: true,
            params: t.Object({
                id: t.Integer({ minimum: 1 }),
            }),
            body: t.Object({
                quantity: t.Integer({ minimum: 0 }),
            }),
        },
    )
    .delete(
        "/:id",
        async ({ user, params, status }) => {
            const deleted = await deleteCartItem(user.id, params.id);

            if (!deleted) {
                return status("Not Found", "Cart item does not exist");
            }

            return deleted;
        },
        {
            requireAuth: true,
            params: t.Object({
                id: t.Integer({ minimum: 1 }),
            }),
        },
    );
