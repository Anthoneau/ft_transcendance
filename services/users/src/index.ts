
import { setupRoutes, startServer } from "./server.js"
import {initDb, } from "./db.js"
import { initTournamentDb } from "./tournament.js";

initDb()
initTournamentDb()
setupRoutes()
startServer()
