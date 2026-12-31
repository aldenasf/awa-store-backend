import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("order_items", (t) => {
        t.increments("id").primary();
        t.integer("order_id")
            .checkPositive()
            .notNullable()
            .references("id")
            .inTable("orders")
            .onDelete("RESTRICT")
            .onUpdate("RESTRICT");
        t.integer("product_id")
            .checkPositive()
            .references("id")
            .inTable("products")
            .onDelete("SET NULL")
            .onUpdate("CASCADE");
        t.string("product_name").notNullable();
        t.integer("unit_price").checkPositive().notNullable();
        t.integer("quantity").checkPositive().notNullable();
        t.integer("line_subtotal").checkPositive().notNullable();

        t.timestamps(true, true);
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("order_items");
}
