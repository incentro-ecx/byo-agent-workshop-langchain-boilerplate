/**
 * Product seed script for populating the database with sample menu items.
 * Run with: pnpm --filter mcp run seed
 * @module db/seeds/products
 */
import { createLogger } from "@email-order-intake/logger";
import { neon } from "@neondatabase/serverless";
import { env } from "../../env";

const logger = createLogger("seed");

/**
 * Sample product data for seeding the database.
 * Includes soups, appetizers, and main dishes with their menu numbers and prices.
 */
const products = [
  // Soep
  {
    id: "4",
    title: "Tomatensoep",
    description: "Klassieke tomatensoep",
    category: "soep",
    price: 5.30,
  },
  // Voorgerechten
  {
    id: "12",
    title: "Mini loempia (6 stuks)",
    description: "Krokante mini loempia's gevuld met groenten",
    category: "voorgerecht",
    price: 4.70,
  },
  {
    id: "26",
    title: "Saté Ajam (3 stokjes)",
    description: "Gegrilde kipspiesjes met pindasaus",
    category: "voorgerecht",
    price: 6.60,
  },
  // Hoofdgerechten
  {
    id: "46",
    title: "Peking eend",
    description: "Krokant gebakken eend op Pekingse wijze",
    category: "hoofdgerecht",
    price: 23.20,
  },
  {
    id: "80",
    title: "Nasi Goreng met 3 stokjes saté",
    description: "Gebakken rijst met groenten, ei en 3 kipspiesjes",
    category: "hoofdgerecht",
    price: 17.30,
  },
  {
    id: "87",
    title: "Bami Goreng met 3 stokjes saté",
    description: "Gebakken noedels met groenten, ei en 3 kipspiesjes",
    category: "hoofdgerecht",
    price: 17.30,
  },
  {
    id: "103",
    title: "Foe Yong Hai met vlees",
    description: "Chinese omelet met vlees in zoetzure saus",
    category: "hoofdgerecht",
    price: 17.10,
  },
  {
    id: "108",
    title: "Tjap Tjoy met varkenshaas",
    description: "Roergebakken groenten met varkenshaas",
    category: "hoofdgerecht",
    price: 18.70,
  },
  {
    id: "142",
    title: "Babi Pangang",
    description: "Krokant geroosterd varkensvlees in zoete saus",
    category: "hoofdgerecht",
    price: 18.70,
  },
  {
    id: "151",
    title: "Kantonese Koe Lou Kai",
    description: "Kantonese zoetzure kip met ananas en paprika",
    category: "hoofdgerecht",
    price: 21.10,
  },
];

/**
 * Seeds the database with product data using upsert logic.
 * Inserts new products or updates existing ones based on ID.
 * Runs within a transaction and rolls back on any failure.
 */
async function seed() {
  const databaseUrl = env.ORDER_DATABASE_URL;
  if (!databaseUrl) {
    logger.error("ORDER_DATABASE_URL not set");
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  logger.info("Seeding products...");

  try {
    await sql`BEGIN`;

    let inserted = 0;
    let updated = 0;

    for (const product of products) {
      const result = await sql`
        INSERT INTO products (id, title, description, category, price)
        VALUES (${product.id}, ${product.title}, ${product.description}, ${product.category}, ${product.price})
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          description = EXCLUDED.description,
          category = EXCLUDED.category,
          price = EXCLUDED.price
        RETURNING (xmax = 0) AS inserted
      `;

      if (result[0]?.inserted) {
        inserted++;
      } else {
        updated++;
      }
    }

    await sql`COMMIT`;

    logger.info({ inserted, updated }, "Products seeded");
  } catch (error) {
    await sql`ROLLBACK`;
    logger.error({ err: error }, "Products seed failed, rolled back");
    process.exit(1);
  }
}

seed().catch((err) => logger.error({ err }, "Seed error"));
