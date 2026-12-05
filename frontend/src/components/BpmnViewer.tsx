import { useEffect, useRef, useState } from 'react';
import NavigatedViewer from 'bpmn-js/lib/NavigatedViewer';
type Canvas = { zoom: (value: string) => void };

export default function BpmnViewer({ file }: { file: string }) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<NavigatedViewer | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!host.current) return;
    const current = new NavigatedViewer({ container: host.current });
    viewer.current = current;
    let active = true;
    setError('');
    fetch(file).then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.text(); })
      .then(xml => current.importXML(xml))
      .then(() => { if (active) (current.get('canvas') as Canvas).zoom('fit-viewport'); })
      .catch(e => { if (active) setError(`BPMN 載入失敗：${String(e)}`); });
    return () => { active = false; current.destroy(); viewer.current = null; };
  }, [file]);
  return <div className="viewer-wrap"><div className="viewer-toolbar"><span>拖曳平移 · 滾輪縮放</span><button onClick={() => (viewer.current?.get('canvas') as Canvas | undefined)?.zoom('fit-viewport')}>適合畫面</button></div><div ref={host} className="bpmn-canvas"/>{error && <div className="viewer-error">{error}</div>}</div>;
}
