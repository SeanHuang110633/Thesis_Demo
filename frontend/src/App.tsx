import { useState } from 'react';
import { ConfigProvider, message } from 'antd';
import BpmnViewer from './components/BpmnViewer';
import { scenario } from './services/mockService';
import { demoVersions, type Requirement } from './mock/requirements';
import type { Version } from './types/scenario';
import './styles.css';

const copy = (v: Version) => ({ ...scenario(v), acceptanceCriteria: [...scenario(v).acceptanceCriteria] });

export default function App() {
  const [stage, setStage] = useState<Version>(1);
  const [draft, setDraft] = useState(copy(1));
  const [generated, setGenerated] = useState<Version[]>([]);
  const [view, setView] = useState<Version>(1);
  const [tab, setTab] = useState<'flow' | 'story'>('story');
  const [selected, setSelected] = useState<string | null>(null);
  const [messageApi, holder] = message.useMessage();
  const current = scenario(stage), shown = scenario(view), data = demoVersions[view - 1];
  const historic = view !== stage;
  const changed = draft.title !== current.title || draft.description !== current.description ||
    draft.acceptanceCriteria.some((x, i) => x !== current.acceptanceCriteria[i]);
  const active = data.requirements.find(x => x.id === selected);
  const switchView = (v: Version) => { setView(v); setSelected(null); setTab('flow'); };
  const generate = () => {
    if (changed) { messageApi.warning('此 Demo 不會依編輯文字重新運算。請先還原案例。'); return; }
    setGenerated(previous => previous.includes(stage) ? previous : [...previous, stage]);
    setView(stage); setTab('flow'); setSelected(null);
  };
  const advance = () => {
    if (stage === 3 || !generated.includes(stage)) return;
    const next = (stage + 1) as Version;
    setStage(next); setDraft(copy(next)); setView(next); setTab('story'); setSelected(null);
  };
  const reset = () => {
    if (!window.confirm('重新開始展示？')) return;
    setStage(1); setDraft(copy(1)); setGenerated([]); setView(1); setTab('story'); setSelected(null);
  };
  return <ConfigProvider theme={{ token: { colorPrimary: '#4f46e5', borderRadius: 7 } }}>{holder}
    <div className="app-shell"><header className="topbar"><div className="wordmark"><span className="brand-symbol">◈</span> Flowline <span className="demo-badge">DEMO</span></div><div className="top-right"><span>TH-WMS</span><button className="quiet-button" onClick={reset}>重新開始</button></div></header>
      <div className="workspace"><aside className="rail">
        <div className="rail-section-label">WORKSPACE</div><div className="rail-project"><span className="project-icon">TH</span><span><strong>Thailand WMS</strong><small>TH-102 · 收料主管審核</small></span></div>
        <div className="rail-section-label rail-version-label">VERSIONS</div>
        {demoVersions.map(v => <button key={v.version} disabled={!generated.includes(v.version) && v.version !== stage} className={'rail-version '+(view === v.version ? 'active' : '')} onClick={() => switchView(v.version)}>
          <span className={'version-number '+(generated.includes(v.version) ? 'ready' : '')}>0{v.version}</span><span><strong>V{v.version} · {v.label}</strong><small>{generated.includes(v.version) ? '已載入' : v.version === stage ? '目前階段' : '尚未解鎖'}</small></span>
        </button>)}<div className="rail-footer">預製情境 · 本機展示</div></aside>
        <main className="main"><div className="page-heading"><div><div className="breadcrumbs">TH-WMS <span>/</span> TH-102</div><h1>收料主管審核</h1><p>{data.summary}</p></div>
          <div className="heading-actions"><span className="state-label">{historic ? '歷史版本' : '目前版本'} · V{view}</span>{generated.includes(stage) && stage < 3 && <button className="primary-button" onClick={advance}>套用下一次變更 →</button>}</div></div>
          <div className="main-tabs"><button className={tab === 'flow' ? 'active' : ''} onClick={() => setTab('flow')}>流程圖</button><button className={tab === 'story' ? 'active' : ''} onClick={() => setTab('story')}>需求內容</button></div>
          {tab === 'flow' ? <div className="flow-layout"><section className="canvas-panel"><div className="panel-header"><strong>BPMN · V{view}</strong><span>{generated.includes(view) ? '點選節點查看要求' : '等待載入'}</span></div>
            {generated.includes(view) ? <BpmnViewer file={shown.bpmnFile} highlightedIds={active?.elementIds ?? []} onSelectElement={id => {
              const match = data.requirements.find(x => x.elementIds.includes(id)); if (match) setSelected(match.id);
            }}/> : <div className="empty-canvas"><div className="empty-glyph">◇</div><strong>V{view} 流程圖</strong><p>載入預製案例，查看需求與流程的對應。</p><button className="primary-button" onClick={generate}>載入案例</button></div>}</section>
            <aside className="inspector"><div className="inspector-head"><strong>需求與限制 <span>{data.requirements.length}</span></strong><span className="inspector-version">V{view}</span></div>
              <div className="filter-label">本次變更</div>{data.requirements.filter(x => x.change !== '保留').map(x => <RequirementRow key={x.id} item={x} selected={selected === x.id} onClick={() => setSelected(selected === x.id ? null : x.id)}/>)}
              {data.requirements.some(x => x.change === '保留') && <><div className="filter-label retained-label">沿用要求</div>{data.requirements.filter(x => x.change === '保留').map(x => <RequirementRow key={x.id} item={x} selected={selected === x.id} onClick={() => setSelected(selected === x.id ? null : x.id)}/>)}</>}
              {active && <div className="requirement-detail"><div className="detail-top"><strong>{active.id} · {active.title}</strong><button onClick={() => setSelected(null)}>×</button></div><p>{active.detail}</p><div className="detail-label">來源文字</div><blockquote>{active.source}</blockquote><div className="detail-bottom">{active.coverage}{active.type ? ' · '+active.type : ''}<br/>圖上元素為預製對應，尚未自動驗證語意。</div></div>}</aside></div>
          : <div className="requirements-layout"><section className="story-panel"><div className="panel-header"><strong>User Story · V{view}</strong><span>{historic ? '歷史檢視' : '目前草稿'}</span></div><div className="story-body">
            <label>標題</label><input value={historic ? shown.title : draft.title} readOnly={historic} onChange={e => setDraft({...draft,title:e.target.value})}/>
            <label>描述</label><textarea rows={4} value={historic ? shown.description : draft.description} readOnly={historic} onChange={e => setDraft({...draft,description:e.target.value})}/>
            <label>驗收條件</label>{(historic ? shown.acceptanceCriteria : draft.acceptanceCriteria).map((ac,i) => <div className="ac-row" key={i}><span>{String(i+1).padStart(2,'0')}</span><textarea rows={2} value={ac} readOnly={historic} onChange={e => setDraft({...draft,acceptanceCriteria:draft.acceptanceCriteria.map((x,n) => n===i?e.target.value:x)})}/></div>)}
            {!historic && changed && <div className="edit-alert">已編輯的文字不會重新生成圖。<button onClick={() => setDraft(copy(stage))}>還原案例</button></div>}
            {!historic && !generated.includes(stage) && <button className="primary-button generate-button" onClick={generate}>載入預製 BPMN</button>}
          </div></section><section className="trace-panel"><div className="panel-header"><strong>需求追溯</strong><span>{data.requirements.length} 項</span></div><div className="trace-body">{data.requirements.map(x => <button className="trace-row" key={x.id} onClick={() => { setSelected(x.id); setTab('flow'); }}>
            <span className="trace-id">{x.id}</span><span className="trace-main"><strong>{x.title}</strong><small>{x.source}</small></span><span className={'change-pill '+x.change}>{x.change}</span>
          </button>)}</div></section></div>}
        </main></div></div>
  </ConfigProvider>;
}
function RequirementRow({item,selected,onClick}: {item:Requirement,selected:boolean,onClick:()=>void}) {
  return <button className={'requirement-row '+(selected?'selected':'')} onClick={onClick}><span className={'change-dot '+item.change}/><span className="requirement-row-text"><strong>{item.title}</strong><small>{item.id} · {item.coverage}</small></span><span className="row-chevron">›</span></button>;
}
