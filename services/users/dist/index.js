"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const server_js_1 = require("./server.js");
const friend_server_js_1 = require("./friend_server.js");
const db_js_1 = require("./db.js");
const friend_db_js_1 = require("./friend_db.js");
const uploads_utils_js_1 = require("./uploads_utils.js");
const tournament_js_1 = require("./tournament.js");
//create folder for upload
await (0, uploads_utils_js_1.ensureUploadDir)();
await (0, db_js_1.initDb)();
await (0, tournament_js_1.initTournamentDb)();
await (0, friend_db_js_1.friendsTable)();
(0, server_js_1.setupRoutes)();
(0, friend_server_js_1.setupFriendsRoutes)(server_js_1.server);
(0, server_js_1.startServer)();
