// content/posts の記事を microCMS へ一括投入する（移行時に1回だけ使う）。
// PUT は作成用のAPI。同じIDがすでにある場合の動きは公式ドキュメントに記載がないので、再実行しないこと。
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { domain, endpoint, request } from "./cms-common.mjs";

const key = process.env.MICROCMS_WRITE_API_KEY;
if (!domain || !key) {
  console.error("MICROCMS_SERVICE_DOMAIN と MICROCMS_WRITE_API_KEY を .env.local に設定してください");
  process.exit(1);
}

const dir = path.join(process.cwd(), "content", "posts");
const toIso = (date) =>
  date ? new Date(`${date}T00:00:00+09:00`).toISOString() : undefined;

const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
for (const file of files) {
  const id = file.replace(/\.md$/, "");
  const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
  const body = {
    title: data.title,
    description: data.description,
    body: content.trim(),
    date: toIso(data.date),
    updatedAt_: toIso(data.updatedAt),
    category: data.category,
    tags: (data.tags ?? []).join(",") || undefined,
    ogImage: data.ogImage,
    featured: data.featured ?? false,
    faq: (data.faq ?? []).map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n") || undefined,
  };
  await request(endpoint(`/${id}`), key, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  console.log(`投入: ${id}`);
  await new Promise((r) => setTimeout(r, 300));
}
console.log(`${files.length} 件を投入しました`);
