"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const server_js_1 = require("./server.js");
const db_js_1 = require("./db.js");
(0, db_js_1.initDb)();
(0, server_js_1.setupRoutes)();
(0, server_js_1.startServer)();
