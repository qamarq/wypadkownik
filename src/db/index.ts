import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";

// eslint-disable-next-line unicorn/prevent-abbreviations
export const db = drizzle({
  connection: {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    connectionString: process.env.DATABASE_URL!,
    ssl: false,
  },
});
