import Elysia, { t } from "elysia";
import { guardPlugin } from "./plugin";
import type { PublicUser } from "./service";
import {
    createSession,
    createUser,
    deleteSession,
    getUserByEmail,
    hashPassword,
    toPublicUser,
    verifyPassword,
} from "./service";

export const authRoutes = new Elysia({ prefix: "auth" })
    .use(guardPlugin)
    .post(
        "register",
        async ({ cookie, body, status }) => {
            const email = body.email.trim().toLowerCase();
            const name = body.name;

            const existing = await getUserByEmail(email);
            if (existing) return status("Conflict"); // 409

            const passwordHash = await hashPassword(body.password);

            let user: PublicUser;
            try {
                user = await createUser(name, email, passwordHash);

                // biome-ignore lint/suspicious/noExplicitAny: idfk
            } catch (err: any) {
                const pgCode = err?.code ?? err?.cause?.code;
                if (pgCode === "23505") return status("Conflict");
                throw err;
            }

            if (!user) return status("Internal Server Error");

            const { sessionId, expiresAt } = await createSession(user.id);

            cookie.sid.set({
                value: sessionId,
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                expires: expiresAt,
            });

            return status(201, user);
        },
        {
            body: t.Object({
                email: t.String({ format: "email" }),
                name: t.String(),
                password: t.String(),
            }),
        },
    )
    .post(
        "login",
        async ({ cookie, body, status }) => {
            const email = body.email.trim().toLowerCase();
            const password = body.password;

            const user = await getUserByEmail(email);
            if (!user) return status("Unauthorized"); // user with email not found

            const verify = await verifyPassword(password, user.password_hash);
            if (!verify) return status("Unauthorized"); // incorrect password

            const oldSid = cookie.sid?.value;
            if (typeof oldSid === "string" && oldSid.length > 0) {
                await deleteSession(oldSid);
            }

            const { sessionId, expiresAt } = await createSession(user.id);

            cookie.sid.set({
                value: sessionId,
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                expires: expiresAt,
            });

            return status(200, toPublicUser(user));
        },
        {
            body: t.Object({
                email: t.String({ format: "email" }),
                password: t.String(),
            }),
        },
    )
    .post("logout", async ({ cookie, status }) => {
        const oldSid = cookie.sid?.value;
        if (typeof oldSid === "string" && oldSid.length > 0) {
            await deleteSession(oldSid);
        }

        cookie.sid.remove();
        return status(200);
    })
    .get(
        "me",
        ({ user, status }) => {
            return status(200, user);
        },
        {
            requireAuth: true,
        },
    );
