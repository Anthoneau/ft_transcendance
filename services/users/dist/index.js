import { setupRoutes, startServer } from "./server.js";
import { initDb, } from "./db.js";
import { ensureUploadDir } from './uploads_utils.js';
//create folder for upload
await ensureUploadDir();
await initDb();
setupRoutes();
startServer();
