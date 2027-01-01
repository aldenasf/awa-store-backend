import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("products", (t) => {
        t.increments("id").primary();
        t.string("name").notNullable();
        t.integer("category_id")
            .checkPositive()
            .notNullable()
            .references("id")
            .inTable("categories")
            .onDelete("RESTRICT")
            .onUpdate("CASCADE");
        t.string("description").notNullable();
        t.integer("stock").notNullable().defaultTo(0);
        t.integer("price").notNullable().defaultTo(0);
        t.boolean("listed").notNullable().defaultTo(true);
        t.timestamps(true, true);
    });

    await knex.raw(`
        ALTER TABLE products
        ADD CONSTRAINT products_stock_non_negative CHECK (stock >= 0),
        ADD CONSTRAINT products_price_non_negative CHECK (price >= 0)
    `);
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("products");
}
