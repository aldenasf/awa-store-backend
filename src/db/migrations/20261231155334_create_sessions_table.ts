import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("sessions", (t) => {
        t.string("id", 128).primary();
        t.integer("user_id")
            .checkPositive()
            .notNullable()
            .references("id")
            .inTable("users")
            .onDelete("CASCADE");
        t.timestamp("expires_at", { useTz: true }).notNullable();
        t.timestamp("created_at").defaultTo(knex.fn.now());
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("sessions");
}
