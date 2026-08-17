import { useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';

const TYPE_META = {
  persons: { label: '人物', fileHint: '表头：姓名/性别/出生日期/世代/房支/父亲/母亲/配偶…' },
  relationships: { label: '关系', fileHint: '表头：人物A/人物B/关系/备注' },
  events: { label: '事件', fileHint: '表头：标题/日期/年份/地点/类型/描述' }
};

export default function AdminImport() {
  const toast = useToast();
  const [mode, setMode] = useState('persons');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);

  const pickFile = (e) => {
    setFile(e.target.files?.[0] || null);
    setPreview(null);
    setResult(null);
  };

  const doPreview = async () => {
    if (!file) { toast.err('请选择 Excel 文件'); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', mode);
      const r = await api.upload('/api/import/preview', fd);
      setPreview(r);
      setResult(null);
    } catch (err) { toast.err(err.message); }
    finally { setBusy(false); }
  };

  const doConfirm = async () => {
    if (!preview || !preview.rows || !preview.rows.length) { toast.err('没有可导入的数据'); return; }
    setConfirming(true);
    try {
      const r = await api.post('/api/import/confirm', { type: preview.type, rows: preview.rows });
      setResult(r);
      setPreview(null);
      toast.ok(`导入完成，成功 ${r.inserted} 条`);
    } catch (err) { toast.err(err.message); }
    finally { setConfirming(false); }
  };

  const meta = TYPE_META[mode];

  return (
    <div>
      <div className="crumbs">后台 / 导入导出</div>
      <h1 style={{ marginTop: 0 }}>批量导入数据</h1>

      <div className="card mb-16">
        <div className="flex flex-wrap mb-8">
          <select value={mode} onChange={(e) => { setMode(e.target.value); setPreview(null); setResult(null); }} style={{ minWidth: 160 }}>
            {Object.entries(TYPE_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <input type="file" accept=".xlsx,.xls" onChange={pickFile} />
        </div>
        <p className="text-muted" style={{ fontSize: '0.85rem', margin: '0 0 12px' }}>{meta.fileHint}</p>
        <div className="flex">
          <button className="btn primary" onClick={doPreview} disabled={busy || !file}>{busy ? '解析中…' : '解析并预览'}</button>
          {preview && (
            <button className="btn" onClick={doConfirm} disabled={confirming}>{confirming ? '导入中…' : `确认导入 ${preview.total} 条`}</button>
          )}
        </div>

        {result && (
          <div className="mt-16">
            <span className="badge green">成功 {result.inserted} 条</span>
            <span className="badge red">失败 {result.failed} 条</span>
            {Array.isArray(result.fails) && result.fails.length > 0 && (
              <div className="mt-8 text-muted" style={{ fontSize: '0.85rem' }}>
                {result.fails.slice(0, 10).map((f, i) => <div key={i}>- {f.name || f.line || ''}: {f.error}</div>)}
              </div>
            )}
          </div>
        )}
      </div>

      {preview && (
        <div className="card mb-16">
          <h3 style={{ marginTop: 0 }}>解析预览 <span className="text-muted" style={{ fontSize: '0.85rem', fontWeight: 400 }}>（文件：{preview.source_file}，共 {preview.total} 行，仅显示前 200 行）</span></h3>

          {preview.errors && preview.errors.length > 0 && (
            <div className="mt-8 text-muted" style={{ fontSize: '0.85rem', color: 'var(--danger)' }}>
              {preview.errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}

          {preview.duplicates && preview.duplicates.length > 0 && (
            <div className="mt-8">
              <span className="badge gold">检测到 {preview.duplicates.length} 个重复（已存在同名人物）</span>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>{preview.duplicates.map((d) => d.name).join('、')}</div>
            </div>
          )}

          {preview.rows && preview.rows.length > 0 && (
            <div className="tbl-wrap mt-16" style={{ maxHeight: 420, overflow: 'auto' }}>
              <table className="tbl">
                <thead>
                  <tr>{Object.keys(preview.rows[0]).filter((k) => k !== '_line').map((k) => <th key={k}>{k}</th>)}</tr>
                </thead>
                <tbody>
                  {preview.rows.map((r, i) => (
                    <tr key={i}>{Object.keys(r).filter((k) => k !== '_line').map((k) => <td key={k}>{r[k] == null ? '' : String(r[k])}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>导出数据</h3>
        <div className="flex flex-wrap">
          <button className="btn sm" onClick={() => window.open('/api/export/persons', '_blank')}>导出人物数据</button>
          <button className="btn sm" onClick={() => window.open('/api/export/relationships', '_blank')}>导出关系数据</button>
          <button className="btn sm" onClick={() => window.open('/api/export/events', '_blank')}>导出事件数据</button>
        </div>
      </div>
    </div>
  );
}
