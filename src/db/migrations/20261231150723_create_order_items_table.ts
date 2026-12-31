import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("order_items", (t) => {
        t.increments("id").primary();
        t.integer("order_id")
            .unsigned()
            .notNullable()
            .references("id")
            .inTable("orders")
            .onDelete("RESTRICT")
            .onUpdate("RESTRICT");
        t.integer("product_id")
            .unsigned()
            .references("id")
            .inTable("products")
            .onDelete("SET NULL")
            .onUpdate("CASCADE");
        t.string("product_name").notNullable();
        t.integer("unit_price").unsigned().notNullable();
        t.integer("quantity").unsigned().notNullable();
        t.integer("line_subtotal").unsigned().notNullable();

        t.timestamps(true, true);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("order_items");
}
