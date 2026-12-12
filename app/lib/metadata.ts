import type { Metadata } from 'next';

export const SITE_NAME = 'MAKINO YUIKI';
export const SITE_TITLE = `${SITE_NAME} | Portfolio`;

const OGP_IMAGE = {
  url: '/ogp.png',
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: 'Yuikinman21 Portfolio - Engineering logic, crafting future.',
};

/**
 * ボックスを広げた状態の各ページ（/experience など）のメタデータ。
 * openGraph と twitter は親の値と結合されず丸ごと置き換わるので、画像なども含めて組み立て直す。
 */
export function sectionMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const full = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    openGraph: {
      title: full,
      description,
      url: path,
      siteName: 'Yuikinman21 Portfolio',
      images: [OGP_IMAGE],
      locale: 'ja_JP',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: full,
      description,
      images: [OGP_IMAGE.url],
    },
  };
}
