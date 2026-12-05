export type Version = 1 | 2 | 3;
export interface Scenario { version: Version; label: string; title: string; description: string; acceptanceCriteria: string[]; change: string; bpmnFile: string }
