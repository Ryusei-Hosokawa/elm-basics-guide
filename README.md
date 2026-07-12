# Elm基礎 完全ガイド

純粋関数型言語 **Elm** の言語基礎から The Elm Architecture・HTTP・JS連携までを、
**動くミニアプリ6本**と**操作できるインタラクティブ図解15種**で学ぶ、日本語・全17章+補講の学習サイトです。

- ビルド不要・依存ゼロの純粋な静的サイト(HTML / CSS / Vanilla JS のみ)
- ミニアプリはすべて **コンパイル済み(elm.js同梱)**。ブラウザで開くだけで動きます
- JavaScript / TypeScript 経験者を想定していますが、前提知識ゼロでも読み進められます

## クイックスタート

```bash
git clone <このリポジトリ>
cd elm-basics-guide
python3 -m http.server 8000
# → http://localhost:8000/ を開く
```

`index.html` をダブルクリック(`file://`)でもほぼ全ページ動作しますが、
第13章のミニアプリ「Elm豆知識」だけは `tips.json` をHTTPで取得するため、
上記のようなローカルサーバー経由(またはデプロイ後のURL)で開いてください。

## 構成

```
elm-basics-guide/
├── index.html            # ホーム(学習マップ・全章目次・ミニアプリ一覧)
├── pages/                # 第1〜17章
│   ├── 01-language.html      … Elmという言語
│   ├── 02-compiler.html      … コンパイラと友達になる
│   ├── 03-functions.html     … 値・関数・パイプライン
│   ├── 04-branching.html     … 式とパターンマッチ
│   ├── 05-custom-types.html  … カスタム型とMaybe/Result
│   ├── 06-collections.html   … List・Dict・Set・Array
│   ├── 07-recursion.html     … 再帰
│   ├── 08-records-modules.html … レコードとモジュール
│   ├── 09-tea.html           … The Elm Architecture 入門
│   ├── 10-forms.html         … フォームと状態設計
│   ├── 11-effects.html       … 副作用とCmd(乱数・時刻)
│   ├── 12-subscriptions.html … Sub(購読)
│   ├── 13-http.html          … HTTPとJSONデコード
│   ├── 14-ports.html         … Flags・Ports(JS連携)
│   ├── 15-testing.html       … elm-testとデバッグ
│   ├── 16-patterns.html      … 設計パターンとアンチパターン
│   ├── 17-next.html          … 次の一歩
│   └── 18-styling.html       … 補講: スタイリング深掘り(elm-css)
├── assets/
│   ├── style.css         # サイト全体のスタイル(TokyoNightテーマ)
│   ├── site.js           # ナビ・シンタックスハイライト・コードコピー
│   └── interactive.js    # インタラクティブ図解15種(依存なし)
└── examples/             # ミニアプリ6本(各章で全コードを解説)
    ├── counter/          # 09章: カウンター(Browser.sandbox)
    ├── form/             # 10章: 登録フォーム(導出状態)
    ├── dice-clock/       # 11章: サイコロと時刻(Cmd)
    ├── stopwatch/        # 12章: ストップウォッチ(Sub)
    ├── http-tips/        # 13章: Elm豆知識(Http + JSONデコード)
    └── notes/            # 14章: 消えないメモ(Flags + Ports)
```

各ミニアプリは `src/Main.elm`(ソース)・`elm.json`(依存)・`index.html`(器)・
`elm.js`(ビルド済み)で完結しています。

## ミニアプリを改造して遊ぶ

Node.js があれば Elm の導入は1コマンドです:

```bash
npm install -g elm
cd examples/counter
elm make src/Main.elm --optimize --output=elm.js
# → ブラウザをリロードするだけ
```

各章末の「演習」は、わざとコードを壊してコンパイラのエラーメッセージに直させる形式です。
Elm のエラーは必ず解決方法まで書いてあるので、恐れず壊してください。

## Vercelへのデプロイ

ビルド工程が無いので設定はほぼ空欄です。

1. このリポジトリを GitHub へ push し、Vercel で **Import**
2. **Framework Preset**: `Other`
3. **Build Command**: 空欄(Override しない)
4. **Output Directory**: `./`
5. **Install Command**: 空欄

デプロイ後は `https://<プロジェクト名>.vercel.app/` でトップページが開き、
第13章の「Elm豆知識」を含む全ミニアプリがそのまま動作します。
(GitHub Pages / Netlify / Cloudflare Pages など、静的ホスティングなら同様に動きます)

## 表示コードについての注記

各章に掲載しているコードは、読みやすさのために短い定義を「`=` / `->` の同一行」に詰めて
表示しています(80字に収まる場合のみ)。`examples/` 内のソース本体は
elm-format 標準のフォーマットのままです。

## 動作環境

- モダンブラウザ(Chrome / Firefox / Safari / Edge)
- 閲覧だけなら Node.js も Elm も不要
