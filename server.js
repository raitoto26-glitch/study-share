const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const db = new sqlite3.Database("database.db");

app.use(express.json());
app.use(express.static("public"));

db.serialize(() => {

  db.run(`
    CREATE TABLE IF NOT EXISTS threads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thread_id INTEGER,
      content TEXT,
      name TEXT
    )
  `);

});


// スレ一覧取得
app.get("/threads", (req, res) => {

  db.all(
    "SELECT * FROM threads",
    (err, rows) => {
      res.json(rows);
    }
  );

});


// スレ作成
app.post("/threads", (req, res) => {

  const { title } = req.body;

  db.run(
    "INSERT INTO threads (title) VALUES (?)",
    [title],
    () => {
      res.send("thread created");
    }
  );

});


// コメント取得
app.get("/threads/:id/comments", (req, res) => {

  const threadId = req.params.id;

  db.all(
    "SELECT * FROM comments WHERE thread_id = ?",
    [threadId],
    (err, rows) => {
      res.json(rows);
    }
  );

});


// コメント投稿
app.post("/threads/:id/comments", (req, res) => {

  const threadId = req.params.id;

  const { content, name } = req.body;

  db.run(
    "INSERT INTO comments (thread_id, content, name) VALUES (?, ?, ?)",
    [threadId, content, name || "名無し"],
    () => {
      res.send("comment added");
    }
  );

});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("server running");
});