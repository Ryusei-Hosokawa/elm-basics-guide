/* ============================================================
   Elm基礎 完全ガイド — インタラクティブ・ウィジェット
   依存なし。純粋な計算関数と描画関数を分離した関数型スタイル。
   <div class="widget" data-widget="名前"> を走査して初期化する。
   ============================================================ */

(function () {
  "use strict";

  /* ================= 共通ヘルパー ================= */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function button(label, cls, onClick) {
    var b = el("button", cls || "w-btn", label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function range(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    return a;
  }

  function mono(text, cls) {
    return el("div", "w-mono " + (cls || ""), text);
  }

  /* ================= 02 エラーメッセージ・リーダー ================= */

  var ERROR_CASES = [
    {
      name: "型の不一致",
      code: 'greet : Int -> String\ngreet name =\n    "こんにちは、" ++ name',
      error: "-- TYPE MISMATCH --\n\nThe 2nd argument to (++) is not what I expect:\n\n    \"こんにちは、\" ++ name\n                     ^^^^\nThis `name` value is an:  Int\nBut (++) needs the 2nd argument to be:  String\n\nHint: try String.fromInt",
      fix: '"こんにちは、" ++ String.fromInt name',
      point: "コンパイラは「どこで(^^^^)・何が(Int)・何を期待したか(String)・どう直すか(Hint)」まで教えてくれる。"
    },
    {
      name: "caseの網羅漏れ",
      code: 'label : Maybe Int -> String\nlabel maybeCount =\n    case maybeCount of\n        Just n ->\n            String.fromInt n',
      error: "-- MISSING PATTERNS --\n\nThis `case` does not have branches for all possibilities:\n\nMissing possibilities include:\n\n    Nothing\n\nAdd a branch that ends with a wildcard pattern...",
      fix: "Nothing ->\n    \"なし\"   の枝を追加する",
      point: "「書き忘れた場合分け」がコンパイル時点で必ず見つかる。実行して初めて気づく、がない。"
    },
    {
      name: "タイポ(名前の推測)",
      code: 'total : List Int -> Int\ntotal numbers =\n    List.lenght numbers',
      error: "-- NAMING ERROR --\n\nI cannot find a `List.lenght` variable:\n\n    List.lenght numbers\n    ^^^^^^^^^^^\nThese names seem close though:\n\n    List.length\n    List.range",
      fix: "List.length numbers",
      point: "typoは「近い名前の候補」つきで指摘される。エラーは敵ではなく校正者。"
    },
    {
      name: "elseの省略",
      code: 'sign : Int -> String\nsign n =\n    if n > 0 then\n        "正"',
      error: "-- UNFINISHED IF --\n\nI was expecting to see an `else` branch after this:\n\nHint: An `if` must have both branches.\nElm's if is an expression -- it must produce a value in ALL cases.",
      fix: 'else\n    "0以下"   を追加する',
      point: "ifは値を返す「式」なので、値がない分岐は存在できない。だからelseは省略不可。"
    }
  ];

  function initErrorQuiz(body) {
    var current = 0;
    var revealed = 0; // 0=コードのみ 1=エラー表示 2=修正表示
    var root = el("div");
    body.appendChild(root);

    function render() {
      root.textContent = "";
      var c = ERROR_CASES[current];

      var tabs = el("div", "w-row");
      ERROR_CASES.forEach(function (cs, i) {
        tabs.appendChild(button(cs.name, "w-btn w-btn--sm" + (i === current ? " w-btn--tab-on" : ""), function () {
          current = i;
          revealed = 0;
          render();
        }));
      });
      root.appendChild(tabs);

      var codeBox = el("div", "w-panel");
      codeBox.appendChild(el("div", "w-dim w-small", "このコードには問題があります:"));
      codeBox.appendChild(mono(c.code));
      root.appendChild(codeBox);

      var ctrl = el("div", "w-row");
      if (revealed === 0) {
        ctrl.appendChild(button("コンパイルする", "w-btn w-btn--primary", function () {
          revealed = 1;
          render();
        }));
      } else {
        var err = el("div", "w-panel w-panel--err");
        err.appendChild(mono(c.error, "w-small"));
        root.appendChild(err);
        if (revealed === 1) {
          ctrl.appendChild(button("直し方を見る", "w-btn w-btn--primary", function () {
            revealed = 2;
            render();
          }));
        } else {
          var fix = el("div", "w-panel w-panel--ok");
          fix.appendChild(el("div", "w-dim w-small", "修正:"));
          fix.appendChild(mono(c.fix));
          fix.appendChild(el("div", "w-small", c.point));
          root.appendChild(fix);
        }
      }
      root.appendChild(ctrl);
    }
    render();
  }

  /* ================= 03 カリー化 & パイプライン ================= */

  function initCurryPipe(body) {
    var root = el("div");
    body.appendChild(root);

    /* --- カリー化ステッパー --- */
    var applied = 0; // clamp x lo hi の適用済み引数の数
    var ARGS = ["0", "100", "150"];
    var SIGS = [
      "clamp : Int -> Int -> Int -> Int",
      "clamp 0 : Int -> Int -> Int",
      "clamp 0 100 : Int -> Int",
      "clamp 0 100 150 = 100"
    ];
    var NOTES = [
      "3引数の関数。実体は「1引数関数の3段連鎖」",
      "下限0だけ渡した。「あと2つ待ち」の新しい関数が返った",
      "上限100も渡した。「0〜100に収める関数」が完成(部分適用)",
      "150を渡すと100に収められて確定"
    ];

    /* --- パイプライン --- */
    var pstep = 0;
    var PIPE = [
      { label: "List.range 1 8", value: "[1, 2, 3, 4, 5, 6, 7, 8]" },
      { label: "|> List.filter isEven", value: "[2, 4, 6, 8]" },
      { label: "|> List.map (\\n -> n * 10)", value: "[20, 40, 60, 80]" },
      { label: "|> List.sum", value: "200" }
    ];

    function render() {
      root.textContent = "";

      root.appendChild(el("h4", "w-h", "A. カリー化 — 引数を1つずつ渡す"));
      var sig = el("div", "w-panel");
      sig.appendChild(mono(SIGS[applied], applied === 3 ? "w-hl" : ""));
      sig.appendChild(el("div", "w-dim w-small", NOTES[applied]));
      root.appendChild(sig);
      var ctrlA = el("div", "w-row");
      var next = button(applied < 3 ? "引数 " + ARGS[applied] + " を渡す" : "最初から", "w-btn w-btn--primary", function () {
        applied = applied < 3 ? applied + 1 : 0;
        render();
      });
      ctrlA.appendChild(next);
      root.appendChild(ctrlA);

      root.appendChild(el("h4", "w-h", "B. パイプライン — データが上から下へ流れる"));
      PIPE.forEach(function (s, i) {
        if (i > 0) root.appendChild(el("div", "w-arrowline", "↓"));
        var cls = "w-stage" + (i === pstep ? " w-stage--active" : i > pstep ? " w-stage--future" : "");
        var box = el("div", cls);
        box.appendChild(mono(s.label, "w-dim"));
        box.appendChild(mono(s.value, "w-stage__val"));
        root.appendChild(box);
      });
      var ctrlB = el("div", "w-row");
      ctrlB.appendChild(button(pstep < PIPE.length - 1 ? "1ステップ流す" : "最初から", "w-btn w-btn--primary", function () {
        pstep = pstep < PIPE.length - 1 ? pstep + 1 : 0;
        render();
      }));
      root.appendChild(ctrlB);
    }
    render();
  }

  /* ================= 04 パターンマッチ・シミュレータ ================= */

  function initPatternSim(body) {
    var loggedIn = true;
    var admin = false;
    var root = el("div");
    body.appendChild(root);

    function render() {
      root.textContent = "";

      var ctrl = el("div", "w-row");
      ctrl.appendChild(el("span", "w-dim w-small", "入力値をトグル:"));
      ctrl.appendChild(button("isLoggedIn = " + (loggedIn ? "True" : "False"),
        "w-btn w-btn--sm" + (loggedIn ? " w-btn--tab-on" : ""), function () {
          loggedIn = !loggedIn;
          render();
        }));
      ctrl.appendChild(button("isAdmin = " + (admin ? "True" : "False"),
        "w-btn w-btn--sm" + (admin ? " w-btn--tab-on" : ""), function () {
          admin = !admin;
          render();
        }));
      root.appendChild(ctrl);

      var head = el("div", "w-panel");
      head.appendChild(mono("case ( isLoggedIn, isAdmin ) of  -- 今は ( " +
        (loggedIn ? "True" : "False") + ", " + (admin ? "True" : "False") + " )"));
      root.appendChild(head);

      var branches = [
        { pat: "( True, True )", val: '"管理者メニューを表示"', hit: loggedIn && admin },
        { pat: "( True, False )", val: '"通常メニューを表示"', hit: loggedIn && !admin },
        { pat: "( False, _ )", val: '"ログイン画面へ"', hit: !loggedIn }
      ];
      var steps = el("div", "w-steps");
      var matched = false;
      branches.forEach(function (b) {
        var isHit = b.hit && !matched;
        if (isHit) matched = true;
        var row = el("div", "w-step" + (isHit ? " w-step--active" : " w-step--future"));
        row.appendChild(el("span", "w-mono", b.pat + " -> " + b.val));
        if (isHit) row.appendChild(el("span", "w-hl w-small", "← 上から試して最初に合った枝"));
        steps.appendChild(row);
      });
      root.appendChild(steps);
      root.appendChild(el("p", "w-dim w-small",
        "( False, _ ) の _ は「何でもよい」。この3本で4通り全てを覆っているので網羅性チェックも通る。"));
    }
    render();
  }

  /* ================= 05 Maybeパイプライン実験 ================= */

  function initMaybeLab(body) {
    var input = "42";
    var root = el("div");
    body.appendChild(root);
    var PRESETS = ["42", "abc", "", "-7", "3.14"];

    function toIntElm(s) {
      // String.toInt の忠実な再現(整数のみ、小数はNothing)
      if (!/^-?\d+$/.test(s)) return null;
      return parseInt(s, 10);
    }

    function render() {
      root.textContent = "";

      var tabs = el("div", "w-row");
      tabs.appendChild(el("span", "w-dim w-small", "入力文字列:"));
      PRESETS.forEach(function (p) {
        tabs.appendChild(button('"' + p + '"', "w-btn w-btn--sm" + (p === input ? " w-btn--tab-on" : ""), function () {
          input = p;
          render();
        }));
      });
      root.appendChild(tabs);

      var n = toIntElm(input);
      var stages = [
        { label: 'String.toInt "' + input + '"', value: n === null ? "Nothing" : "Just " + n, ok: n !== null },
        { label: "|> Maybe.map (\\x -> x * 2)", value: n === null ? "Nothing(素通り)" : "Just " + n * 2, ok: n !== null },
        { label: "|> Maybe.withDefault 0", value: String(n === null ? 0 : n * 2), ok: true }
      ];
      stages.forEach(function (s, i) {
        if (i > 0) root.appendChild(el("div", "w-arrowline", "↓"));
        var box = el("div", "w-stage w-stage--active");
        box.appendChild(mono(s.label, "w-dim"));
        var v = mono(s.value, "w-stage__val");
        if (!s.ok) v.className = "w-mono w-res--nothing";
        box.appendChild(v);
        root.appendChild(box);
      });
      root.appendChild(el("p", "w-dim w-small",
        n === null
          ? "どこかで Nothing になると、以降の Maybe.map は何もせず素通りし、最後の withDefault で安全に着地する。"
          : "全段 Just のまま流れ、最後に中身が取り出された。if の入れ子は1つもない。"));
    }
    render();
  }

  /* ================= 06 fold ステッパー ================= */

  function initFoldStepper(body) {
    var opIndex = 0;
    var step = 0; // 0=初期値のみ, 1..5=各要素処理後
    var LIST = [3, 1, 4, 1, 5];
    var OPS = [
      {
        name: "List.foldl (+) 0",
        init: "0",
        apply: function (acc, x) { return String(Number(acc) + x); },
        note: "合計。JSの reduce((a, x) => a + x, 0) と同じ"
      },
      {
        name: "List.foldl max 0",
        init: "0",
        apply: function (acc, x) { return String(Math.max(Number(acc), x)); },
        note: "最大値。accに「これまでの勝者」を持ち回る"
      },
      {
        name: "List.foldl (::) []",
        init: "[]",
        apply: function (acc, x) {
          var inner = acc === "[]" ? "" : acc.slice(1, -1);
          return "[" + x + (inner ? "," + inner : "") + "]";
        },
        note: "先頭に積みながら畳む → 結果はreverse! foldlの処理順が見える"
      }
    ];

    var root = el("div");
    body.appendChild(root);

    function render() {
      root.textContent = "";
      var op = OPS[opIndex];

      var tabs = el("div", "w-row");
      OPS.forEach(function (o, i) {
        tabs.appendChild(button(o.name, "w-btn w-btn--sm" + (i === opIndex ? " w-btn--tab-on" : ""), function () {
          opIndex = i;
          step = 0;
          render();
        }));
      });
      root.appendChild(tabs);

      var row = el("div", "w-row w-chips");
      row.appendChild(el("span", "w-dim w-small", "リスト:"));
      LIST.forEach(function (x, i) {
        var cls = "w-chip" + (i < step ? " w-chip--gone" : i === step ? " w-chip--picked" : "");
        row.appendChild(el("span", cls, String(x)));
      });
      root.appendChild(row);

      var acc = op.init;
      for (var i = 0; i < step; i++) acc = op.apply(acc, LIST[i]);

      var panel = el("div", "w-panel");
      if (step === 0) {
        panel.appendChild(mono("acc(初期値) = " + acc));
      } else {
        var prev = op.init;
        for (var j = 0; j < step - 1; j++) prev = op.apply(prev, LIST[j]);
        panel.appendChild(mono("acc: " + prev + "  と要素 " + LIST[step - 1] + " を混ぜる → " + acc, "w-hl"));
      }
      if (step === LIST.length) {
        panel.appendChild(mono("完了。結果 = " + acc, "w-stage__val"));
      }
      panel.appendChild(el("div", "w-dim w-small", op.note));
      root.appendChild(panel);

      var ctrl = el("div", "w-row");
      ctrl.appendChild(button(step < LIST.length ? "1要素たたむ" : "最初から", "w-btn w-btn--primary", function () {
        step = step < LIST.length ? step + 1 : 0;
        render();
      }));
      root.appendChild(ctrl);
    }
    render();
  }

  /* ================= 07 再帰ビジュアライザ ================= */

  function initRecursionViz(body) {
    // sum [3,1,4] の展開と収束を事前計算
    var LINES = [
      { text: "sum [3, 1, 4]", indent: 0, phase: 0 },
      { text: "= 3 + sum [1, 4]", indent: 1, phase: 0 },
      { text: "= 3 + (1 + sum [4])", indent: 2, phase: 0 },
      { text: "= 3 + (1 + (4 + sum []))", indent: 3, phase: 0 },
      { text: "= 3 + (1 + (4 + 0))      -- 空リスト = 基底ケース", indent: 3, phase: 1 },
      { text: "= 3 + (1 + 4)", indent: 2, phase: 1 },
      { text: "= 3 + 5", indent: 1, phase: 1 },
      { text: "= 8", indent: 0, phase: 1 }
    ];
    var shown = 1;
    var root = el("div");
    body.appendChild(root);

    function render() {
      root.textContent = "";
      root.appendChild(el("div", "w-dim w-small",
        shown <= 4 ? "▼ 展開フェーズ: 基底ケースに当たるまで自分を呼ぶ" : "▲ 収束フェーズ: 値が決まって戻っていく"));
      var panel = el("div", "w-panel");
      LINES.slice(0, shown).forEach(function (line, i) {
        var m = mono("  ".repeat(line.indent) + line.text, i === shown - 1 ? "w-hl" : "w-dim");
        panel.appendChild(m);
      });
      root.appendChild(panel);
      var ctrl = el("div", "w-row");
      ctrl.appendChild(button(shown < LINES.length ? "1ステップ進む" : "最初から", "w-btn w-btn--primary", function () {
        shown = shown < LINES.length ? shown + 1 : 1;
        render();
      }));
      root.appendChild(ctrl);
    }
    render();
  }

  /* ================= 08 レコード更新の可視化 ================= */

  function initRecordUpdate(body) {
    var versions = [{ name: "すずき", score: 10 }];
    var root = el("div");
    body.appendChild(root);

    function recordText(r) {
      return '{ name = "' + r.name + '", score = ' + r.score + " }";
    }

    function render() {
      root.textContent = "";
      var ctrl = el("div", "w-row");
      ctrl.appendChild(button("{ player | score = score + 5 }", "w-btn w-btn--sm", function () {
        var last = versions[versions.length - 1];
        versions.push({ name: last.name, score: last.score + 5 });
        render();
      }));
      ctrl.appendChild(button('{ player | name = "さとう" }', "w-btn w-btn--sm", function () {
        var last = versions[versions.length - 1];
        versions.push({ name: "さとう", score: last.score });
        render();
      }));
      ctrl.appendChild(button("リセット", "w-btn w-btn--sm", function () {
        versions = [{ name: "すずき", score: 10 }];
        render();
      }));
      root.appendChild(ctrl);

      var flow = el("div");
      versions.forEach(function (v, i) {
        if (i > 0) flow.appendChild(el("div", "w-arrowline", "↓ 更新構文(新しい値を作る)"));
        var box = el("div", "w-stage" + (i === versions.length - 1 ? " w-stage--active" : ""));
        box.appendChild(mono("v" + (i + 1) + ": " + recordText(v),
          i === versions.length - 1 ? "w-stage__val" : "w-dim"));
        flow.appendChild(box);
      });
      root.appendChild(flow);
      root.appendChild(el("p", "w-dim w-small",
        "過去の値(v1, v2, …)はすべて無傷で残っている。「更新」とは差分を持つ新しい値を作ること。"));
    }
    render();
  }

  /* ================= 09 TEAサイクル・シミュレータ ================= */

  function initTeaSim(body) {
    var count = 0;
    var animating = false;
    var root = el("div");
    body.appendChild(root);

    var counter = el("div", "w-row w-center");
    var minus = button("−", "w-btn", function () { fire(-1); });
    var plus = button("+", "w-btn w-btn--primary", function () { fire(1); });
    var countEl = el("span", "w-count", "0");
    counter.appendChild(minus);
    counter.appendChild(countEl);
    counter.appendChild(plus);
    root.appendChild(counter);
    root.appendChild(el("p", "w-dim w-small w-center", "↑ これが view が描いた画面。押すとサイクルが一周します"));

    var nodes = {};
    var flow = el("div", "w-noderow");
    [["view", "view"], ["msg", "Msg"], ["update", "update"], ["model", "Model"]].forEach(function (def, i) {
      if (i > 0) flow.appendChild(el("span", "w-flowarrow", "→"));
      var n = el("div", "w-node");
      n.appendChild(el("div", "t", def[1]));
      var v = el("div", "v", def[0] === "model" ? "0" : "…");
      n.appendChild(v);
      nodes[def[0]] = { box: n, val: v };
      flow.appendChild(n);
    });
    root.appendChild(flow);

    var log = el("div", "w-panel w-log w-mono w-small");
    log.appendChild(el("div", "w-dim", "-- ログ --"));
    root.appendChild(log);

    function highlight(key) {
      Object.keys(nodes).forEach(function (k) {
        nodes[k].box.className = "w-node" + (k === key ? " w-node--active" : "");
      });
    }

    function fire(delta) {
      if (animating) return;
      animating = true;
      minus.disabled = true;
      plus.disabled = true;
      var msg = delta > 0 ? "Increment" : "Decrement";
      var next = count + delta;
      var seq = [
        ["view", "onClick " + msg + " と宣言済み"],
        ["msg", msg + " が発生"],
        ["update", (delta > 0 ? "model + 1" : "model - 1") + " を計算"],
        ["model", count + " → " + next],
        ["view", "新しいModelで再描画"]
      ];
      seq.forEach(function (s, i) {
        setTimeout(function () {
          highlight(s[0]);
          nodes[s[0]].val.textContent = s[1];
          if (i === seq.length - 1) {
            count = next;
            countEl.textContent = String(count);
            nodes.model.val.textContent = String(count);
            log.insertBefore(el("div", null, "Msg: " + msg + "  /  Model: " + (next - delta) + " → " + next), log.children[1] || null);
            setTimeout(function () {
              highlight(null);
              animating = false;
              minus.disabled = false;
              plus.disabled = false;
            }, 450);
          }
        }, 460 * i);
      });
    }
  }

  /* ================= 10 フォーム状態インスペクタ ================= */

  function initFormLab(body) {
    var model = { name: "", email: "", password: "" };
    var root = el("div");
    body.appendChild(root);

    var cols = el("div", "w-cols");
    root.appendChild(cols);

    var left = el("div");
    [["name", "名前", "text"], ["email", "メール", "text"], ["password", "パスワード", "password"]].forEach(function (def) {
      var wrap = el("label", "w-field");
      wrap.appendChild(el("span", "w-dim w-small", def[1] + "(" + def[0] + ")"));
      var input = document.createElement("input");
      input.type = def[2];
      input.className = "w-input";
      input.addEventListener("input", function () {
        model[def[0]] = input.value;
        renderState();
      });
      wrap.appendChild(input);
      left.appendChild(wrap);
    });
    cols.appendChild(left);

    var right = el("div");
    var modelPanel = el("div", "w-panel w-mono w-small");
    var errorPanel = el("div", "w-panel w-small");
    right.appendChild(el("div", "w-dim w-small", "現在のModel(1キーストロークごとに新しい値):"));
    right.appendChild(modelPanel);
    right.appendChild(el("div", "w-dim w-small", "errors model(毎回計算する導出状態):"));
    right.appendChild(errorPanel);
    cols.appendChild(right);

    function errorsOf(m) {
      var out = [];
      if (m.name.trim() === "") out.push("名前を入力してください");
      if (m.email.indexOf("@") < 0) out.push("メールアドレスに @ が含まれていません");
      if (m.password.length < 8) out.push("パスワードは8文字以上にしてください");
      return out;
    }

    function renderState() {
      modelPanel.textContent =
        '{ name = "' + model.name + '"\n, email = "' + model.email + '"\n, password = "' +
        "*".repeat(model.password.length) + '"\n}';
      errorPanel.textContent = "";
      var errs = errorsOf(model);
      if (errs.length === 0) {
        errorPanel.appendChild(el("div", "w-hl", "[]  — エラーなし。送信できる状態"));
      } else {
        errs.forEach(function (e) {
          errorPanel.appendChild(el("div", "w-res--nothing w-mono", '"' + e + '"'));
        });
      }
    }
    renderState();
  }

  /* ================= 11 Cmdラボ ================= */

  function initCmdLab(body) {
    var animating = false;
    var root = el("div");
    body.appendChild(root);

    var ctrl = el("div", "w-row");
    var rollBtn = button("サイコロを振る(Random)", "w-btn w-btn--primary", function () { fire("dice"); });
    var timeBtn = button("現在時刻を取る(Task)", "w-btn", function () { fire("time"); });
    ctrl.appendChild(rollBtn);
    ctrl.appendChild(timeBtn);
    root.appendChild(ctrl);

    var steps = el("div", "w-steps");
    root.appendChild(steps);
    var result = el("div", "w-panel w-mono");
    result.textContent = "(まだ何も依頼していません)";
    root.appendChild(result);

    function renderSteps(texts, active) {
      steps.textContent = "";
      texts.forEach(function (t, i) {
        var row = el("div", "w-step" + (i === active ? " w-step--active" : i > active ? " w-step--future" : " w-step--done"));
        row.appendChild(el("span", "no", String(i + 1)));
        row.appendChild(el("span", "w-small", t));
        steps.appendChild(row);
      });
    }

    function fire(kind) {
      if (animating) return;
      animating = true;
      rollBtn.disabled = true;
      timeBtn.disabled = true;
      var texts, finalText;
      if (kind === "dice") {
        var a = 1 + Math.floor(Math.random() * 6);
        var b = 1 + Math.floor(Math.random() * 6);
        texts = [
          "update が Cmd を返す: Random.generate GotDice diceGenerator",
          "ランタイムが乱数を引く(あなたのコードの外)",
          "結果が Msg で届く: GotDice ( " + a + ", " + b + " )",
          "update が Model に保存 → view が再描画"
        ];
        finalText = "dice = Just ( " + a + ", " + b + " )";
      } else {
        var now = new Date();
        var pad = function (n) { return String(n).padStart(2, "0"); };
        var t = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
        texts = [
          "update が Cmd を返す: Task.perform GotTime Time.now",
          "ランタイムが現在時刻を読む(あなたのコードの外)",
          "結果が Msg で届く: GotTime (Posix …)",
          "update が Model に保存 → view が再描画"
        ];
        finalText = "checkedAt = Just " + t;
      }
      texts.forEach(function (_, i) {
        setTimeout(function () {
          renderSteps(texts, i);
          if (i === texts.length - 1) {
            result.textContent = finalText;
            animating = false;
            rollBtn.disabled = false;
            timeBtn.disabled = false;
          }
        }, 520 * i);
      });
    }
  }

  /* ================= 12 Sub シミュレータ ================= */

  function initSubSim(body) {
    var running = false;
    var ticks = 0;
    var timer = null;
    var root = el("div");
    body.appendChild(root);

    var toggle = button("スタート", "w-btn w-btn--primary", function () {
      running = !running;
      if (running) {
        timer = setInterval(function () {
          ticks += 1;
          renderState();
        }, 500);
      } else {
        clearInterval(timer);
      }
      render();
    });

    var codeA = el("div", "w-step");
    var codeB = el("div", "w-step");
    var state = el("div", "w-panel w-mono");

    function render() {
      toggle.textContent = running ? "ストップ" : "スタート";
      codeA.className = "w-step" + (running ? " w-step--active" : " w-step--future");
      codeB.className = "w-step" + (running ? " w-step--future" : " w-step--active");
      renderState();
    }

    function renderState() {
      state.textContent =
        "model.running = " + (running ? "True" : "False") +
        "\n届いた Ticked の数 = " + ticks;
    }

    root.appendChild(el("div", "w-dim w-small", "subscriptions model が返しているもの(状態で切り替わる):"));
    codeA.appendChild(el("span", "w-mono", "Time.every 500 Ticked   -- 購読中: 500msごとにMsgが届く"));
    codeB.appendChild(el("span", "w-mono", "Sub.none                -- 何も購読しない"));
    var steps = el("div", "w-steps");
    steps.appendChild(codeA);
    steps.appendChild(codeB);
    root.appendChild(steps);
    root.appendChild(state);
    var ctrl = el("div", "w-row");
    ctrl.appendChild(toggle);
    ctrl.appendChild(button("カウンタをリセット", "w-btn w-btn--sm", function () {
      ticks = 0;
      renderState();
    }));
    root.appendChild(ctrl);
    render();
  }

  /* ================= 13 HTTP実験室 ================= */

  function initHttpLab(body) {
    var scenario = 0;
    var root = el("div");
    body.appendChild(root);

    var SCENARIOS = [
      {
        name: "成功",
        gates: [
          ["GET tips.json を送信", true],
          ["ステータス 200 OK", true],
          ["JSONとしてパース", true],
          ['decoder: field "tips" / topic / body', true]
        ],
        result: { ok: true, text: 'GotTips (Ok [ { topic = "==", body = "…" }, … ])\n→ Model は Loaded になり一覧を描画' }
      },
      {
        name: "404",
        gates: [
          ["GET tips.json を送信", true],
          ["ステータス 404 Not Found", false]
        ],
        result: { ok: false, text: "GotTips (Err (BadStatus 404))\n→ Failed \"サーバーエラー: 404\" を表示" }
      },
      {
        name: "壊れたJSON",
        gates: [
          ["GET tips.json を送信", true],
          ["ステータス 200 OK", true],
          ["JSONとしてパース", false]
        ],
        result: { ok: false, text: "GotTips (Err (BadBody …))\n→ Failed \"JSONの形が想定と違います…\" を表示" }
      },
      {
        name: "形が違うJSON",
        gates: [
          ["GET tips.json を送信", true],
          ["ステータス 200 OK", true],
          ["JSONとしてパース", true],
          ['decoder: field "tips" が見つからない', false]
        ],
        result: { ok: false, text: 'GotTips (Err (BadBody "Expecting an OBJECT with a field named `tips`"))\n→ 不正なデータがModelに入る道はない' }
      },
      {
        name: "オフライン",
        gates: [
          ["GET tips.json を送信", false]
        ],
        result: { ok: false, text: "GotTips (Err NetworkError)\n→ Failed \"ネットワークに繋がりません\" を表示" }
      }
    ];

    function render() {
      root.textContent = "";
      var sc = SCENARIOS[scenario];

      var tabs = el("div", "w-row");
      SCENARIOS.forEach(function (s, i) {
        tabs.appendChild(button(s.name, "w-btn w-btn--sm" + (i === scenario ? " w-btn--tab-on" : ""), function () {
          scenario = i;
          render();
        }));
      });
      root.appendChild(tabs);

      var list = el("div", "w-panel");
      sc.gates.forEach(function (g) {
        var row = el("div", "w-gate " + (g[1] ? "w-gate--pass" : "w-gate--fail"));
        row.appendChild(el("span", "ic", g[1] ? "✓" : "✗"));
        row.appendChild(el("span", null, g[0]));
        list.appendChild(row);
      });
      root.appendChild(list);

      var res = el("div", "w-panel " + (sc.result.ok ? "w-panel--ok" : "w-panel--err"));
      res.appendChild(mono(sc.result.text, "w-small"));
      root.appendChild(res);
      root.appendChild(el("p", "w-dim w-small",
        "どの失敗も例外ではなく Result Err の「値」としてupdateに届く。だから通信でもアプリは落ちない。"));
    }
    render();
  }

  /* ================= 14 境界シーケンス(メモアプリ版) ================= */

  var PORT_SCENARIOS = [
    {
      name: "起動(保存あり)",
      steps: [
        { f: "js", t: "ls", l: 'localStorage.getItem("elm-basics-note")', d: "グルーJSが前回のメモを読みに行く。" },
        { f: "ls", t: "js", l: "保存済みの文字列が返る", d: "この時点ではまだ「ただのJSの値」。" },
        { f: "js", t: "elm", l: "Elm.Main.init({ flags: メモ文字列 })", d: "起動引数(flags)としてElmへ渡す。" },
        { f: "elm", t: "elm", l: "Decode.string で検証 → 復元", d: "文字列でなければ Result.withDefault で空文字に安全に着地。" }
      ]
    },
    {
      name: "起動(初回)",
      steps: [
        { f: "js", t: "ls", l: "getItem → null", d: "まだ何も保存されていない。" },
        { f: "js", t: "elm", l: "init({ flags: null })", d: "「無かった」という事実をそのまま渡す。" },
        { f: "elm", t: "elm", l: "Decode.decodeValue が Err → 空のメモで開始", d: "クラッシュではなく、既定値へのフォールバック。" }
      ]
    },
    {
      name: "入力して保存",
      steps: [
        { f: "elm", t: "elm", l: "NoteChanged \"新しい本文\" → update", d: "onInput が1文字ごとにMsgを発生させる。" },
        { f: "elm", t: "elm", l: "update が ( 新Model, saveNote 本文 ) を返す", d: "保存はCmd(依頼書)。updateは実行しない。" },
        { f: "elm", t: "js", l: "ports.saveNote.subscribe(...) が受信", d: "port の向こう側(JS)へ値が届く。" },
        { f: "js", t: "ls", l: 'localStorage.setItem(key, note)', d: "グルーJSが書き込んで完了(片道)。" }
      ]
    }
  ];

  function initPortsSeq(body) {
    var scenario = 0;
    var cur = -1;
    var root = el("div");
    body.appendChild(root);
    var LANE = { js: ["w-lane w-lane--js", "グルーJS"], elm: ["w-lane w-lane--elm", "Elm"], ls: ["w-lane w-lane--ls", "localStorage"] };

    function render() {
      root.textContent = "";
      var sc = PORT_SCENARIOS[scenario];

      var tabs = el("div", "w-row");
      PORT_SCENARIOS.forEach(function (s, i) {
        tabs.appendChild(button(s.name, "w-btn" + (i === scenario ? " w-btn--tab-on" : ""), function () {
          scenario = i;
          cur = -1;
          render();
        }));
      });
      root.appendChild(tabs);

      var list = el("div", "w-steps");
      sc.steps.forEach(function (s, i) {
        var cls = "w-step" + (i === cur ? " w-step--active" : i > cur ? " w-step--future" : " w-step--done");
        var row = el("div", cls);
        row.appendChild(el("span", "no", String(i + 1)));
        row.appendChild(el("span", LANE[s.f][0], LANE[s.f][1]));
        row.appendChild(el("span", "w-dim", s.f === s.t ? "内部" : "→"));
        if (s.f !== s.t) row.appendChild(el("span", LANE[s.t][0], LANE[s.t][1]));
        row.appendChild(el("span", "w-mono w-small", s.l));
        list.appendChild(row);
      });
      root.appendChild(list);

      var desc = el("div", "w-panel w-small");
      desc.textContent = cur < 0 ? "「次へ」で1手順ずつ進みます。" : sc.steps[cur].d;
      root.appendChild(desc);

      var last = cur >= sc.steps.length - 1;
      var ctrl = el("div", "w-row");
      ctrl.appendChild(button(last ? "最初から" : "次へ →", "w-btn w-btn--primary", function () {
        cur = last ? -1 : cur + 1;
        render();
      }));
      root.appendChild(ctrl);
    }
    render();
  }

  /* ================= 15 Fuzzテスト・デモ ================= */

  function initFuzzDemo(body) {
    var root = el("div");
    body.appendChild(root);

    var PROPS = [
      {
        name: "reverse (reverse xs) == xs",
        check: function (xs) {
          var r = xs.slice().reverse().reverse();
          return JSON.stringify(r) === JSON.stringify(xs);
        }
      },
      {
        name: "reverse xs == xs(わざと壊れた性質)",
        check: function (xs) {
          return JSON.stringify(xs.slice().reverse()) === JSON.stringify(xs);
        }
      },
      {
        name: "List.sort してから length は不変",
        check: function (xs) {
          return xs.slice().sort(function (a, b) { return a - b; }).length === xs.length;
        }
      }
    ];

    function randomList() {
      var n = Math.floor(Math.random() * 6); // 0〜5要素(空リストも出る)
      return range(n).map(function () { return Math.floor(Math.random() * 20) - 10; });
    }

    var out = el("div");
    var tabs = el("div", "w-row");
    PROPS.forEach(function (p) {
      tabs.appendChild(button(p.name, "w-btn w-btn--sm", function () { run(p); }));
    });
    root.appendChild(el("div", "w-dim w-small", "性質を選ぶと、ランダムなリスト100本で検証します(fuzzテストの疑似体験):"));
    root.appendChild(tabs);
    root.appendChild(out);

    function run(prop) {
      out.textContent = "";
      var failures = [];
      for (var i = 0; i < 100; i++) {
        var xs = randomList();
        if (!prop.check(xs)) failures.push(xs);
      }
      var panel = el("div", "w-panel " + (failures.length === 0 ? "w-panel--ok" : "w-panel--err"));
      if (failures.length === 0) {
        panel.appendChild(mono("✓ 100/100 パス — この性質は(この試行では)破れなかった"));
      } else {
        panel.appendChild(mono("✗ " + failures.length + "/100 失敗"));
        panel.appendChild(mono("反例: [" + failures[0].join(", ") + "]", "w-res--nothing"));
        panel.appendChild(el("div", "w-dim w-small",
          "fuzzテストはこうして「思い込み」を反例つきで壊してくれる。elm-testのFuzzは反例を最小化までする。"));
      }
      out.appendChild(panel);
    }
  }

  /* ================= 16 ありえない状態を作れなくする ================= */

  function initImpossibleStates(body) {
    var design = 0; // 0=bool組 1=カスタム型
    var root = el("div");
    body.appendChild(root);

    function render() {
      root.textContent = "";
      var tabs = el("div", "w-row");
      tabs.appendChild(button("Bool 2つで設計", "w-btn w-btn--sm" + (design === 0 ? " w-btn--tab-on" : ""), function () { design = 0; render(); }));
      tabs.appendChild(button("カスタム型で設計", "w-btn w-btn--sm" + (design === 1 ? " w-btn--tab-on" : ""), function () { design = 1; render(); }));
      root.appendChild(tabs);

      var code = el("div", "w-panel");
      if (design === 0) {
        code.appendChild(mono("{ isLoading : Bool\n, hasError : Bool\n}"));
      } else {
        code.appendChild(mono("type State\n    = Loading\n    | Loaded Data\n    | Failed String"));
      }
      root.appendChild(code);

      var states = el("div", "w-steps");
      if (design === 0) {
        [
          ["( False, False )", "完了…データはどこに?", false],
          ["( True, False )", "読込中", true],
          ["( False, True )", "エラー", true],
          ["( True, True )", "読込中かつエラー??", false]
        ].forEach(function (s) {
          var row = el("div", "w-step" + (s[2] ? "" : " w-step--future"));
          row.appendChild(el("span", "w-mono", s[0]));
          row.appendChild(el("span", "w-small" + (s[2] ? "" : " w-res--nothing"), s[1] + (s[2] ? "" : " ← 表現できてしまう矛盾")));
          states.appendChild(row);
        });
      } else {
        [
          ["Loading", "読込中(データは持ちようがない)"],
          ["Loaded data", "成功(データは必ずここにある)"],
          ["Failed reason", "失敗(理由は必ずここにある)"]
        ].forEach(function (s) {
          var row = el("div", "w-step");
          row.appendChild(el("span", "w-mono", s[0]));
          row.appendChild(el("span", "w-small w-hl", s[1]));
          states.appendChild(row);
        });
      }
      root.appendChild(states);
      root.appendChild(el("p", "w-dim w-small",
        design === 0
          ? "4通りのうち2通りが「ありえない状態」。テストとレビューで守り続けるしかない。"
          : "3通りすべてが正当。ありえない状態は型レベルで存在しない — Make impossible states impossible."));
    }
    render();
  }

  /* ================= 初期化 ================= */

  var WIDGETS = {
    "error-quiz": initErrorQuiz,
    "curry-pipe": initCurryPipe,
    "pattern-sim": initPatternSim,
    "maybe-lab": initMaybeLab,
    "fold-stepper": initFoldStepper,
    "recursion-viz": initRecursionViz,
    "record-update": initRecordUpdate,
    "tea-sim": initTeaSim,
    "form-lab": initFormLab,
    "cmd-lab": initCmdLab,
    "sub-sim": initSubSim,
    "http-lab": initHttpLab,
    "ports-seq": initPortsSeq,
    "fuzz-demo": initFuzzDemo,
    "impossible-states": initImpossibleStates
  };

  Array.prototype.forEach.call(document.querySelectorAll("[data-widget]"), function (node) {
    var init = WIDGETS[node.getAttribute("data-widget")];
    var bodyEl = node.querySelector(".widget__body");
    if (init && bodyEl) {
      try {
        init(bodyEl);
      } catch (e) {
        bodyEl.appendChild(el("p", "w-dim", "ウィジェットの初期化に失敗しました: " + e.message));
      }
    }
  });
})();
