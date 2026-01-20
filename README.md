## 这是什么

一个**小说打分 / 排雷**的前端小站（表格编辑 + 搜索过滤 + 本地自动保存 + JSON 导入导出）。

- 交互形态参考了类似“打分表格 + 导出/清空”的站点：[`https://rating.feminism-nv.space/`](https://rating.feminism-nv.space/)
- 数据默认保存在浏览器 `LocalStorage`，不需要后端、不需要域名也能用

## 本地运行（开发）

```bash
npm i
npm start
```

## 关键功能

- **新增记录**：书名、作者、评分（1-5）、标签、雷点/预警、备注
- **表格内编辑**：直接改单元格会自动保存
- **搜索/过滤/排序**：按关键字、最低评分筛选，支持按最近更新/评分/书名排序
- **导出/导入 JSON**：方便迁移、备份、协作

## 部署到 Vercel（无域名也能上线）

- **适合场景**：先快速上线，后续想加登录/数据库/全文检索时也好扩展
- **做法**：
  - 把仓库推到 GitHub
  - Vercel 新建项目，选择该仓库
  - Root Directory 选 `projects/javascript`
  - Framework 选 Create React App（或让它自动识别）
  - Build Command: `npm run build`
  - Output Directory: `build`

## 部署到 GitHub Pages（纯静态）

CRA 部署到 GitHub Pages 需要配置 `homepage` 和发布脚本。由于你还没确定 `username/repo`，这里给出模板：

1) 在 `projects/javascript/package.json` 增加：

```json
{
  "homepage": "https://<你的GitHub用户名>.github.io/<你的仓库名>"
}
```

2) 安装并配置 `gh-pages`（只在你本地做一次）：

```bash
npm i -D gh-pages
```

3) 在 `projects/javascript/package.json` 增加 scripts：

```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

4) 发布：

```bash
npm run deploy
```

然后在 GitHub 仓库 Settings → Pages 里确认分支/目录配置即可。
