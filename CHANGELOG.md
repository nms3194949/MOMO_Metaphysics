# Changelog

## Web 0.7.0 (2026-12-27)
- **首頁改為先給結論**：一個重點、原因、三件要做的事；再依時間（今天、這個月、今年、這十年）與領域看建議。
- 建議會依日主強弱調整做法，並提醒流運觸動的生活面向。
- 未來 12 個月改列主題與建議；干支、十神、大運等排盤資料收進「給懂命理的人看」。
- 表單只留必要欄位，時區、換日、夏令時間與經度收進進階設定。

## Knowledge 0.3.4 (2026-12-27)
- 新增 BAZ-009、BAZ-010、APP-003 與建議文字庫 `knowledge/advice.json`。

## Web 0.6.0 (2026-12-27)
- 新增盲測日記 `/blind`：80 天、每日二選一、集滿才揭曉；判定門檻事先公布。
- 盲測進行中，主頁自動隱藏會洩漏答案的今日主題、流日與本週流日。
- 新增網站圖示。

## Knowledge 0.3.3 (2026-12-27)
- 古籍網路轉錄校勘：SRC-011 至 SRC-018；更新 CAL-006、CAL-009、CYC-001、BAZ-001、BAZ-003。
- 十二支藏干集合與《淵海子平》對比 12/12；排序及司事權重不由此證成。
- 新增 BAZ-004 至 BAZ-008：季節旺相、扶抑例外、格局成敗救應、調候及司事與藏干分離，僅為研究候選，不接入引擎。
- 新增研究紀錄 RES-2026-12-27-03；未改引擎與既有 golden fixtures；原刻與部分全文待核。

## Web 0.5.0 (2026-12-27)
- **排盤修正**：早晚子時制下，23 點後的時干改由次日日干起算；原本會與當日凌晨子時相同。
- 23 點後、夏令或戰時時間出生者並列其他排法並提醒；可選填經度比較真太陽時。
- 節氣改用 VSOP87 預先計算的時刻表，2026 年十二節與香港天文台相符（原誤差最多約 13 分鐘）。
- 六大領域標明只依今日流日；匯出檔加入引擎版本、設定與輸入。
- API：請求大小邊讀邊限制、依 IP 限流、區分輸入錯誤與內部錯誤；`/api/status` 新增 `engine`、`commit`。
- 部署：鎖定依賴與 Actions 版本；上線前先以本機 Worker 驗收，上線後須確認版本一致。
- 修正分析時間落在 2100 年最後一週會失敗的問題。
- 新增標準答案測試與知識庫檢查。

## Knowledge 0.3.2 (2026-12-27)
- 補齊規則欄位，更新 ISS-001 至 ISS-005 狀態；新增 CAL-009、CAL-010、SRC-009、SRC-010。
- BAZ-003 藏干移除不足以支持的 SRC-007，標示來源待補。

## Knowledge 0.3.1 (2026-12-27)
- 新增 SRC-008、CAL-008；核對 2026 年 12 月 25 至 31 日干支與大雪時刻（補記）。

## Web 0.4.1 (2026-12-27)
- 交節起點與大運起始日改以台灣時間顯示；API 保留 UTC `start`，新增 `start_taiwan`。
- 新增性別欄位，依「陽男陰女順、陰男陽女逆」選擇大運方向；不指定時仍列出兩種情境。

## Web 0.4.0 (2026-12-27)
- Migrate complete research knowledge v0.3.0; port calendar engine to JS.
- Server-side Cloudflare Worker; responsive UI; no client-side rule database.
- Add automated calendar smoke tests. Deployment authorization and live acceptance pending.
- No calibrated forecast or new validated destiny rules.
