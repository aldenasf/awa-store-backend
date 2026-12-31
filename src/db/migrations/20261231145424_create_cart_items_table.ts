import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("cart_items", (t) => {
        t.increments("id").primary();
        t.integer("user_id")
            .checkPositive()
            .notNullable()
            .references("id")
            .inTable("users")
            .onDelete("CASCADE")
            .onUpdate("CASCADE");
        t.integer("product_id")
            .checkPositive()
            .notNullable()
            .references("id")
            .inTable("products")
            .onDelete("CASCADE")
            .onUpdate("CASCADE");
        t.integer("quantity").checkPositive().notNullable().defaultTo(1);
        t.timestamps(true, true);

        // clicking "add to cart" for a product should not add it again.
        // it should simply increment the quantity of the existing row
        t.unique(["user_id", "product_id"]);

        // quantity must be >=1
        t.check("?? >= 1", ["quantity"], "cart_items_quantity_min_1");
    });
}

export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("cart_items");
}
