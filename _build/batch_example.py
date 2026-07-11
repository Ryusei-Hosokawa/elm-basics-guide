# -*- coding: utf-8 -*-
import sys; sys.path.insert(0, "/tmp")
from pagelib import page, widget

# ============ 03 値・関数・パイプライン ============
body03 = r"""
<nav class="toc">
  <p class="toc__title">この章の内容</p>
  <ol>
    <li><a href="#values">値 — すべてイミュータブル</a></li>
    <li><a href="#annotations">型注釈の読み方</a></li>
    <li><a href="#define-apply">関数の定義と適用</a></li>
    <li><a href="#currying">カリー化と部分適用</a></li>
    <li><a href="#lambda">無名関数(ラムダ)</a></li>
    <li><a href="#pipeline">パイプライン演算子 |&gt;</a></li>
    <li><a href="#composition">関数合成 &gt;&gt;</a></li>
    <li><a href="#exercise">演習</a></li>
  </ol>
</nav>

<h2 id="values"><span class="h-no">3.1</span>値 — すべてイミュータブル</h2>

<p>
  Elmに変数はありません。あるのは<strong>名前と値の永続的な結びつけ</strong>だけです。
  <code>x = 5</code> と書いたら、そのスコープで x は永遠に 5。<code>x = x + 1</code> はコンパイルエラーです。
</p>

<pre><code class="language-elm">answer = 42

greeting = "こんにちは"

pi2 = 3.14159 * 2

labels = [ "B", "I", "N", "G", "O" ]</code></pre>

<p>主な基本型は <code>Int</code> / <code>Float</code> / <code>Bool</code> / <code>String</code> / <code>Char</code>。文字列連結は <code>++</code> で、<code>+</code> は数値専用です。</p>

<div class="callout callout--term">
  <span class="callout__label">用語 — 束縛(binding)</span>
  <p>
    「代入(assignment)」ではなく「束縛」と呼びます。箱に値を入れ替えるのではなく、
    値に名札を付けるイメージ。名札は貼り替えられません。
  </p>
</div>

<h2 id="annotations"><span class="h-no">3.2</span>型注釈の読み方</h2>

<p>定義の1行上に <code>名前 : 型</code> を書くのがElmの型注釈です。関数は <code>-&gt;</code> で型をつなぎます。</p>

<pre><code class="language-elm">answer : Int
answer = 42

isEven : Int -> Bool          -- Intを受け取りBoolを返す
double : Int -> Int           -- Int → Int
clamp : Int -> Int -> Int -> Int   -- 引数3つ(最後がreturn型)
List.map : (a -> b) -> List a -> List b</code></pre>

<ul>
  <li><strong>最後の型が返り値</strong>、それ以外は引数(「引数がすべて <code>-&gt;</code> で並ぶ」理由は次節のカリー化で分かります)</li>
  <li><strong>小文字で始まる型は型変数</strong>(TSのジェネリクス <code>T</code> 相当)。<code>a -&gt; b</code> は「何かを別の何かへ」</li>
  <li>型引数は空白で渡す: <code>List Int</code>(TSの <code>Array&lt;number&gt;</code>)、<code>Maybe String</code></li>
</ul>

<p>
  注釈は省略可能(全部推論される)ですが、トップレベル定義には必ず書くのが慣習です。
  ドキュメントになり、エラー位置が正確になります。
</p>

<h2 id="define-apply"><span class="h-no">3.3</span>関数の定義と適用</h2>

<p><code>function</code> キーワードも <code>return</code> も括弧もカンマもありません。定義は「名前 引数… = 本体」、適用は空白で並べるだけ。</p>

<div class="compare">
  <div>
    <h4>JavaScript</h4>
    <pre><code class="language-js">const clamp = (lo, hi, x) =>
  Math.min(hi, Math.max(lo, x));

clamp(0, 100, 150);  // 100</code></pre>
  </div>
  <div>
    <h4>Elm</h4>
    <pre><code class="language-elm">clamp : Int -> Int -> Int -> Int
clamp lo hi x = Basics.min hi (Basics.max lo x)

clamp 0 100 150      -- 100</code></pre>
  </div>
</div>

<p>
  引数の区切りが空白なので、<strong>複合式は括弧でまとめます</strong>: <code>double (1 + 2)</code>。
  <code>double 1 + 2</code> は <code>(double 1) + 2</code> と解釈されます(関数適用が最優先)。最初にハマる定番なので覚えておいてください。
</p>

<h2 id="currying"><span class="h-no">3.4</span>カリー化と部分適用</h2>

<p>
  Elmの関数はすべて<strong>1引数関数の連鎖</strong>です。<code>clamp 0 100 150</code> は実は
  <code>((clamp 0) 100) 150</code> の省略形。だから引数を途中まで渡すと、
  エラーではなく<strong>「残りを待つ新しい関数」</strong>が返ります。これが部分適用です。
</p>

<pre><code class="language-elm">percent : Int -> Int
percent = clamp 0 100        -- 部分適用で「0〜100に収める関数」が完成

List.map (clamp 0 100) [ -5, 42, 999 ]
-- [0, 42, 100]。「部分適用した関数を渡す」がElmの日常</code></pre>
""" + widget("curry-pipe", "カリー化 &amp; パイプライン体感装置",
  "Aでは clamp に引数を1つずつ渡して、型注釈がどう「消費」されていくかを観察してください。Bでは |&gt; を1段ずつ流してデータの変換を追えます。") + r"""

<h2 id="lambda"><span class="h-no">3.5</span>無名関数(ラムダ)</h2>

<p><code>\引数 -&gt; 式</code> で書きます(<code>\</code> はλの代用)。<code>List.map</code> などに渡す一回きりの関数に使います。</p>

<pre><code class="language-elm">List.map (\n -> n * 2) [ 1, 2, 3 ]     -- [2, 4, 6]

List.filter (\word -> String.length word &lt;= 3) [ "elm", "haskell", "f#" ]
-- ["elm", "f#"]</code></pre>

<h2 id="pipeline"><span class="h-no">3.6</span>パイプライン演算子 |&gt;</h2>

<p>
  <code>x |&gt; f</code> は <code>f x</code> と完全に同じ意味。それだけなのに、処理を「データが上から下に流れる」順で書けるため、
  Elmコードの読みやすさの主役になっています。
</p>

<div class="compare">
  <div>
    <h4>括弧の入れ子(内側から読む)</h4>
    <pre><code class="language-elm">List.sum (List.map (\n -> n * 10) (List.filter isEven (List.range 1 8)))</code></pre>
  </div>
  <div>
    <h4>パイプライン(上から読む)</h4>
    <pre><code class="language-elm">List.range 1 8
    |> List.filter isEven
    |> List.map (\n -> n * 10)
    |> List.sum</code></pre>
  </div>
</div>

<p>
  部分適用との合わせ技に注目してください。<code>List.filter isEven</code> は「リスト待ち」の関数なので、
  パイプで流れてきたリストがちょうどはまる — カリー化とパイプはセットで設計されています。
</p>

<h2 id="composition"><span class="h-no">3.7</span>関数合成 &gt;&gt;</h2>

<p><code>f &gt;&gt; g</code> は「fしてからg」という<strong>新しい関数</strong>を作ります。値がまだ手元にないときのパイプ、と考えると使い分けが明快です。</p>

<pre><code class="language-elm">pad2 : Int -> String
pad2 = String.fromInt >> String.padLeft 2 '0'

pad2 7    -- "07"
List.map pad2 [ 1, 23, 5 ]   -- ["01", "23", "05"]</code></pre>

<div class="exercise" id="exercise">
  <span class="exercise__label">演習 3</span>
  <ol>
    <li>replで <code>add x y = x + y</code> を定義し、<code>add 10</code> だけ評価して返り値の型を確認する(それが部分適用)。</li>
    <li><code>List.range 1 20 |&gt; List.filter (\n -&gt; modBy 3 n == 0) |&gt; List.sum</code> を、まず結果を予想してから実行する。</li>
    <li><code>double 1 + 2</code> と <code>double (1 + 2)</code> の違いをreplで確かめる(<code>double n = n * 2</code> を先に定義)。</li>
  </ol>
</div>
"""

# ============ 04 式とパターンマッチ ============
body04 = r"""
<nav class="toc">
  <p class="toc__title">この章の内容</p>
  <ol>
    <li><a href="#everything-expression">Elmに「文」はない — すべて式</a></li>
    <li><a href="#if">if式 — elseは省略できない</a></li>
    <li><a href="#case-basics">case式の基本</a></li>
    <li><a href="#patterns">パターンいろいろ — リテラル・タプル・分解</a></li>
    <li><a href="#wildcard">ワイルドカード _ の使い所と危険</a></li>
    <li><a href="#exhaustive">網羅性チェック — 考慮漏れをコンパイラが検出</a></li>
    <li><a href="#let">let式 — ローカルな名前づけ</a></li>
    <li><a href="#exercise">演習</a></li>
  </ol>
</nav>

<h2 id="everything-expression"><span class="h-no">4.1</span>Elmに「文」はない — すべて式</h2>

<p>
  JSには「値を返さない文(statement)」と「値を返す式(expression)」がありますが、
  Elmには<strong>式しかありません</strong>。ifもcaseもletも、必ず値を返します。
  この一点から「elseの省略不可」「網羅性チェック」など、この章の全てが導かれます。
</p>

<h2 id="if"><span class="h-no">4.2</span>if式 — elseは省略できない</h2>

<pre><code class="language-elm">grade : Int -> String
grade score =
    if score >= 80 then
        "合格"

    else if score >= 60 then
        "追試"

    else
        "不合格"</code></pre>

<ul>
  <li>ifは値を返す式なので、<strong>値が無い分岐(else省略)は存在できない</strong></li>
  <li>then/elseの両枝は<strong>同じ型</strong>でなければならない(<code>if p then 1 else "a"</code> はエラー)</li>
  <li>JSの三項演算子 <code>p ? a : b</code> に近いが、入れ子でも読みやすいのが違い</li>
</ul>

<h2 id="case-basics"><span class="h-no">4.3</span>case式の基本</h2>

<p><code>case 値 of</code> に「パターン -&gt; 結果」を並べます。<strong>上から順に試して、最初に合った枝</strong>が選ばれます。</p>

<pre><code class="language-elm">describe : Int -> String
describe n =
    case n of
        0 ->
            "ゼロ"

        1 ->
            "いち"

        _ ->
            "たくさん(" ++ String.fromInt n ++ ")"</code></pre>

<h2 id="patterns"><span class="h-no">4.4</span>パターンいろいろ — リテラル・タプル・分解</h2>

<p>パターンは「一致判定」と「変数の取り出し(分解)」を同時に行います。</p>

<pre><code class="language-elm">-- タプルの分解
point : ( Int, Int ) -> String
point pair =
    case pair of
        ( 0, 0 ) ->
            "原点"

        ( x, 0 ) ->
            "x軸上の " ++ String.fromInt x

        ( x, y ) ->
            String.fromInt x ++ "," ++ String.fromInt y

-- リストの分解(先頭と残り)
first : List Int -> Int
first numbers =
    case numbers of
        [] ->
            0

        head :: _ ->
            head</code></pre>
""" + widget("pattern-sim", "パターンマッチ・シミュレータ",
  "2つのBoolをトグルすると、case ( isLoggedIn, isAdmin ) of のどの枝が選ばれるかがリアルタイムで切り替わります。「上から試して最初に合った枝」の感覚を掴んでください。") + r"""

<h2 id="wildcard"><span class="h-no">4.5</span>ワイルドカード _ の使い所と危険</h2>

<p>
  <code>_</code> は「何にでも合うが、値は使わない」パターンです。便利ですが、
  <strong>網羅性チェックを部分的に放棄する行為</strong>でもあります。
  後で選択肢が増えたとき、<code>_</code> があると「新しいケースの考慮漏れ」をコンパイラが指摘できません。
  数値のような無限のパターンでは必須、カスタム型(次章)では極力書かない — が目安です。
</p>

<h2 id="exhaustive"><span class="h-no">4.6</span>網羅性チェック — 考慮漏れをコンパイラが検出</h2>

<p>caseは<strong>ありうる形をすべてカバーしないとコンパイルエラー</strong>になります。</p>

<pre><code class="language-elm">-- Bool は True / False の2通り。片方しか書かないと…
label : Bool -> String
label isOn =
    case isOn of
        True ->
            "ON"

-- ✗ MISSING PATTERNS: `False` の枝がありません</code></pre>

<p>
  「switchのdefault忘れ」と似て非なる点に注意してください。defaultは<em>とりあえず握りつぶす</em>仕組みですが、
  Elmの網羅性チェックは<em>考えていないケースの存在自体</em>を教えてくれます。
  この威力はカスタム型(<a href="05-custom-types.html">次章</a>)と組むと最大になります。
</p>

<h2 id="let"><span class="h-no">4.7</span>let式 — ローカルな名前づけ</h2>

<pre><code class="language-elm">bmi : Float -> Float -> String
bmi heightCm weightKg =
    let
        heightM = heightCm / 100

        value = weightKg / (heightM * heightM)
    in
    if value &lt; 25 then
        "標準まで"

    else
        "注意"</code></pre>

<p>
  <code>let 定義たち in 式</code> 全体が1つの式です。中間結果に名前を付けて可読性を上げるのが用途で、
  「手続きの列」ではない点に注意してください(定義の順番は入れ替えても動きます)。
</p>

<div class="exercise" id="exercise">
  <span class="exercise__label">演習 4</span>
  <ol>
    <li><code>fizzbuzz : Int -&gt; String</code> を <code>case ( modBy 3 n, modBy 5 n ) of</code> のタプルマッチで書いてみる(<code>( 0, 0 )</code> / <code>( 0, _ )</code> / <code>( _, 0 )</code> / <code>_</code> の4枝)。</li>
    <li>上の <code>label : Bool -&gt; String</code> をreplで実際に片枝だけ書き、MISSING PATTERNSの全文を読む。</li>
    <li><code>if score &gt;= 80 then "合格" else 0</code> がなぜエラーになるか、実行前に説明してから確かめる。</li>
  </ol>
</div>
"""

page("03-functions.html", "03", "値・関数・パイプライン", "値・関数・パイプライン — Elmの読み書きの土台",
     "予約語25個の小さな言語。カリー化とパイプ演算子さえ押さえれば、Elmコードの9割は読めるようになります。",
     "言語コア", ("02-compiler.html", "02 コンパイラと友達になる"), ("04-branching.html", "04 式とパターンマッチ"), body03)

page("04-branching.html", "04", "式とパターンマッチ", "式とパターンマッチ — 「文」のない分岐",
     "if も case も値を返す「式」。だから else は省略できず、場合分けの漏れはコンパイルエラーになる。Elmの安全性の土台です。",
     "言語コア", ("03-functions.html", "03 値・関数・パイプライン"), ("05-custom-types.html", "05 カスタム型とMaybe/Result"), body04)
