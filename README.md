# Flowline · Requirements Workspace

以虛構的泰國工廠收料審核 User Story 展示需求變更、限制清單與 BPMN 流程的追溯關係。這是論文展示用的前端情境，資料與結果均已預製。

目前功能與展示邊界詳見 [DEMO_SPEC.md](DEMO_SPEC.md)。

## 啟動

需要 Node.js 20.19+。

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

執行 `npm --prefix frontend run build` 可建立靜態檔案。

## 展示路徑

1. 在入口點選「連結 Jira」，從模擬的 TH-WMS 清單選擇 **TH-102 收料主管審核功能**。其他兩張 Story 是清單情境資料，沒有預製流程。
2. 檢視 V1 的描述與驗收條件，按「生成 BPMN」。處理狀態結束後，查看限制清單、來源文字及對應 BPMN 元素。
3. 按「更新需求」，將描述與驗收條件改為 `frontend/src/mock/story-v2.json` 的內容，增加 100,000 THB 財務複審規則，再按「生成 BPMN」。
4. 再次更新，依 `frontend/src/mock/story-v3.json` 輸入 50,000 THB 門檻與 24 小時單次提醒，生成 V3。
5. 透過版本選單查看已生成的 V1–V3；需求文字、限制清單與 BPMN 會同步切換。未生成的版本不會先出現在選單。

此版本只接受與三版預製 Story 相符的輸入，輸入其他內容會顯示沒有對應結果。模擬的 Jira 連結、限制整理與 BPMN 生成都沒有接上外部服務或 LLM。資料來自 `frontend/src/mock/story-v*.json`、`frontend/src/mock/requirements.ts` 與 `frontend/public/bpmn/v*.bpmn`。

限制清單借鑑論文 10/27 Pilot 的「活動、限制、原文證據、支援狀態」分層，但目前展示案例的資料是人工編排的 fixture，不是 Pilot 的參考標註或自動抽取結果。「研究 IR 可表示」只表示可用目前模板描述；金額門檻、重提迴圈與計時提醒仍是展示需求。圖形高亮是預製對應，不代表演算法已驗證要求被滿足。
