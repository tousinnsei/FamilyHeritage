import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Loading, Empty } from '../../components/Basic';

export default function AdminRevisions() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/api/admin/revisions').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  return (
    <div>
      <div className="crumbs">后台 / 修订记录</div>
      <h1 style={{ marginTop: 0 }}>数据修订记录</h1>
      <p className="text-muted">记录每一次数据新增与修改，确保档案可追溯</p>

      {items.length === 0 ? <Empty icon="🕘" text="暂无修订记录" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>时间</th><th>操作人</th><th>数据表</th><th>记录ID</th><th>字段</th><th>变更</th></tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td className="text-muted">{r.created_at ? r.created_at.slice(0, 16) : ''}</td>
                  <td>{r.user_name || '系统'}</td>
                  <td>{r.entity_type}</td>
                  <td>{r.entity_id}</td>
                  <td>{r.field_name || '—'}</td>
                  <td className="text-muted" style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.old_value == null ? '∅' : String(r.old_value)} → {r.new_value == null ? '∅' : String(r.new_value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
