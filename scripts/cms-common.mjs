// microCMS との受け渡しで共通の処理
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), false, { info() {}, error: console.error });

export const domain = process.env.MICROCMS_SERVICE_DOMAIN;

export function endpoint(suffix = "") {
  return `https://${domain}.microcms.io/api/v1/posts${suffix}`;
}

export async function request(url, key, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: { "X-MICROCMS-API-KEY": key, "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error(`microCMS ${res.status} ${url}\n${await res.text()}`);
  }
  return res.json();
}
