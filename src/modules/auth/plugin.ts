import Elysia from "elysia";
import { db } from "../../db/knex";

export const authPlugin = new Elysia({ name: "auth" }).derive(
    { as: "scoped" },
    async ({ cookie }) => {
        const rawSid = cookie.sid?.value;
        if (typeof rawSid !== "string" || rawSid.length === 0) {
            return { user: null };
        }
        const sid = rawSid;

        const session = await db("sessions")
            .where({ id: sid })
            .andWhere("expires_at", ">", new Date())
            .first();

        if (!session) return { user: null };

        const user = await db("users")
            .select("id", "name", "email", "role")
            .where({ id: session.user_id })
            .first();

        return { user: user ?? null };
    },
);

export const guardPlugin = new Elysia({ name: "guard" }).use(authPlugin).macro({
    requireAuth: {
        resolve({ user, status }) {
            if (!user) return status(401, "Unauthorized");
            return { user };
        },
    },

    requireAdmin: {
        resolve({ user, status }) {
            if (!user) return status(401, "Unauthorized");
            if (user.role !== "admin") return status(403, "Forbidden");
            return { user };
        },
    },
});
