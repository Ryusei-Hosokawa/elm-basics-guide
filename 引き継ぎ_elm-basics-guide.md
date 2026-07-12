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

### 残作業(あなたのタスク)→ **2026-07-11 全件完了**

1. ~~pages/05〜17 の13ページ執筆~~ **済**(§3の章仕様どおり。アンカー・ウィジェット・掲載example全一致)
2. ~~README.md / .gitignore~~ **済**(.gitignoreは指定3種+_build/ を追加)
3. ~~機械検証~~ **済**(§9の検証結果サマリ参照。全項目グリーン)
4. `_build/` と `examples/*/elm-stuff/` は**未削除**(.gitignoreで除外済み。物理削除はユーザー判断に委ねる)
5. ~~完成報告~~ **済**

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

---

## 9. 進捗ログ(セッション横断の作業記録・随時更新)

このセクションはセクション単位の作業が完了するたびに更新する。「済」= 検証まで含め完了。

### 2026-07-11 セッション再開(Documents/Learn/elm/elm-basics-guide にて)

- 前提変更: プロジェクトの実体は `~/Desktop/` から `~/Documents/Learn/elm/elm-basics-guide/` へ移動済み。gitリポジトリ初期化済み(.gitあり)
- 注意: `解説サイト作成リファレンス.md` は本フォルダに無い。**01〜04章の実物+本引き継ぎ書を規範として続行**(ユーザー承認済み)
- 注意: 本セッションのsandboxはユーザーフォルダを直接マウントできないため、生成は sandbox 側 `outputs/work/` で行い、成果物は Write でフォルダへ書き戻す方式

| 作業 | 状態 |
|---|---|
| サンドボックス準備(pagelib複製・examplesソース複製・=/->詰め変換関数) | 済(compress_elm/full_code/code_file を `outputs/work/pagelib.py` に実装。counterで動作確認) |
| pages/05〜08(言語コア) | 済(構造チェック合格: a入れ子なし・必須アンカー全存在・toc整合・ウィジェット配置OK。マウント側と行数一致確認) |
| pages/09〜11(TEA前半) | 済(TEAサイクルSVG旗艦図=09、Cmd往復SVG=11 配置。counter/form/dice-clockの全コード掲載は変換後一致検証OK。構造チェック合格) |
| pages/12〜14(TEA後半) | 済(13にHTTP流れSVG、14に境界SVG配置。stopwatch/http-tips/notes Main.elm+notesグルーJS全文の掲載一致検証OK。構造チェック合格) |
| pages/15〜17(実践への橋) | 済(fuzz-demo=15、impossible-states=16 配置。17はウィジェット無し・卒業演習つき。構造チェック合格) |
| README.md / .gitignore | 済(クイックスタート/構成/再ビルド手順/Vercel手順=Preset "Other"・Build無し・Output "./") |
| 機械検証(構造・リンク・コード一致・jsdomウィジェット) | 済(下記サマリ) |
| 完成報告(構成・設計説明) | 済 |

### 機械検証の結果サマリ(2026-07-11、全項目パス)

- **HTML構造**: 13ページをパーサで検査。タグ整合・`<a>`入れ子ゼロ
- **アンカー整合**: §3の必須アンカー全存在 / index→各章の深いリンク**53件**全解決 / 章間クロスリンク**48件**全解決(01〜04のidは実物からGrep抽出して突合)/ toc→h2全一致
- **ナビ整合**: サイドバーは13ページで完全同一 / pager連鎖 04→05→…→17 正順・最終章はnextなし
- **コード一致**: 6本のMain.elm+notesグルーJSの掲載コード = `compress_elm(ソース)` と**完全一致**(=/->80字詰め変換を実装し検証)
- **jsdom実行**: 全13ページ読み込みでJSエラー0 / 12ウィジェット全て初期化成功+代表操作合格(tea-simのサイクル一周、sub-simの購読ON/OFFとTicked増加、form-labのinputイベント、fuzz-demoの反例検出 等)/ site.jsのハイライトも全ページで発火
- **忠実性**: マウント側とサンドボックス側で全ページ非空行数一致・h2数一致(計77)/ site.js・interactive.jsのコピーも行数一致+構文OK
- **examples**: 6アプリ全てに index.html(Elm.Main.init呼び出し)と ビルド済みelm.js(_Platform_export含有)を確認(ソース改変なし=前セッションのコンパイル済み状態を維持)

### 2026-07-12 デプロイ後の微修正

- index の `.chapter-cards` が右に1.5emズレて見える件(特にスマホ幅で顕著)を修正。
  原因: `.content ol`(詳細度 0-1-1)が `.chapter-cards { padding: 0 }`(0-1-0)を上書き。
  対処: style.css 574行の セレクタを `.content ol:not(.chapter-cards)` に変更(本文リストの字下げは維持)。

### 2026-07-12 スタイリング解説セクションの追加

- ユーザー要望「型安全にスタイルを運用する方法の詳しい説明が欲しい」に対応。
- **17章に 17.4「型安全なスタイリング — classの先にある3つの選択肢」を新設**(id=`#styling`、toc追記、旧17.4/17.5は17.5/17.6へ繰り下げ)。
  内容: ①class+外部CSS(クラス名関数への集約=導出状態の応用) / ②rtfeldman/elm-css(Html.Styled+css) / ③mdgriffith/elm-ui、選び方の表、①→②③の移行順路。
- 09章 9.5(view)末尾に「クラス名は型検査の外」の注記+17章#stylingへの導線を追加。
- 再検証: 構造チェックOK / index深リンク53件+章間リンク51件 ALL OK / jsdom(09・17)OK / ミラー行数一致。

### 2026-07-12 elm-css実践セクションの追加

- ユーザー要望「elm-cssをメインに、具体コード込みで詳しく」に対応。
- **17章に 17.5「elm-css実践 — 導入から運用パターンまで」を新設**(id=`#elm-css`、toc追記。旧17.5/17.6は17.6/17.7へ繰り下げ)。
  構成: install → import鏡写し+9章カウンターviewのelm-css化フル例(css属性/hover/toUnstyled) → タイポ=型エラー体験3種 → Css.batch再利用+「状態→Style」関数 → Theme.elmモジュール(8pxグリッド) → Css.Media/property エスケープハッチ → 運用注意4点(段階移行・生成コスト・ハッシュクラス名・Tailwind非併用)。
- 17.4②の段落から次節への導線を追記。
- 再検証: 構造チェックOK / index深リンク53+章間リンク54 ALL OK / jsdomOK / ミラー行数一致(384)。

### 2026-07-12 補講18「スタイリング深掘り」ページ新設(サイト構成拡張)

- ユーザー要望「セクションではなく、ガッツリ細かい話まで含めた1ページ追加で」に対応。**サイトは全17章+補講1ページ構成に**。
- **`pages/18-styling.html` 新設**(補講 18)。構成9節: #why(classの限界4パターン) / #setup(鏡写しimport表・toUnstyled/fromUnstyled・段階移行の定石) / #basics(カウンターelm-css化フル例・長さ/色/ショートハンドの型・型エラー3例) / #interaction(hover/focus/Css.Transitions/Css.Animationsキーフレーム) / #global(Css.Media・Css.Global・propertyエスケープハッチ) / #components(batch→状態関数→styledコンポーネントの3段) / #theme(ThemePickカスタム型+themeOf導出=ダークモード) / #strategy(3方式比較表・移行タイミング・本サイト自身は①方式の注記) / #exercise(counterのelm-css化→styled→テーマ切替+ports永続化)
- **17章改稿**: 旧17.5 elm-css実践節を削除し補講18へ吸収(17.4は3択概観として維持、補講への導線2箇所)。番号は17.5コミュニティ/17.6ロードマップに復帰。pager next→18
- **ナビ反映**: 全17章+index+18自身のサイドバーに「補講」グループ追加(計19ファイル)。indexにカード(補講 18、深リンク #setup/#components/#theme)・hero/meta「全17章+補講」化。README(概要+構成ツリー)更新
- **検証**: checkerに18を登録し全再実行 → 構造14ページOK / index 111リンク・深リンク56・章間55 ALL OK / サイドバー14ページ完全同一 / pager連鎖04→…→17→18 / jsdom14ページJSエラー0 / 両コピー行数一致(17=254, 18=372, index=328)

### 検証資材の場所(再現用)

セッションのサンドボックス作業領域 `outputs/work/` に一式(このセッションの`outputs`は引き継がれない点に注意):
`pagelib.py`(compress_elm/full_code)、`check_structure.py`、`check_code.py`、`mirror_index_check.py`、`test_widgets.js`、`site/`(検証用ミラー)、`examples/`(ソース複製)。
再検証したい場合はこれらをコピーして、ミラーを実物から作り直せばそのまま動く。
