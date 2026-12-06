import { useEffect, useRef, useState } from 'react';
import NavigatedViewer from 'bpmn-js/lib/NavigatedViewer';

type Canvas = { zoom: (value: string) => void; addMarker: (id: string, marker: string) => void; removeMarker: (id: string, marker: string) => void; scrollToElement: (id: string) => void };
type EventBus = { on: (event: string, callback: (event: { element: { id: string } }) => void) => void };

export default function BpmnViewer({ file, highlightedIds, onSelectElement }: { file: string; highlightedIds: string[]; onSelectElement?: (id: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<NavigatedViewer | null>(null);
  const callback = useRef(onSelectElement);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { callback.current = onSelectElement; }, [onSelectElement]);
  useEffect(() => {
    if (!host.current) return;
    const current = new NavigatedViewer({ container: host.current });
    viewer.current = current;
    let active = true;
    setError('');
    setLoaded(false);
    (current.get('eventBus') as EventBus).on('element.click', event => callback.current?.(event.element.id));
    fetch(file).then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.text(); })
      .then(xml => current.importXML(xml))
      .then(() => { if (active) { (current.get('canvas') as Canvas).zoom('fit-viewport'); setLoaded(true); } })
      .catch(error => { if (active) setError(`BPMN 載入失敗：${String(error)}`); });
    return () => { active = false; current.destroy(); viewer.current = null; };
  }, [file]);
  useEffect(() => {
    const current = viewer.current;
    if (!current || !loaded) return;
    const canvas = current.get('canvas') as Canvas;
    for (const id of highlightedIds) {
      try { canvas.addMarker(id, 'requirement-highlight'); } catch { /* selected item is not in this diagram */ }
    }
    if (highlightedIds.length) {
      try { canvas.scrollToElement(highlightedIds[0]); } catch { /* diagram may still be importing */ }
    }
    return () => { for (const id of highlightedIds) { try { canvas.removeMarker(id, 'requirement-highlight'); } catch { /* viewer disposed */ } } };
  }, [file, highlightedIds, loaded]);
  return <div className="viewer-wrap"><div className="viewer-toolbar"><span>拖曳平移 · 滾輪縮放</span><button onClick={() => (viewer.current?.get('canvas') as Canvas | undefined)?.zoom('fit-viewport')}>適合畫面</button></div><div ref={host} className="bpmn-canvas"/>{error && <div className="viewer-error">{error}</div>}</div>;
}
