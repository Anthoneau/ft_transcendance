import { setupRoutes, startServer } from "./server.js";
import { initDb, } from "./db.js";
initDb();
setupRoutes();
startServer();
