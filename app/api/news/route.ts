import { NextResponse } from "next/server";
import { fetchNews } from "@/app/lib/news";

// NEWS ボックス用に Zenn / Qiita / note の投稿をまとめて返す。
// 取得とキャッシュの方針は /api/contributions と揃えている（1 時間ごとに取り直す）。
// 値はルートセグメント設定として静的に読まれるため、定数の参照ではなくリテラルで書く。
export const revalidate = 3600;

export async function GET() {
  const feed = await fetchNews();

  // 全配信元が落ちたときだけエラーにする。一部の失敗は残りを返す。
  if (feed.items.length === 0 && feed.failed.length > 0) {
    return NextResponse.json({ error: "failed to load news" }, { status: 502 });
  }

  return NextResponse.json(feed, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
