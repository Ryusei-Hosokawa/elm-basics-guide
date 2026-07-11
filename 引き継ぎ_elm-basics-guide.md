# 引き継ぎ書: elm-basics-guide(Elm基礎 完全ガイド)制作の途中再開用

別アカウントのClaudeへ。あなたは「Elm基礎 完全ガイド」学習サイト制作の**途中から**を引き継ぎます。
このmdと、同じくデスクトップにある **`解説サイト作成リファレンス.md`(必読・全体の設計規約)** の2つを読めば再開できます。
作業対象は **`~/Desktop/elm-basics-guide/`**(進行中の実物一式。フォルダ選択でマウントしてもらうこと)。

---

## 1. プロジェクト定義(確定済み・変更禁止)

- 純粋関数型言語Elmの**言語基礎にフォーカス**した全17章の学習サイト。日本語。既存の「ビンゴガイド」からは**完全独立**(相互参照しない)
- 納品形態: **gitリポジトリ管理 → Vercelデプロイ**前提の静的サイト(ビルド不要、依存ゼロ)。よって**HTTP章(13章)あり**(同梱の `tips.json` を相対URLでfetch)
- 分量: フル(index + 17章 + ミニアプリ6本 + README + .gitignore)
- 見た目・構造・品質基準はすべて `解説サイト作成リファレンス.md` に従う(TokyoNight / ページ骨格 / SVG図解 / ウィジェット / 機械検証 / §9のユーザー確定好み)

## 2. 現在の完成状況

### 完成・検証済み(触らなくてよい)

| 対象 | 状態 |
|---|---|
| `examples/` ミニアプリ6本(counter, form, dice-clock, stopwatch, http-tips, notes) | **全てコンパイル済み(elm.js同梱)+ elm-format --validate合格**。index.html/共通examples.css/tips.jsonも完備 |
| `assets/style.css` | ビンゴ版流用+`.w-field`/`.w-input`追記済み(テーマ非依存) |
| `assets/site.js` | 流用(ナビ/ハイライト/コピーはSVGアイコン版) |
| `assets/interactive.js` | **新規15ウィジェット実装済み**(§4の対応表参照)。ページ側に置けば動く |
| `index.html` | 完成。学習マップSVG・全17章カード(**深いアンカーリンク確定済み**)・ミニアプリ一覧(#apps)・前提 |
| `pages/01〜04` | 完成(01-language / 02-compiler / 03-functions / 04-branching)。**文体・密度・構成のお手本としてまず読むこと** |

### 残作業(あなたのタスク)

1. **pages/05〜17 の13ページ執筆**(§3の章仕様に従う)← 主作業
2. `README.md`(GitHub用: 概要/クイックスタート/構成/Vercelデプロイ手順=Framework Preset "Other"・Build Command無し・Output "./")と `.gitignore`(elm-stuff//node_modules/.DS_Store)
3. **機械検証**: HTML構造+`<a>`入れ子検出 / 全リンク・アンカー整合(index→各章の深いリンク必須) / 掲載コードとexamplesソースのsubstring一致 / jsdomで全ウィジェット初期化+代表操作 / examplesページのスモーク
4. `_build/` と `examples/*/elm-stuff/` は納品時に削除してよい(検証後)
5. 完成後、ユーザーへディレクトリ構成と設計の説明を添えて報告(ユーザー流儀)

## 3. 残り13章の仕様(アンカーIDは index.html のカードが既にリンク済み = **必ず一致させる**)

書式は01〜04章と同一: toc → h2(id付き・`<span class="h-no">N.n</span>`) → 本文 → ウィジェット → `.exercise` → pager。
「全コード」節はexamplesの `src/Main.elm` を `file-label` 付きで全文掲載(表示は「=/->後が1行に収まる(80字)なら同一行に詰める」変換を適用。ソース自体は変更禁止)。

| ページ | 必須アンカー(indexが参照) | ウィジェット | 掲載example | 内容の柱 |
|---|---|---|---|---|
| 05-custom-types | #define #maybe #result (+#why-custom #payload #chaining #impossible #exercise) | maybe-lab | — | 直和型/コンストラクタ=関数/Maybe・Result定義と使い方/andThen連鎖/impossible states予告 |
| 06-collections | #transform #fold #choose (+#list #dict #set #array #exercise) | fold-stepper | — | map/filter/fold(JS reduce対比)/Dict・Set・ArrayのAPIと使い分け表 |
| 07-recursion | #anatomy #accumulator #fold-connection (+#no-loops #list-recursion #exercise) | recursion-viz | — | 基底/再帰ケース、`[] / x :: rest`分解、蓄積引数と末尾再帰、「foldは再帰の缶詰」 |
| 08-records-modules | #access-update #modules #packages (+#records #alias-ctor #exposing #opaque #exercise) | record-update | — | レコード・更新構文/type aliasコンストラクタ/module・exposing設計/elm install/opaque入門 |
| 09-tea | #big-picture #msg-update #full-code (+#sandbox #model #view #run #exercise) | tea-sim | counter | **TEAサイクルSVG(旗艦図)を描く**/Browser.sandbox/counter全行解説 |
| 10-forms | #one-field-one-msg #derived #full-code (+#oninput #exercise) | form-lab | form | onInput/1入力1Msg1フィールド/導出状態(errors関数)/onSubmit |
| 11-effects | #why-cmd #random #task-time (+#element #flow #full-code #exercise) | cmd-lab | dice-clock | 純粋性とCmd(依頼書)/Browser.element/Random.generate/Task.perform+Time.here・now/Cmd往復SVG |
| 12-subscriptions | #what-sub #conditional #full-code (+#time-every #browser-events #exercise) | sub-sim | stopwatch | Sub概念/Time.every/**Modelで購読を切替**(このアプリの核心)/Browser.Events紹介 |
| 13-http | #request #decoder #error (+#flow #state-type #full-code #run-note #exercise) | http-lab | http-tips | Http.get+expectJson/Decoder合成/Http.Error5種のcase/通信状態カスタム型/「file://不可・Vercelで動く」注記 |
| 14-ports | #flags #ports-out #glue (+#boundary #ports-in #full-code #exercise) | ports-seq | notes | 境界の思想/flags(Decode.Value)/port宣言/グルーJS全文/incoming portは文例のみ |
| 15-testing | #unit #fuzz #debug-module (+#why-test #setup #exercise) | fuzz-demo | — | elm-test導入(npx elm-test init)/describe・test・Expect.equal/fuzz(Fuzz.list Fuzz.int)/Debug.log・toString(--optimize不可) |
| 16-patterns | #derived-state #impossible #antipatterns (+#single-source #msg-design #split #exercise) | impossible-states | — | 導出状態/Make impossible states impossible/Msg=出来事名(過去形)/update・viewの分割/アンチパターン表 |
| 17-next | #spa #packages #roadmap (+#recap #community #exercise任意) | なし | — | Browser.application概観/package.elm-lang.orgの探し方/学習ロードマップ提案 |

## 4. ウィジェット対応(interactive.js実装済みキー)

配置済み: error-quiz(02) / curry-pipe(03) / pattern-sim(04)。
**未配置(該当章に置くだけ)**: maybe-lab, fold-stepper, recursion-viz, record-update, tea-sim, form-lab, cmd-lab, sub-sim, http-lab, ports-seq, fuzz-demo, impossible-states。
挿入HTMLは `_build/pagelib.py` の `widget(name, title, desc)` が生成(descは操作方法+観察ポイントを2文で)。

## 5. ページの作り方(実績のある手順)

1. `_build/pagelib.py` をsandboxの `/tmp` にコピーし、`_build/batch_example.py`(03・04章を生成した実物)を雛形にバッチを書く
2. 本文はpythonの `r"""…"""` で記述(HTML内の `<` は `&lt;`、`&&` は `&amp;&amp;`)。¥nリテラル混入事故に注意(リファレンス§8)
3. SVGはビンゴ版流儀(viewBox 720幅、marker id採番、aria-label日本語、図キャプション)。09章TEAサイクル図と11章Cmd往復図は必須級
4. 経験則: 1バッチ2〜3章。書いたら即、構造チェックを回す

## 6. ビルド・検証環境の再構築

- サンドボックスは**ARM64・package.elm-lang.org遮断**。`_build/setup-env.sh` を実行すれば elm/@lydell + 11パッケージ(http系含む)+registry.dat + jsdom + elm-format が揃う(冪等)
- examplesを再ビルドする場合: `ELM_HOME=/tmp/elmhome HTTP_PROXY=. HTTPS_PROXY=. elm make src/Main.elm --optimize --output=elm.js`
- 検証スクリプトはリファレンス§7準拠で都度書く(過去実績: html.parserで構造+**`<a>`入れ子検出**、全href/#fragment実在、引用substring一致、jsdomは `JSDOM.fromFile(..., {runScripts:"dangerously", resources:"usable"})`+load待ち。notesページはclipboard同様 localStorage あり=そのまま動く)

## 7. 特に守ること(ユーザーとの合意事項)

- 表示コードの「=/-> 同一行詰め(80字)」/ TokyoNight / PC:全体max1920px・本文max1200px中央 / コピーボタンは透過SVGアイコン版(実装済みのsite.jsをそのまま使う)
- index.htmlのカード・アンカーは確定済み。**章側のidを合わせる**(indexを変えない)
- ビンゴ教材への言及・リンクを入れない(完全独立)
- 演習は「わざと壊してコンパイラに直させる」形式を基本に
- 完成物はDesktopの `elm-basics-guide/` を直接更新(このセッションの作業領域は引き継がれない)

## 8. 完了の定義

pages/05〜17とREADME/.gitignoreが揃い、§6の機械検証が全件パスし、`python3 -m http.server` でindexから全章・全ウィジェット・全ミニアプリ(http-tips含む)が動くこと。
