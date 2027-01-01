import crypto from "node:crypto";
import { db } from "../../db/knex";
import type { UserRow } from "../../db/knex-tables";

export type PublicUser = Omit<
    UserRow,
    "password_hash" | "created_at" | "updated_at"
>;

export function toPublicUser(user: UserRow): PublicUser {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}

export async function hashPassword(plain: string) {
    return await Bun.password.hash(plain, {
        algorithm: "argon2id",
    });
}

export async function verifyPassword(plain: string, hash: string) {
    return await Bun.password.verify(plain, hash);
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days time-to-live

export async function createSession(userId: number) {
    const id = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await db("sessions").insert({
        id,
        user_id: userId,
        expires_at: expiresAt,
    });

    return { sessionId: id, expiresAt };
}

export async function deleteSession(sessionId?: string) {
    if (!sessionId) return;

    await db("sessions").where({ id: sessionId }).delete();
}

export async function getUsersByIds(ids: number[]): Promise<PublicUser[]> {
    return db("users").select("id", "name", "role", "email").whereIn("id", ids);
}

export async function getUserByEmail(
    email: string,
): Promise<UserRow | undefined> {
    return db("users")
        .select(
            "id",
            "name",
            "role",
            "email",
            "password_hash",
            "updated_at",
            "created_at",
        )
        .where({ email })
        .first();
}

export async function createUser(
    name: string,
    email: string,
    password_hash: string,
    role: "customer" | "admin" = "customer",
): Promise<PublicUser> {
    const [user] = await db("users")
        .insert({ name, email, password_hash, role })
        .returning(["id", "name", "email", "role"]);

    return user;
}
