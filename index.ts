import "dotenv/config";
import express from "express";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma";

const app = express();
const PORT = process.env.PORT || 8888;

// データベース接続の設定（さっき成功した設定じゃぞ！）
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// EJS を使う設定
app.set("view engine", "ejs");
app.set("views", "./views");
// フォームから送られたデータを受け取る設定
app.use(express.urlencoded({ extended: true }));

// メイン画面：ユーザー一覧を表示する
app.get("/", async (req, res) => {
  const users = await prisma.user.findMany();
  res.render("index", { users });
});

// ユーザー追加処理
app.post("/users", async (req, res) => {
  const name = req.body.name;
  const age = req.body.age ? parseInt(req.body.age) : null; // 文字列を数字に変えるのじゃ
  if (name) {
    await prisma.user.create({ data: { name, age } });
  }
  res.redirect("/");
});

app.listen(PORT, () => {
  console.log(`Webサーバーが起動したぞ！: http://localhost:${PORT}`);
});
