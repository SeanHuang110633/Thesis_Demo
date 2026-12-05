import { useState } from 'react';
import { Button, Card, ConfigProvider, Modal, Tag, Typography, message } from 'antd';
import BpmnViewer from './components/BpmnViewer';
import { scenario, scenarios } from './services/mockService';
import type { Version } from './types/scenario';
const { Title, Text, Paragraph } = Typography;

export default function App() {
  const [stage, setStage] = useState<Version>(1);
  const [draft, setDraft] = useState(scenario(1));
  const [view, setView] = useState<Version | null>(null);
  const [generated, setGenerated] = useState<Version[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, contextHolder] = message.useMessage();
  const current = scenario(stage);
  const changed = draft.title !== current.title || draft.description !== current.description || draft.acceptanceCriteria.some((value, index) => value !== current.acceptanceCriteria[index]);
  const apply = (version: Version) => {
    setStage(version); setDraft({ ...scenario(version), acceptanceCriteria: [...scenario(version).acceptanceCriteria] }); setView(null);
  };
  const generate = () => {
    if (changed) { notice.warning('目前文字已偏離預設劇本；將顯示本階段預製的 BPMN，並非依編輯內容產生。'); }
    setBusy(true);
    window.setTimeout(() => {
      setGenerated(prev => prev.includes(stage) ? prev : [...prev, stage]);
      setView(stage); setBusy(false);
    }, 450);
  };
  const reset = () => Modal.confirm({ title: '重新開始 Demo？', content: '目前的編輯與已生成版本會清除。', okText: '重新開始', cancelText: '取消', onOk: () => { setStage(1); setDraft({ ...scenario(1), acceptanceCriteria: [...scenario(1).acceptanceCriteria] }); setView(null); setGenerated([]); } });
  return <ConfigProvider theme={{ token: { colorPrimary: '#2457a7', borderRadius: 8 } }}><div className="app">{contextHolder}
    <header className="topbar"><div className="brand">BPMN <span>Requirements Assistant</span></div><Tag color="gold">DEMO MODE</Tag><Button onClick={reset}>Reset Demo</Button></header>
    <div className="shell"><aside className="sidebar"><div className="side-label">PROJECT</div><div className="project">TH-WMS<span>Thailand Warehouse Management</span></div><div className="side-label versions-label">VERSIONS</div>{scenarios.map(s => <button key={s.version} disabled={!generated.includes(s.version)} className={'version-item '+(view === s.version ? 'selected' : '')} onClick={() => setView(s.version)}><span className="version-dot"/>{s.label}</button>)}<div className="side-hint">版本在 Generate 後出現。選取歷史圖不會改動目前草稿。</div></aside>
    <main className="main"><div className="heading"><div><Text className="eyebrow">TH-WMS / TH-102</Text><Title level={2}>收料主管審核功能</Title><Paragraph className="subtitle">依序套用兩次需求變更，查看三版預製 BPMN。</Paragraph></div><Tag color="blue">目前劇本 V{stage}</Tag></div>
    <div className="steps"><span className={stage===1?'active':''}>01 初始需求</span><span className={stage===2?'active':''}>02 財務複審</span><span className={stage===3?'active':''}>03 逾時提醒</span></div>
    <div className="content"><Card className="story-card" title="User Story" extra={<Tag>{current.label}</Tag>}><label>標題</label><input value={draft.title} onChange={e => setDraft({ ...draft, title:e.target.value })}/><label>描述</label><textarea rows={5} value={draft.description} onChange={e => setDraft({ ...draft, description:e.target.value })}/><label>驗收條件</label>{draft.acceptanceCriteria.map((ac,i) => <div className="ac-row" key={i}><span>{String(i+1).padStart(2,'0')}</span><textarea rows={2} value={ac} onChange={e => setDraft({ ...draft, acceptanceCriteria:draft.acceptanceCriteria.map((x,n) => n===i?e.target.value:x) })}/></div>)}{changed && <div className="caution">文字與預設劇本不同；Generate 仍會載入 V{stage} 的預製圖。</div>}<div className="actions"><Button type="primary" loading={busy} onClick={generate}>Generate BPMN</Button>{stage<3 && generated.includes(stage) && <Button onClick={() => apply((stage+1) as Version)}>套用第{stage===1?'一次':'二次'}修改 →</Button>}{changed && <Button onClick={() => apply(stage)}>還原範例文字</Button>}</div></Card>
    <Card className="diagram-card" title={view ? `BPMN · V${view}` : 'BPMN Preview'} extra={view && <Tag color="green">預製案例</Tag>}>{view ? <><div className="diagram-note">{scenario(view).change}</div><BpmnViewer file={scenario(view).bpmnFile}/></> : <div className="empty"><div className="empty-icon">◇</div><strong>等待生成流程圖</strong><span>確認左側 User Story 後，按 Generate BPMN。</span></div>}</Card></div>
    <footer>此頁為虛構展示案例。Generate 載入預製 BPMN，無 AI 運算或 Jira 連線。</footer></main></div></div></ConfigProvider>;
}
