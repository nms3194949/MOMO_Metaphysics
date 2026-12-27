# MOMO 人生週期羅盤｜Web v0.4.1

私人 GitHub 主庫。原始知識庫 `knowledge/knowledge.json` 從 Library v0.3.0 移轉，保留來源、規則與研究限制。`src/` 是伺服器運算，`public/` 只放介面；不把知識庫或密鑰放進靜態資產。

## 部署
Cloudflare Workers Builds，連結此 GitHub repo，production branch main，Worker 名稱 `momo-lifecompass`，build command `npm test`，deploy command `npx wrangler deploy`。部署前須由帳號擁有人授權；未確認上線前不得宣稱網站可用。

## 研究
每次讀取 GitHub 最新知識庫與程式，保留原始來源、規則 ID、矛盾、回歸測試及變更紀錄。未驗證的運勢只能作傳統文化與反思參考，不能當客觀預測。週為流日彙整。節氣近似，交節與時區邊界須覆核。出生資料不主動儲存；部署者仍須檢查平台記錄設定。
