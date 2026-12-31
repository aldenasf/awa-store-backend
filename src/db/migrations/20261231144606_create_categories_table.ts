import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("categories", (t) => {
        t.increments("id").primary();
        t.string("name").notNullable().unique();
        t.string("description");
        t.timestamps(true, true);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("categories");
}
