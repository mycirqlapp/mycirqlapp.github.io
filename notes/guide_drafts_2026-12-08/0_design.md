# 柱1 ガイド記事の設計案（2026-12-08・下書き・未公開）

## 1. 記事と置き場所（案）

| # | 言語 | 題 | 公開先の案 |
|---|---|---|---|
| ja-1 | 日本語 | 法事・四十九日・一周忌の親戚名簿のつくり方 ― 香典と返礼の記録も一緒に | guide/houji-shinseki-meibo.html |
| ja-2 | 日本語 | 結婚式の親戚リストのつくり方 ― いとこ・はとこ・義理の親戚の続柄を整理するコツ | guide/kekkonshiki-shinseki-list.html |
| ja-3 | 日本語 | 親戚の個人情報を預けたくない人のための、家系図・親戚管理アプリの選び方 | guide/shinseki-app-privacy.html |
| en-1 | 英語 | How to Keep Track of Extended Family and Cousins — Without Uploading Them to an Ancestry Site | guide/organize-extended-family.html |
| en-2 | 英語 | How to Prepare a Wedding or Memorial Guest List for Extended Family | guide/family-guest-list.html |

- AGY の元の案の ja-3「サーバーに送らないオフライン家系図」と en-1「offline」は、決まりの言い方（開発者サーバーなし・広告や追跡なし・本人の端末と iCloud だけ）に合わせて言い換えた。
- 香典返しの専用の一覧機能は無い。ja-1 では「メモ欄に書いておける（専用の一覧機能はありません）」と明記した。
- 名簿の書き出しは CSV（選んだ人・宛名向けの項目のボタンあり）。PDF は家系図・相関図（コードで確認。人の一覧の PDF は見当たらない）。

## 2. ページの作り（案）
- 見た目は index.html と同じ CSS を使う（ヘッダー・フッター・言語リンク・Cookie の設定を共通に）。
- 各記事の最後に「MyCIRQL の場合」の欄 → App Store（日本語 apps.apple.com/jp/app/id6777648250、英語 apps.apple.com/app/id6777648250）。gtag の app_store_click に button_location: 'guide_<記事名>' を付ける。
- トップページからの入口: index.html・index-en.html の「よくある質問」の下に「使い方ガイド」の欄を作り、記事への文字リンクを並べる。
- 日本語の記事どうし・英語の記事どうしを、末尾の「関連する記事」でつなぐ。

## 3. sitemap.xml
- 5本を追加（今の26件 → 31件）。lastmod は公開日。日本語の記事と英語の記事は内容が別のため、hreflang の組は作らない。

## 4. JSON-LD（各記事の head に1つ）
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "（記事の題）",
  "description": "（説明文）",
  "inLanguage": "ja",
  "datePublished": "（公開日）",
  "dateModified": "（公開日）",
  "author": {"@type": "Organization", "name": "KULQL"},
  "publisher": {"@type": "Organization", "name": "KULQL"},
  "mainEntityOfPage": "https://mycirqlapp.github.io/guide/（ファイル名）",
  "about": {"@type": "SoftwareApplication", "name": "MyCIRQL", "operatingSystem": "iOS, iPadOS, macOS", "applicationCategory": "UtilitiesApplication"}
}
```
- 記事の中の「よくある質問」は、FAQPage にはしない（トップページの FAQPage と重ねない。意見）。
- llms.txt に「Guides」の欄を足して、5本の URL を載せる。

## 5. 順番
下書き → AGY のレビュー（#19）→ ユーザーの了承 → HTML 化・sitemap・JSON-LD・llms.txt → ローカルで表示を確認 → ユーザーの了承 → 公開（git push mycirqlapp main）。
