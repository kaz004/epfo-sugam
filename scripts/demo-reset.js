import { setupDatabase } from "../src/backend/data/database.js";

await setupDatabase({ reset: true });
console.log("Demo database reset and fictional profiles seeded.");
