# MOMO 人生週期羅盤｜Web v0.7.0

GitHub 主庫。原始知識庫 `knowledge/knowledge.json` 從 Library v0.3.0 移轉，保留來源、規則與研究限制。`src/` 是伺服器運算，`public/` 只放介面；不把知識庫或密鑰放進靜態資產。

## 部署
合併到 main 後，由 GitHub Actions 測試、部署到 Worker `momo-lifecompass`，並確認 workers.dev 與 life.momowinwin.com 都已換成該版本。Pull Request 只測試、不部署。

## 研究
每次讀取 GitHub 最新知識庫與程式，保留原始來源、規則 ID、矛盾、回歸測試及變更紀錄。未驗證的運勢只能作傳統文化與反思參考，不能當客觀預測。週為流日彙整。節氣以 VSOP87 時刻表計算，交節前後仍須覆核出生時間。出生資料不主動儲存；部署者仍須檢查平台記錄設定。

## 盲測日記
`/blind`：每天兩段描述，一段依本人日主，一段依對照；集滿 80 天才一次揭曉。紀錄只存在使用者的瀏覽器，伺服器不保存。規則寫在 `src/blind.js`，**盲測進行期間不可修改描述文字、抽選方式或判定門檻**，否則已進行的盲測會失效。

## 開發
```bash
npm ci
npm test              # 單元、標準答案、知識庫檢查
npm run build:terms   # 重建節氣表
npm run dev           # 本機 Worker；另開視窗執行 npm run smoke -- http://127.0.0.1:8787
```
`tests/fixtures/golden.json` 是外部固定答案，測試失敗時先查引擎，不可改寫答案來通過測試。所有變更以 Pull Request 提出，測試通過並經人工審核後才合併。
