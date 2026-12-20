// microCMS の記事を .cms-posts/*.md に書き出す（npm run build の前に自動で実行される）。
// 環境変数が無ければ何もせず、サイトは今まで通り content/posts を読む。
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { domain, endpoint, request } from "./cms-common.mjs";

const OUT_DIR = path.join(process.cwd(), ".cms-posts");
const key = process.env.MICROCMS_API_KEY;

// 前回の取得結果が残っていると古い記事を読み続けるので、毎回消す
fs.rmSync(OUT_DIR, { recursive: true, force: true });

if (!domain || !key) {
  console.log("[cms] 未設定のため content/posts を使います");
  process.exit(0);
}

// 日付フィールドはUTCで返るので、日本時間の YYYY-MM-DD にする
const toDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" })
    : undefined;

// "Q: 質問" / "A: 回答" を並べた形式
function parseFaq(text = "") {
  const items = [];
  let current;
  let field;
  for (const line of text.split(/\r?\n/)) {
    const head = line.match(/^([QA])[:：]\s*(.*)$/);
    if (head) {
      field = head[1].toLowerCase();
      if (field === "q") items.push((current = { q: "", a: "" }));
      if (current) current[field] = head[2];
    } else if (current && line.trim()) {
      current[field] += `\n${line}`;
    }
  }
  return items.filter((item) => item.q && item.a);
}

const contents = [];
for (let offset = 0; ; offset += 100) {
  const page = await request(endpoint(`?limit=100&offset=${offset}`), key);
  contents.push(...page.contents);
  if (contents.length >= page.totalCount || page.contents.length === 0) break;
}

// 0件のまま公開すると記事が全部消えるので、ビルドを失敗させて前の版を残す
if (contents.length === 0) throw new Error("[cms] 記事が0件です");

fs.mkdirSync(OUT_DIR);
for (const post of contents) {
  const missing = ["title", "description", "body", "date", "category"].filter(
    (name) => !post[name],
  );
  if (missing.length) {
    throw new Error(`[cms] ${post.id}: 未入力 ${missing.join(", ")}`);
  }

  const faq = parseFaq(post.faq);
  const data = {
    title: post.title,
    description: post.description,
    date: toDate(post.date),
    updatedAt: toDate(post.updatedAt_),
    category: post.category,
    tags: (post.tags ?? "").split(/[,、]/).map((t) => t.trim()).filter(Boolean),
    ogImage: post.ogImage || undefined,
    featured: post.featured ?? false,
    faq: faq.length ? faq : undefined,
  };
  for (const name of Object.keys(data)) {
    if (data[name] === undefined) delete data[name];
  }
  fs.writeFileSync(
    path.join(OUT_DIR, `${post.id}.md`),
    matter.stringify(post.body, data),
  );
}
console.log(`[cms] microCMS から ${contents.length} 件を取得しました`);
