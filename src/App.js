import React, { useMemo, useState } from "react";

const BASE_SCORE = 10;

function downloadText(filename, text, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * mode:
 * - "presence": 存在 = 扣分；不存在 = 不扣分
 * - "absence":  没有 = 扣分；有 / 明确体现 = 不扣分
 */
const PENALTY_ITEMS = [
  {
    id: 1,
    code: "author_has_male_or_bl",
    mode: "presence",
    defaultPenalty: 1,
    text: "作者预收 / 写过男主文、BL、言情。",
  },
  {
    id: 2,
    code: "unfinished_or_bad_serialization",
    mode: "presence",
    defaultPenalty: 1,
    text: "连载中 / 断更 / 卡 v / 坑文等操作。",
  },
  {
    id: 3,
    code: "bad_writing_or_plot",
    mode: "presence",
    defaultPenalty: 1,
    text: "文笔差 / 一般，剧情设定欠缺。",
  },
  {
    id: 4,
    code: "toxic_comments_or_closed",
    mode: "presence",
    defaultPenalty: 1,
    text: "评论区磕 cp、吵架，作者关闭评论区等。",
  },
  {
    id: 5,
    code: "author_real_life_issues",
    mode: "presence",
    defaultPenalty: 1,
    text: "作者现实其他骚操作（已婚、提男友、拒绝激女读者等）。",
  },
  {
    id: 6,
    code: "ambiguous_female_relationships",
    mode: "presence",
    defaultPenalty: 1,
    text: "描写氛围、语言、过于暧昧，女角色之间（非女主）关系有百合倾向。",
  },
  {
    id: 7,
    code: "low_female_male_ratio",
    mode: "presence",
    defaultPenalty: 1,
    text: "女男比例低于 2:1。",
  },
  {
    id: 8,
    code: "follow_father_surname",
    mode: "presence",
    defaultPenalty: 1,
    text: "随父姓，默认任何角色随父姓（不单指主角），不指出也不批判也没改变。",
  },
  {
    id: 9,
    code: "bad_female_characters",
    mode: "presence",
    defaultPenalty: 1,
    text: "女性角色塑造不用心、刻板印象（取名随意、脸谱化、平面化）。",
  },
  {
    id: 10,
    code: "serving_male_gaze",
    mode: "presence",
    defaultPenalty: 1,
    text: "服美役（白幼瘦、面部、高跟鞋、胸臀腿特写、衣服配饰等外貌方面的描写）。",
  },
  {
    id: 11,
    code: "drag_other_women",
    mode: "presence",
    defaultPenalty: 1,
    text: "驴竞、拉踩其他女角色。",
  },
  {
    id: 12,
    code: "ignore_or_objectify_women",
    mode: "presence",
    defaultPenalty: 1,
    text: "忽略女性困难处境、物化女性。",
  },
  {
    id: 13,
    code: "gender_identity_issues",
    mode: "presence",
    defaultPenalty: 1,
    text: "性别认知障碍，自称哥、爸、爷、弟等，女扮男装，女角色被称为先生等。",
  },
  {
    id: 14,
    code: "support_men_or_take_in_sons",
    mode: "presence",
    defaultPenalty: 1,
    text: "扶持男性、接男儿，有男人分享女角色胜利果实 / 成果 / 遗产等。",
  },
  {
    id: 15,
    code: "male_female_sexual_connection",
    mode: "presence",
    defaultPenalty: 1,
    text: "男性角色与女性角色存在单向 / 双向性缘。",
  },
  {
    id: 16,
    code: "beautify_men",
    mode: "presence",
    defaultPenalty: 1,
    text: "美化男性（母父对比、男性深情、男性友情、男性导师等）、偏爱男性。",
  },
  {
    id: 17,
    code: "male_growth_arc",
    mode: "presence",
    defaultPenalty: 1,
    text: "男性角色有高光、有成长线。",
  },
  {
    id: 18,
    code: "non_critical_boys_love_elements",
    mode: "presence",
    defaultPenalty: 1,
    text: "掺腐（非批判）。",
  },
  {
    id: 19,
    code: "misogynistic_words",
    mode: "presence",
    defaultPenalty: 1,
    text: "存在厌女词、辱女词（s|b、m|d、cao、草字头等，包括但不限于这类词）。",
  },
  {
    id: 20,
    code: "male_centric_words",
    mode: "presence",
    defaultPenalty: 1,
    text: "存在男本位词：男|女、父|母、师父、师叔、徒弟等，嫖娼、妓女、嫁娶、奴才、婢女等偏旁为女的贬义词。",
  },
  {
    id: 21,
    code: "sexual_violence_against_women",
    mode: "presence",
    defaultPenalty: 1,
    text: "用性侵、造黄谣等方式惩罚女性、描写角色性行为等（非批判角度）。",
  },
  {
    id: 22,
    code: "over_pain_less_resistance",
    mode: "presence",
    defaultPenalty: 1,
    text: "过度渲染女性苦楚 / 雄堕，但反抗 / 觉醒内容占比很少。",
  },
  {
    id: 23,
    code: "promote_feminism",
    mode: "absence",
    defaultPenalty: 1,
    text: "是否有提到推广或倡导女权的思想和行为【没有需扣分】。",
  },
  {
    id: 24,
    code: "explicit_anti_patriarchy",
    mode: "absence",
    defaultPenalty: 1,
    text: "是否有明确的反男权思想和行为【没有需扣分】。",
  },
  {
    id: 25,
    code: "women_as_first_sex",
    mode: "absence",
    defaultPenalty: 1,
    text: "是否默认女性为第一性【没有需扣分】。",
  },
];

const STATUS_LABEL = {
  unset: "未回答（按扣分计）",
  no: "不存在 / 不适用",
  yes: "存在 / 没有",
  serious: "情节严重",
  uncertain: "不确定 / 模糊（按扣分计）",
};

function getItemPenalty(item, answer) {
  const base = item.defaultPenalty ?? 1;
  if (!answer || answer.status === "unset" || answer.status === "uncertain") {
    // 没有明确标注 / 模糊 一律按扣分处理
    return -base;
  }

  if (item.mode === "presence") {
    if (answer.status === "no") return 0;
    if (answer.status === "yes") return -base;
  } else {
    // absence：没有 = 扣分，有 / 明确体现 = 不扣分
    if (answer.status === "no") {
      // “没有”对应此处的 no
      return -base;
    }
    if (answer.status === "yes") return 0;
  }

  if (answer.status === "serious") {
    const v = Number.isFinite(answer.seriousPenalty)
      ? Math.max(base, Math.abs(answer.seriousPenalty))
      : base * 2;
    return -v;
  }

  return 0;
}

function buildCsv(items, answers, { onlyHit }) {
  const header = ["编号", "项目", "模式", "状态", "扣分"].join(",");
  const rows = [header];

  items.forEach((item) => {
    const ans = answers[item.code];
    const penalty = getItemPenalty(item, ans);
    const hit = penalty < 0;
    if (onlyHit && !hit) return;

    const modeLabel = item.mode === "presence" ? "存在扣分" : "缺失扣分";
    const statusLabel = STATUS_LABEL[ans?.status ?? "unset"];
    const row = [
      item.id,
      `"${item.text.replace(/"/g, '""')}"`,
      modeLabel,
      statusLabel,
      penalty,
    ].join(",");
    rows.push(row);
  });

  return rows.join("\n");
}

export default function App() {
  const [title, setTitle] = useState("");
  const [answers, setAnswers] = useState(() =>
    Object.fromEntries(
      PENALTY_ITEMS.map((item) => [
        item.code,
        { status: "unset", seriousPenalty: item.defaultPenalty },
      ]),
    ),
  );

  const stats = useMemo(() => {
    let totalPenalty = 0;
    let hitCount = 0;
    let unanswered = 0;

    PENALTY_ITEMS.forEach((item) => {
      const ans = answers[item.code];
      const p = getItemPenalty(item, ans);
      totalPenalty += p;
      if (p < 0) hitCount += 1;
      if (!ans || ans.status === "unset") unanswered += 1;
    });

    const finalScore = BASE_SCORE + totalPenalty;
    return {
      totalPenalty,
      finalScore,
      hitCount,
      unanswered,
    };
  }, [answers]);

  function updateAnswer(code, patch) {
    setAnswers((prev) => ({
      ...prev,
      [code]: {
        ...prev[code],
        ...patch,
      },
    }));
  }

  function onExportCsv(onlyHit) {
    const csv = buildCsv(PENALTY_ITEMS, answers, { onlyHit });
    const baseName = title.trim() || "未命名作品";
    const suffix = onlyHit ? "命中减分项" : "完整减分表";
    downloadText(`${baseName}-${suffix}.csv`, "\uFEFF" + csv, "text/csv;charset=utf-8");
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="title">女向作品减分排雷表</h1>
          <p className="subtitle">
            原始分 {BASE_SCORE} 分，按减分项逐条扣分。未明确标注 / 模糊不清一律视为需要扣分。
          </p>
        </div>
      </header>

      <section className="card">
        <h2 className="cardTitle">作品信息与总分</h2>
        <div className="grid">
          <label className="field fieldFull">
            <span className="label">作品名称（必填）</span>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入作品名称，用于导出文件名和展示结果"
            />
          </label>
        </div>

        <div className="scoreSummary">
          <div className="scoreBlock">
            <div className="scoreLabel">总分</div>
            <div className="scoreValue">{stats.finalScore}</div>
            <div className="scoreHint">
              = 原始 {BASE_SCORE} 分 {stats.totalPenalty < 0 ? `${stats.totalPenalty}` : ""}
            </div>
          </div>
          <div className="scoreMeta">
            <span className="badge">
              命中减分项：{stats.hitCount} / {PENALTY_ITEMS.length}
            </span>
            <span className="badge">
              未明确回答：{stats.unanswered} 项（按需要扣分计算）
            </span>
          </div>
        </div>

        <div className="formActions">
          <button className="btn btnPrimary" type="button" onClick={() => onExportCsv(false)}>
            导出完整减分表（CSV）
          </button>
          <button className="btn btnGhost" type="button" onClick={() => onExportCsv(true)}>
            仅导出命中减分项（CSV）
          </button>
        </div>
      </section>

      <section className="card">
        <h2 className="cardTitle">逐项减分问卷（请逐条作答，不允许跳过）</h2>
        <div className="penaltyList">
          {PENALTY_ITEMS.map((item) => {
            const ans = answers[item.code];
            const penalty = getItemPenalty(item, ans);
            const modeLabel = item.mode === "presence" ? "存在 = 扣分" : "没有 = 扣分";

            return (
              <div key={item.code} className="penaltyItem">
                <div className="penaltyHeader">
                  <div className="penaltyIndex">{item.id}.</div>
                  <div className="penaltyText">
                    <div>{item.text}</div>
                    <div className="penaltyMode">{modeLabel}，基础扣分 {item.defaultPenalty} 分，可因情节严重增加。</div>
                  </div>
                  <div className="penaltyScore">
                    当前扣分
                    <span className="penaltyScoreValue">{penalty}</span>
                  </div>
                </div>

                <div className="penaltyOptions">
                  <label className="radioLabel">
                    <input
                      type="radio"
                      name={`p-${item.code}`}
                      checked={ans?.status === "no"}
                      onChange={() => updateAnswer(item.code, { status: "no" })}
                    />
                    <span>
                      {item.mode === "presence"
                        ? "不存在 / 明确没有（不扣分）"
                        : "有明确体现 / 做到（不扣分）"}
                    </span>
                  </label>

                  <label className="radioLabel">
                    <input
                      type="radio"
                      name={`p-${item.code}`}
                      checked={ans?.status === "yes"}
                      onChange={() => updateAnswer(item.code, { status: "yes" })}
                    />
                    <span>
                      {item.mode === "presence"
                        ? `存在（-${item.defaultPenalty} 分）`
                        : `没有（-${item.defaultPenalty} 分）`}
                    </span>
                  </label>

                  <label className="radioLabel">
                    <input
                      type="radio"
                      name={`p-${item.code}`}
                      checked={ans?.status === "serious"}
                      onChange={() =>
                        updateAnswer(item.code, {
                          status: "serious",
                          seriousPenalty: Math.max(item.defaultPenalty * 2, 2),
                        })
                      }
                    />
                    <span>情节严重，自定义扣分：</span>
                    <input
                      type="number"
                      className="seriousInput"
                      min={item.defaultPenalty}
                      value={
                        ans?.status === "serious" && Number.isFinite(ans.seriousPenalty)
                          ? ans.seriousPenalty
                          : item.defaultPenalty * 2
                      }
                      onChange={(e) =>
                        updateAnswer(item.code, {
                          status: "serious",
                          seriousPenalty: Number(e.target.value) || item.defaultPenalty * 2,
                        })
                      }
                    />
                    <span> 分（无上限）</span>
                  </label>

                  <label className="radioLabel">
                    <input
                      type="radio"
                      name={`p-${item.code}`}
                      checked={ans?.status === "uncertain"}
                      onChange={() => updateAnswer(item.code, { status: "uncertain" })}
                    />
                    <span>不确定 / 模棱两可（按需要扣分处理）</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="cardTitle">主楼用减分项总表（概览）</h2>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>编号</th>
                <th>项目</th>
                <th style={{ width: 100 }}>模式</th>
                <th style={{ width: 140 }}>状态</th>
                <th style={{ width: 80 }}>扣分</th>
              </tr>
            </thead>
            <tbody>
              {PENALTY_ITEMS.map((item) => {
                const ans = answers[item.code];
                const penalty = getItemPenalty(item, ans);
                const modeLabel = item.mode === "presence" ? "存在扣分" : "缺失扣分";
                const statusLabel = STATUS_LABEL[ans?.status ?? "unset"];
                const isHit = penalty < 0;

                return (
                  <tr key={item.code} className={isHit ? "hitRow" : undefined}>
                    <td>{item.id}</td>
                    <td>{item.text}</td>
                    <td>{modeLabel}</td>
                    <td>{statusLabel}</td>
                    <td>{penalty}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="footer">
        <span>后续可以在此基础上增加加分项、雷点词库分组和长图导出等功能。</span>
      </footer>
    </div>
  );
}

