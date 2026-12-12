import { MetadataRoute } from 'next'
import { works } from './content/works'
 
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://yuiki.dev'

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly', // 更新頻度
      priority: 1.0, // ページの重要度
    },
    // ボックスを広げた状態の各ページ（中身はトップと同じ Bento）
    ...['/experience', '/skills', '/projects', ...works.map((w) => `/projects/${w.slug}`)].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}