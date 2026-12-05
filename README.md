# BPMN Requirements Assistant · Demo

虛構的泰國工廠收料審核案例。展示需求從 V1 到 V3 的變化，並將每版的要求、來源文字與 BPMN 元素連在一起。

## 啟動

需要 Node.js 20.19+。

```bash
npm --prefix frontend install
npm run dev
```

執行 `npm run build` 可建立靜態檔案。

## 展示路徑

1. 查看 V1 的 User Story 與需求追溯，按「載入預製 BPMN」。
2. 在流程圖右側點選要求，查看來源文字與對應元素。
3. 按「套用下一次變更」，檢查 V2 的財務複審要求與沿用要求，再載入 BPMN。
4. 重複操作至 V3，查看門檻修改與 24 小時提醒。
5. 左側切換歷史版本；需求文字、要求清單和 BPMN 會同步切換。

介面資料來自 `frontend/src/mock/story-v*.json`、`frontend/src/mock/requirements.ts` 與 `frontend/public/bpmn/v*.bpmn`。要求清單借鑑論文 10/27 Pilot 的「活動、限制、原文證據、支援狀態」分層，但此案例的展示資料是另外人工編排的 fixture，不是該 Pilot 的參考標註或自動抽取結果。標為「研究 IR 可表示」的項目只表示可用目前模板描述；金額門檻、重提迴圈與計時提醒仍是展示需求。圖形高亮是預製對應，不代表演算法已證明要求被滿足。

本 Demo 無 Jira、LLM 或正式 BPMN 語意驗證。若修改 Story 草稿，系統會要求先還原預設案例，再載入對應圖，避免將固定圖誤認為依新文字產生。
