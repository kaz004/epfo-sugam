import { createApp } from "../src/backend/app.js";
import { setupDatabase } from "../src/backend/data/database.js";

const app = createApp();
let ready = false;

export default async function handler(req, res) {
  if (!ready) {
    await setupDatabase({ reset: false });
    ready = true;
  }
  return app(req, res);
}
