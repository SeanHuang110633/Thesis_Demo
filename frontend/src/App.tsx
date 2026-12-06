import { useEffect, useRef, useState } from 'react';
import { ConfigProvider, message } from 'antd';
import BpmnViewer from './components/BpmnViewer';
import { scenario } from './services/mockService';
import { demoVersions, type Requirement } from './mock/requirements';
import type { Version } from './types/scenario';
import './styles.css';
import './workflow.css';

type Screen = 'connect' | 'stories' | 'workspace';
type Tab = 'story' | 'flow';
type Draft = { title: string; description: string; acceptanceCriteria: string[] };
const copyStory = (version: Version): Draft => {
  const data = scenario(version);
  return { title: data.title, description: data.description, acceptanceCriteria: [...data.acceptanceCriteria] };
};
const normalize = (value: string) => value.toLowerCase().replace(/[\s，,。；;：:！!？?、（）()]/g, '');
const matches = (draft: Draft, version: Version) => {
  const expected = copyStory(version);
  return normalize(draft.title) === normalize(expected.title) &&
    normalize(draft.description) === normalize(expected.description) &&
    draft.acceptanceCriteria.length === expected.acceptanceCriteria.length &&
    draft.acceptanceCriteria.every((item, index) => normalize(item) === normalize(expected.acceptanceCriteria[index]));
};
const mockStories = [
  { key: 'TH-102', title: '收料主管審核功能', subtitle: '收料申請、主管審核與例外處理' },
  { key: 'TH-104', title: '採購單審核流程', subtitle: '採購申請與多層簽核' },
  { key: 'TH-108', title: '出庫異常處理', subtitle: '出庫核對與異常通報' }
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('connect');
  const [connecting, setConnecting] = useState(false);
  const [storyKey, setStoryKey] = useState('TH-102');
  const [generated, setGenerated] = useState<Version[]>([]);
  const [view, setView] = useState<Version>(1);
  const [draft, setDraft] = useState<Draft>(() => copyStory(1));
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>('story');
  const [selected, setSelected] = useState<string | null>(null);
  const [processingStep, setProcessingStep] = useState<number | null>(null);
  const [messageApi, holder] = message.useMessage();
  const timers = useRef<number[]>([]);
  const latest = generated.length as Version | 0;
  const hasResult = generated.includes(view);
  const historic = hasResult && view !== latest;
  const displayStory = historic ? copyStory(view) : draft;
  const data = demoVersions[view - 1];
  const active = data.requirements.find(item => item.id === selected);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const connect = () => {
    setConnecting(true);
    timers.current.push(window.setTimeout(() => { setConnecting(false); setScreen('stories'); }, 650));
  };
  const openStory = (key: string) => {
    setStoryKey(key); setScreen('workspace'); setTab('story'); setSelected(null);
  };
  const startUpdate = () => {
    if (!latest || latest === 3) return;
    setDraft(copyStory(latest)); setEditing(true); setTab('story'); setView(latest); setSelected(null);
  };
  const generate = () => {
    const next = (generated.length + 1) as Version;
    if (next > 3) return;
    if (!matches(draft, next)) {
      messageApi.warning('目前展示情境尚無與這段文字對應的流程結果，請依本次展示的需求內容輸入。');
      return;
    }
    setProcessingStep(0);
    timers.current.push(window.setTimeout(() => setProcessingStep(1), 650));
    timers.current.push(window.setTimeout(() => setProcessingStep(2), 1300));
    timers.current.push(window.setTimeout(() => {
      setGenerated(previous => [...previous, next]);
      setView(next); setEditing(false); setTab('flow'); setSelected(null); setProcessingStep(null);
    }, 1950));
  };
  const reset = () => {
    if (!window.confirm('重新開始展示？')) return;
    timers.current.forEach(window.clearTimeout); timers.current = [];
    setScreen('connect'); setConnecting(false); setStoryKey('TH-102');
    setGenerated([]); setView(1); setDraft(copyStory(1)); setEditing(false);
    setTab('story'); setSelected(null); setProcessingStep(null);
  };
  const selectVersion = (version: Version) => { setView(version); setSelected(null); setTab('flow'); };
  const showRequirement = (id: string) => { setSelected(id); setTab('flow'); };

  return <ConfigProvider theme={{ token: { colorPrimary: '#4f46e5', borderRadius: 7 } }}>{holder}
    <div className="app-shell">
      <header className="topbar">
        <div className="wordmark"><span className="brand-symbol">◈</span> Flowline</div>
        <div className="top-right"><span className="environment-label" title="Jira、限制抽取與 BPMN 生成目前由預製資料模擬">展示環境</span>
          {screen === 'workspace' && <button className="quiet-button" onClick={() => setScreen('stories')}>Stories</button>}
          {screen !== 'connect' && <button className="quiet-button" onClick={reset}>重新開始</button>}
        </div>
      </header>
      {screen === 'connect' && <main className="entry-page">
        <div className="entry-eyebrow">REQUIREMENTS WORKSPACE</div>
        <h1>從需求到流程，保持每次變更清楚可追溯。</h1>
        <p>連結專案中的 User Story，整理需求並建立 BPMN 流程。</p>
        <button className="primary-button connect-button" disabled={connecting} onClick={connect}>{connecting ? <><span className="loading-spinner"/>連結中</> : <>連結 Jira <span>↗</span></>}</button>
        <div className="entry-footnote">此展示環境使用預製的 Jira 資料與生成結果。</div>
      </main>}
      {screen === 'stories' && <main className="stories-page">
        <div className="page-heading"><div><div className="breadcrumbs">JIRA <span>/</span> TH-WMS</div><h1>User Stories</h1><p>Thailand Warehouse Management</p></div><span className="connected-status"><span/>已連結</span></div>
        <div className="story-list">
          <div className="story-list-header"><strong>專案需求</strong><span>{mockStories.length} items</span></div>
          {mockStories.map(story => <button className="story-list-item" key={story.key} onClick={() => openStory(story.key)}>
            <span className="story-key">{story.key}</span><span className="story-list-text"><strong>{story.title}</strong><small>{story.subtitle}</small></span><span className="story-list-arrow">↗</span>
          </button>)}
        </div>
      </main>}
      {screen === 'workspace' && <main className="workspace-main">
        {storyKey !== 'TH-102' ? <div className="unsupported-story"><div className="breadcrumbs">TH-WMS <span>/</span> {storyKey}</div><h1>{mockStories.find(item => item.key === storyKey)?.title}</h1><p>這張 Story 尚未建立流程。請返回需求清單選擇要處理的 Story。</p><button className="secondary-button" onClick={() => setScreen('stories')}>返回 User Stories</button></div> :
        <>
          <div className="page-heading"><div><div className="breadcrumbs">TH-WMS <span>/</span> TH-102</div><h1>收料主管審核</h1><p>{editing ? '需求更新草稿' : hasResult ? data.summary : '檢視需求並建立第一版流程'}</p></div>
            <div className="heading-actions">
              {generated.length > 0 && <select className="version-select" value={view} disabled={editing || processingStep !== null} onChange={event => selectVersion(Number(event.target.value) as Version)} aria-label="選擇流程版本">
                {generated.map(version => <option key={version} value={version}>V{version} · {demoVersions[version - 1].label}</option>)}
              </select>}
              {latest > 0 && latest < 3 && !editing && !historic && <button className="primary-button" onClick={startUpdate}>更新需求</button>}
            </div>
          </div>
          <div className="main-tabs"><button className={tab === 'story' ? 'active' : ''} onClick={() => setTab('story')}>需求內容</button><button className={tab === 'flow' ? 'active' : ''} onClick={() => setTab('flow')}>流程圖</button></div>
          {tab === 'story' ? <div className="requirements-layout">
            <section className="story-panel"><div className="panel-header"><strong>User Story</strong><span>{historic ? '歷史內容' : editing ? '編輯中' : hasResult ? '已生成' : '待生成'}</span></div>
              <div className="story-body">
                <label htmlFor="story-title">標題</label><input id="story-title" value={displayStory.title} readOnly={!editing && latest > 0 || historic} onChange={event => setDraft({...draft, title:event.target.value})}/>
                <label htmlFor="story-description">描述</label><textarea id="story-description" rows={5} value={displayStory.description} readOnly={!editing && latest > 0 || historic} onChange={event => setDraft({...draft, description:event.target.value})}/>
                <div className="field-heading"><label>驗收條件</label>{editing && <button className="link-button" onClick={() => setDraft({...draft, acceptanceCriteria:[...draft.acceptanceCriteria, '']})}>＋ 新增條件</button>}</div>
                {displayStory.acceptanceCriteria.map((ac,index) => <div className="ac-row" key={index}><span>{String(index+1).padStart(2,'0')}</span><textarea rows={2} value={ac} readOnly={!editing && latest > 0 || historic} aria-label={`驗收條件 ${index+1}`}
                  onChange={event => setDraft({...draft, acceptanceCriteria:draft.acceptanceCriteria.map((item,i) => i === index ? event.target.value : item)})}/>
                  {editing && <button className="remove-ac" title="刪除條件" onClick={() => setDraft({...draft, acceptanceCriteria:draft.acceptanceCriteria.filter((_,i) => i !== index)})}>×</button>}
                </div>)}
                {(!hasResult || editing) && !historic && <div className="story-actions">
                  <button className="primary-button" disabled={processingStep !== null} onClick={generate}>生成 BPMN</button>
                  {editing && <button className="secondary-button" onClick={() => {setDraft(copyStory(latest as Version)); setEditing(false);}}>取消</button>}
                </div>}
              </div>
            </section>
            <section className="trace-panel"><div className="panel-header"><strong>{editing ? '上一版要求' : '需求追溯'}</strong><span>{hasResult ? data.requirements.length+' 項' : ''}</span></div>
              {hasResult ? <div className="trace-body">{data.requirements.map(item => <button className="trace-row" key={item.id} onClick={() => showRequirement(item.id)}>
                <span className="trace-id">{item.id}</span><span className="trace-main"><strong>{item.title}</strong><small>{item.source}</small></span><span className={'change-pill '+item.change}>{item.change}</span>
              </button>)}</div> : <div className="empty-trace">生成 BPMN 後，這裡會顯示需求與流程的對應。</div>}
            </section>
          </div> : <div className="flow-layout"><section className="canvas-panel"><div className="panel-header"><strong>BPMN {hasResult ? '· V'+view : ''}</strong><span>{hasResult ? '點選節點查看相關要求' : ''}</span></div>
            {hasResult ? <BpmnViewer file={scenario(view).bpmnFile} highlightedIds={active?.elementIds ?? []} onSelectElement={id => {
              const match = data.requirements.find(item => item.elementIds.includes(id)); if (match) setSelected(match.id);
            }}/> : <div className="empty-canvas"><div className="empty-glyph">◇</div><strong>尚未建立流程</strong><button className="secondary-button" onClick={() => setTab('story')}>檢視需求</button></div>}
          </section><aside className="inspector"><div className="inspector-head"><strong>需求與限制 <span>{hasResult ? data.requirements.length : ''}</span></strong>{hasResult && <span className="inspector-version">V{view}</span>}</div>
            {hasResult ? <><div className="filter-label">本次變更</div>{data.requirements.filter(item => item.change !== '保留').map(item => <RequirementRow key={item.id} item={item} selected={selected === item.id} onClick={() => setSelected(selected === item.id ? null : item.id)}/>)}
              {data.requirements.some(item => item.change === '保留') && <><div className="filter-label retained-label">沿用要求</div>{data.requirements.filter(item => item.change === '保留').map(item => <RequirementRow key={item.id} item={item} selected={selected === item.id} onClick={() => setSelected(selected === item.id ? null : item.id)}/>)}</>}
              {active && <div className="requirement-detail"><div className="detail-top"><strong>{active.id} · {active.title}</strong><button onClick={() => setSelected(null)} aria-label="關閉詳情">×</button></div><p>{active.detail}</p><div className="detail-label">來源文字</div><blockquote>{active.source}</blockquote><div className="detail-bottom">{active.coverage}{active.type ? ' · '+active.type : ''}</div></div>}
            </> : <div className="empty-trace">完成生成後顯示要求。</div>}
          </aside></div>}
        </>}
      </main>}
      {processingStep !== null && <div className="processing-backdrop" role="status" aria-live="polite"><div className="processing-card"><span className="loading-spinner large"/><strong>{['整理需求內容','建立限制清單','生成 BPMN 流程'][processingStep]}</strong><div className="processing-progress"><span style={{width: ((processingStep+1)/3*100)+'%'}}/></div><small>正在處理 TH-102</small></div></div>}
    </div>
  </ConfigProvider>;
}
function RequirementRow({item,selected,onClick}: {item:Requirement,selected:boolean,onClick:()=>void}) {
  return <button className={'requirement-row '+(selected?'selected':'')} onClick={onClick}><span className={'change-dot '+item.change}/><span className="requirement-row-text"><strong>{item.title}</strong><small>{item.id} · {item.coverage}</small></span><span className="row-chevron">›</span></button>;
}
