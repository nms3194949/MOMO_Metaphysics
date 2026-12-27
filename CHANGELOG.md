# Changelog

## Web 0.4.1 (2026-12-27)
- 交節起點與大運起始日改以台灣時間顯示；API 保留 UTC `start`，新增 `start_taiwan`。
- 新增性別欄位，依「陽男陰女順、陰男陽女逆」選擇大運方向；不指定時仍列出兩種情境。

## Web 0.4.0 (2026-12-27)
- Migrate complete research knowledge v0.3.0; port calendar engine to JS.
- Server-side Cloudflare Worker; responsive UI; no client-side rule database.
- Add automated calendar smoke tests. Deployment authorization and live acceptance pending.
- No calibrated forecast or new validated destiny rules.
