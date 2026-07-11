# -*- coding: utf-8 -*-
ROOT = "/sessions/keen-friendly-gauss/mnt/outputs/elm-basics-guide/pages"

SIDEBAR = """<nav class="sidebar" id="global-nav" aria-label="全ページ">
  <p class="sidebar__group">はじめに</p>
  <ol>
    <li><a href="../index.html"><span class="no">00</span> ホーム・全体目次</a></li>
    <li><a href="01-language.html"><span class="no">01</span> Elmという言語</a></li>
    <li><a href="02-compiler.html"><span class="no">02</span> コンパイラと友達になる</a></li>
  </ol>
  <p class="sidebar__group">言語コア</p>
  <ol>
    <li><a href="03-functions.html"><span class="no">03</span> 値・関数・パイプライン</a></li>
    <li><a href="04-branching.html"><span class="no">04</span> 式とパターンマッチ</a></li>
    <li><a href="05-custom-types.html"><span class="no">05</span> カスタム型とMaybe/Result</a></li>
    <li><a href="06-collections.html"><span class="no">06</span> コレクション</a></li>
    <li><a href="07-recursion.html"><span class="no">07</span> 再帰 — forのない世界</a></li>
    <li><a href="08-records-modules.html"><span class="no">08</span> レコードとモジュール</a></li>
  </ol>
  <p class="sidebar__group">The Elm Architecture</p>
  <ol>
    <li><a href="09-tea.html"><span class="no">09</span> TEA入門 — カウンター</a></li>
    <li><a href="10-forms.html"><span class="no">10</span> フォームと状態設計</a></li>
    <li><a href="11-effects.html"><span class="no">11</span> 副作用とCmd</a></li>
    <li><a href="12-subscriptions.html"><span class="no">12</span> Sub — 外界を購読する</a></li>
    <li><a href="13-http.html"><span class="no">13</span> HTTPとJSONデコード</a></li>
    <li><a href="14-ports.html"><span class="no">14</span> Flags・Ports</a></li>
  </ol>
  <p class="sidebar__group">実践への橋</p>
  <ol>
    <li><a href="15-testing.html"><span class="no">15</span> elm-testとデバッグ</a></li>
    <li><a href="16-patterns.html"><span class="no">16</span> 設計パターン</a></li>
    <li><a href="17-next.html"><span class="no">17</span> 次の一歩</a></li>
  </ol>
  <ol>
    <li><a class="sidebar__app-link" href="../index.html#apps">▶ ミニアプリ一覧</a></li>
  </ol>
</nav>"""

def widget(name, title, desc):
    return f"""
<div class="widget" data-widget="{name}" id="widget-{name}">
  <div class="widget__head"><span class="widget__label">INTERACTIVE</span><span class="widget__title">{title}</span></div>
  <p class="widget__desc">{desc}</p>
  <div class="widget__body"><noscript><p>この体験の実行にはJavaScriptが必要です。</p></noscript></div>
</div>
"""

def page(fname, chno, title, h1, lead, group, prev, nxt, body):
    prev_html = f'<a href="{prev[0]}"><span class="dir">← 前へ</span>{prev[1]}</a>' if prev else ""
    next_html = f'<a href="{nxt[0]}" class="pager__next"><span class="dir">次へ →</span>{nxt[1]}</a>' if nxt else ""
    html = f"""<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{chno} {title} | Elm基礎 完全ガイド</title>
<link rel="stylesheet" href="../assets/style.css">
</head>
<body>
<a class="skip-link" href="#main">本文へスキップ</a>

<header class="site-header">
  <a class="site-header__brand" href="../index.html">Elm基礎 <span class="accent">完全ガイド</span></a>
  <button type="button" class="menu-button" aria-expanded="false" aria-controls="global-nav">☰ 目次</button>
</header>

<div class="layout">
{SIDEBAR}

<main class="content" id="main">
<p class="breadcrumb"><a href="../index.html">ホーム</a> / {group}</p>
<span class="chapter-tag">CHAPTER {chno}</span>
<h1>{h1}</h1>
<p class="lead">
{lead}
</p>

{body}

<nav class="pager">
  {prev_html}
  {next_html}
</nav>

</main>
</div>

<script src="../assets/site.js"></script>
<script src="../assets/interactive.js"></script>
</body>
</html>
"""
    with open(f"{ROOT}/{fname}", "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", fname)
