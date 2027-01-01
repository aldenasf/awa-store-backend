import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("orders", (t) => {
        t.increments("id").primary();
        t.integer("user_id")
            .checkPositive()
            .references("id")
            .inTable("users")
            .onDelete("SET NULL")
            .onUpdate("CASCADE");
        t.enum("state", [
            "unconfirmed",
            "processing",
            "delivering",
            "arrived",
            "cancelled",
        ])
            .notNullable()
            .defaultTo("unconfirmed");
        t.integer("total_amount").checkPositive().notNullable();
        t.timestamps(true, true);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("orders");
}
