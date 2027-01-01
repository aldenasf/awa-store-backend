import Elysia, { t } from "elysia";
import { guardPlugin } from "../auth/plugin";
import {
    createCategory,
    deleteCategory,
    getCategory,
    listCategories,
    updateCategory,
} from "./service";

export const catalogRoutes = new Elysia({ prefix: "catalog" })
    .use(guardPlugin)
    .get("/categories", ({ query }) => listCategories(query.limit), {
        query: t.Object({
            limit: t.Numeric({ default: 100 }),
        }),
    })
    .get("/categories/:id", ({ params }) => getCategory(params.id), {
        params: t.Object({
            id: t.Numeric(),
        }),
    })
    .post(
        "/categories",
        ({ body }) => createCategory(body.name, body.description),
        {
            requireAdmin: true,
            body: t.Object({
                name: t.String(),
                description: t.Optional(t.Nullable(t.String())),
            }),
        },
    )
    .patch(
        "/categories/:id",
        ({ params, body }) =>
            updateCategory(params.id, body.name, body.description),
        {
            requireAdmin: true,

            params: t.Object({
                id: t.Numeric(),
            }),

            body: t.Object({
                name: t.Optional(t.Nullable(t.String())),
                description: t.Optional(t.Nullable(t.String())),
            }),
        },
    )
    .delete("/categories/:id", ({ params }) => deleteCategory(params.id), {
        requireAdmin: true,

        params: t.Object({
            id: t.Numeric(),
        }),
    });
