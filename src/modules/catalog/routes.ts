import Elysia, { t } from "elysia";
import { authPlugin, guardPlugin } from "../auth/plugin";
import {
    createCategory,
    createProduct,
    deleteCategory,
    deleteProduct,
    getCategory,
    getProduct,
    listCategories,
    listProducts,
    updateCategory,
    updateProduct,
} from "./service";

export const catalogRoutes = new Elysia({ prefix: "catalog" })
    .use(authPlugin)
    .use(guardPlugin)
    .get("/categories", ({ query }) => listCategories(query.limit), {
        query: t.Object({
            limit: t.Numeric({ default: 100, minimum: 1, maximum: 500 }),
        }),
    })
    .get(
        "/categories/:id",
        async ({ params, status }) => {
            const category = await getCategory(params.id);

            if (!category)
                return status("Not Found", "Category does not exist");

            return category;
        },
        {
            params: t.Object({
                id: t.Numeric({ minimum: 1 }),
            }),
        },
    )
    .post(
        "/categories",
        async ({ body, status }) => {
            try {
                const category = await createCategory(
                    body.name,
                    body.description,
                );

                return status("Created", category);
            } catch (err: any) {
                const pgCode = err?.code ?? err?.cause?.code;
                if (pgCode === "23505")
                    return status(
                        "Conflict",
                        "Category with that name already exist",
                    );
                throw err;
            }
        },
        {
            requireAdmin: true,
            body: t.Object({
                name: t.String({ minLength: 1 }),
                description: t.Optional(t.Nullable(t.String())),
            }),
        },
    )
    .patch(
        "/categories/:id",
        async ({ params, body, status }) => {
            if (body.name === undefined && body.description === undefined)
                return status(
                    "Bad Request",
                    "At least one field must be provided",
                );

            try {
                const updated = await updateCategory(
                    params.id,
                    body.name,
                    body.description,
                );

                if (!updated)
                    return status("Not Found", "Category does not exist");

                return updated;
            } catch (err: any) {
                const pgCode = err?.code ?? err?.cause?.code;
                if (pgCode === "23505")
                    return status(
                        "Conflict",
                        "Category with that name already exist",
                    );
                throw err;
            }
        },
        {
            requireAdmin: true,

            params: t.Object({
                id: t.Numeric({ minimum: 1 }),
            }),

            body: t.Object({
                name: t.Optional(t.String({ minLength: 1 })),
                description: t.Optional(t.Nullable(t.String())),
            }),
        },
    )
    .delete(
        "/categories/:id",
        async ({ params, status }) => {
            try {
                const deleted = await deleteCategory(params.id);
                if (!deleted)
                    return status("Not Found", "Category does not exist");

                return deleted;
            } catch (err: any) {
                const pgCode = err?.code ?? err?.cause?.code;
                if (pgCode === "23503" || pgCode === "23001")
                    return status("Conflict", "Category still has products");
                throw err;
            }
        },
        {
            requireAdmin: true,

            params: t.Object({
                id: t.Numeric({ minimum: 1 }),
            }),
        },
    )
    .get(
        "/products",
        ({ user, query }) => listProducts(query.limit, user?.role === "admin"),
        {
            query: t.Object({
                limit: t.Numeric({ default: 100, minimum: 1, maximum: 500 }),
            }),
        },
    )
    .get(
        "/products/:id",
        async ({ user, params, status }) => {
            const product = await getProduct(params.id, user?.role === "admin");

            if (!product) return status("Not Found", "Product does not exist");

            return product;
        },
        {
            params: t.Object({
                id: t.Numeric({ minimum: 1 }),
            }),
        },
    )
    .post(
        "/products",
        async ({ body, status }) => {
            try {
                const product = await createProduct(
                    body.name,
                    body.category_id,
                    body.description,
                    body.stock,
                    body.price,
                    body.listed,
                );

                return status("Created", product);
            } catch (err: any) {
                const pgCode = err?.code ?? err?.cause?.code;
                if (pgCode === "23503")
                    return status("Bad Request", "Category does not exist");
                throw err;
            }
        },
        {
            requireAdmin: true,

            body: t.Object({
                name: t.String({ minLength: 1 }),
                category_id: t.Integer({ minimum: 1 }),
                description: t.String(),
                stock: t.Integer({ minimum: 0 }),
                price: t.Integer({ minimum: 0 }),
                listed: t.Boolean({ default: true }),
            }),
        },
    )
    .patch(
        "/products/:id",
        async ({ params, body, status }) => {
            if (
                body.name === undefined &&
                body.category_id === undefined &&
                body.description === undefined &&
                body.stock === undefined &&
                body.price === undefined &&
                body.listed === undefined
            )
                return status(
                    "Bad Request",
                    "At least one field must be provided",
                );

            try {
                const updated = await updateProduct(
                    params.id,
                    body.name,
                    body.category_id,
                    body.description,
                    body.stock,
                    body.price,
                    body.listed,
                );

                if (!updated)
                    return status("Not Found", "Product does not exist");

                return updated;
            } catch (err: any) {
                const pgCode = err?.code ?? err?.cause?.code;
                if (pgCode === "23503")
                    return status("Bad Request", "Category does not exist");
                throw err;
            }
        },
        {
            requireAdmin: true,

            params: t.Object({
                id: t.Numeric({ minimum: 1 }),
            }),

            body: t.Object({
                name: t.Optional(t.String({ minLength: 1 })),
                category_id: t.Optional(t.Integer({ minimum: 1 })),
                description: t.Optional(t.String()),
                stock: t.Optional(t.Integer({ minimum: 0 })),
                price: t.Optional(t.Integer({ minimum: 0 })),
                listed: t.Optional(t.Boolean()),
            }),
        },
    )
    .delete(
        "/products/:id",
        async ({ params, status }) => {
            const deleted = await deleteProduct(params.id);
            if (!deleted) return status("Not Found", "Product does not exist");

            return deleted;
        },
        {
            requireAdmin: true,

            params: t.Object({
                id: t.Numeric({ minimum: 1 }),
            }),
        },
    );
