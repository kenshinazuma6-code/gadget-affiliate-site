# microCMS 接続手順

仕組み: `npm run build` の前に microCMS の記事を `.cms-posts/` に書き出し、サイトはそれを読む。
環境変数が無ければ、今まで通り `content/posts` を読む。

## 1. サービスとAPIを作る（管理画面）
https://microcms.io で登録してサービスを作り、API を追加する。
エンドポイントは `posts`、型は **リスト形式**。

| フィールドID | 表示名 | 種類 | 必須 |
| --- | --- | --- | --- |
| title | タイトル | テキストフィールド | ○ |
| description | 説明文 | テキストエリア | ○ |
| body | 本文（Markdown） | テキストエリア | ○ |
| date | 公開日 | 日時 | ○ |
| updatedAt_ | 更新日 | 日時 | |
| category | カテゴリ | テキストフィールド | ○ |
| tags | タグ（カンマ区切り） | テキストフィールド | |
| ogImage | OG画像URL | テキストフィールド | |
| featured | おすすめ | 真偽値 | |
| faq | よくある質問 | テキストエリア | |

- 更新日は `updatedAt_`（末尾にアンダースコア）。`updatedAt` は microCMS が自動で使う名前のため。
- 本文はリッチエディタにしない（`[compare:...]` などの記法が崩れる）。
- faq は `Q: 質問` と `A: 回答` を行で並べる。
- 記事のコンテンツIDが URL（`/posts/ID`）になる。新規記事では半角英数とハイフンで指定する。

## 2. .env.local に追記
```
MICROCMS_SERVICE_DOMAIN=サービスID（https://〇〇.microcms.io の〇〇）
MICROCMS_API_KEY=GET権限のキー
MICROCMS_WRITE_API_KEY=PUT権限を付けたキー（移行用。Vercelには入れない）
```

## 3. 移行と確認
```
npm run cms:migrate
```
```
npm run build
```
`[cms] microCMS から 21 件を取得しました` と出れば接続できている。
移行は1回だけ。同じIDがすでにある状態で再実行した場合の動きは、公式ドキュメントに記載がない。
途中で失敗したら、投入済みの記事を管理画面で削除してからやり直す。
移行後は、移行用キーの PUT 権限を外す。

手元の `npm run dev` に管理画面の変更を反映するときは `npm run cms:pull`。
`content/posts` に戻して確認したいときは `.cms-posts` を削除する。

## 4. 本番
1. Vercel の環境変数に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` を追加する。
2. Vercel の Settings → Git → Deploy Hooks でフックURLを作る。
3. microCMS の API設定 → Webhook → Vercel にそのURLを登録する。公開のたびに再ビルドされる。

取得に失敗する、記事が0件、必須項目が空、のいずれかならビルドが失敗し、前の版が公開されたままになる。
