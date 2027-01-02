// Opening the database creates any missing tables and triggers.
const db = require("./database");

console.log("Database initialized successfully.");
db.close();
