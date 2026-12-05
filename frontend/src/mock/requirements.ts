export type Version = 1 | 2 | 3;
export type Change = '保留' | '新增' | '修改';
export type Coverage = '研究 IR 可表示' | '展示需求';
export interface Requirement {
  id: string;
  title: string;
  detail: string;
  change: Change;
  coverage: Coverage;
  source: string;
  type?: string;
  elementIds: string[];
}
export interface DemoVersion {
  version: Version;
  label: string;
  summary: string;
  requirements: Requirement[];
}

const r = (id: string, title: string, detail: string, change: Change, coverage: Coverage, source: string, elementIds: string[], type?: string): Requirement =>
  ({ id, title, detail, change, coverage, source, elementIds, type });

export const demoVersions: DemoVersion[] = [
  {
    version: 1, label: '初始需求', summary: '建立倉庫主管審核與退回重提流程',
    requirements: [
      r('R01', '提交後通知主管', '提交收料申請後，系統通知倉庫主管。', '新增', '研究 IR 可表示', '倉庫人員可提交收料申請，系統通知倉庫主管。', ['Task_Submit', 'Task_NotifyWarehouse'], 'Response'),
      r('R02', '核准後才能入庫', '完成入庫之前，須取得倉庫主管核准。', '新增', '研究 IR 可表示', '倉庫主管可核准或退回；核准後系統完成入庫。', ['Task_WarehouseReview', 'Gateway_Warehouse', 'Task_Stock'], 'Precedence'),
      r('R03', '退回後修改重提', '退回後通知申請人修改，可重新提交。', '新增', '展示需求', '退回後系統通知申請人修改，申請人可重新提交。', ['Task_NotifyApplicant', 'Task_Revise', 'Task_Submit'])
    ]
  },
  {
    version: 2, label: '財務複審', summary: '新增 100,000 THB 門檻與財務核准路徑',
    requirements: [
      r('R01', '提交後通知主管', '提交收料申請後，系統通知倉庫主管。', '保留', '研究 IR 可表示', '倉庫人員可提交收料申請，系統通知倉庫主管。', ['Task_Submit', 'Task_NotifyWarehouse'], 'Response'),
      r('R02', '核准後才能入庫', '完成入庫之前，須取得倉庫主管核准。', '保留', '研究 IR 可表示', '倉庫主管核准後，金額未超過 100,000 THB 可完成入庫。', ['Task_WarehouseReview', 'Gateway_Warehouse', 'Task_Stock'], 'Precedence'),
      r('R03', '退回後修改重提', '倉庫或財務退回後，通知申請人修改並重新提交。', '修改', '展示需求', '金額超過 100,000 THB 時，系統通知財務主管審核；財務主管核准後完成入庫，退回則通知申請人修改並重新提交。', ['Gateway_Finance', 'Task_NotifyApplicant', 'Task_Revise', 'Task_Submit']),
      r('R04', '超額須財務核准', '超過 100,000 THB，須取得財務主管核准才能入庫。', '新增', '展示需求', '金額超過 100,000 THB 時，系統通知財務主管審核；財務主管核准後完成入庫，退回則通知申請人修改並重新提交。', ['Gateway_Amount', 'Task_NotifyFinance', 'Task_FinanceReview', 'Gateway_Finance', 'Task_Stock'])
    ]
  },
  {
    version: 3, label: '逾時提醒', summary: '門檻改為 50,000 THB，增加 24 小時提醒',
    requirements: [
      r('R01', '提交後通知主管', '提交收料申請後，系統通知倉庫主管。', '保留', '研究 IR 可表示', '倉庫人員可提交收料申請，系統通知倉庫主管。', ['Task_Submit', 'Task_NotifyWarehouse'], 'Response'),
      r('R02', '核准後才能入庫', '完成入庫之前，須取得倉庫主管核准。', '保留', '研究 IR 可表示', '倉庫主管核准後，金額未超過 50,000 THB 可完成入庫。', ['Task_WarehouseReview', 'Gateway_Warehouse', 'Task_Stock'], 'Precedence'),
      r('R03', '退回後修改重提', '倉庫或財務退回後，通知申請人修改並重新提交。', '保留', '展示需求', '金額超過 50,000 THB 時，系統通知財務主管審核；財務主管核准後完成入庫，退回則通知申請人修改並重新提交。', ['Gateway_Finance', 'Task_NotifyApplicant', 'Task_Revise', 'Task_Submit']),
      r('R04', '超額須財務核准', '超過 50,000 THB，須取得財務主管核准才能入庫。', '修改', '展示需求', '金額超過 50,000 THB 時，系統通知財務主管審核；財務主管核准後完成入庫，退回則通知申請人修改並重新提交。', ['Gateway_Amount', 'Task_NotifyFinance', 'Task_FinanceReview', 'Gateway_Finance', 'Task_Stock']),
      r('R05', '24 小時後提醒一次', '財務主管未在 24 小時內完成審核時，發送一次提醒。', '新增', '展示需求', '財務主管收到通知後 24 小時仍未完成審核，系統發送一次提醒；提醒不會中斷審核，也不得自動核准或入庫。', ['Task_FinanceReview', 'Timer_Finance24h', 'Task_Remind']),
      r('R06', '逾時不得自動核准', '提醒不會中斷審核，也不得自動核准或入庫。', '新增', '展示需求', '財務主管收到通知後 24 小時仍未完成審核，系統發送一次提醒；提醒不會中斷審核，也不得自動核准或入庫。', ['Task_FinanceReview', 'Timer_Finance24h', 'Task_Remind', 'End_Reminder'])
    ]
  }
];
