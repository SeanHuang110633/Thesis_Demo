# BPMN Requirements Assistant · Demo

一個虛構泰國工廠收料審核案例，依序展示初始需求與兩次修改，共三張預製 BPMN。

## 啟動

需 Node.js 20.19+。在專案根目錄執行：

```bash
npm --prefix frontend install
npm run dev
```

開啟終端顯示的本機網址。在同一目錄執行 `npm run build` 可建立正式版靜態檔案。

## 展示劇本

1. 閱讀 V1 Story，按 **Generate BPMN**。
2. 按 **套用第一次修改**，閱讀新增的 100,000 THB 財務複審規則，再按 Generate。
3. 按 **套用第二次修改**，閱讀 50,000 THB 門檻及 24 小時提醒，再按 Generate。
4. 左側可切換已生成的三張圖；**Reset Demo** 可重來。

User Story 可編輯，但 BPMN 固定讀取該階段的本機 XML。文字偏離預設案例時，畫面會提醒。此 Demo 沒有 AI 生成、Jira 連線、流程執行或正式語意驗證。
