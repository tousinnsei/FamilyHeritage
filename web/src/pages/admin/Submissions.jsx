import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';

const TYPE_LABEL = { persons: '人物', stories: '故事', photos: '照片', memorial_messages: '留言', events: '事件', documents: '文献', oral_histories: '口述历史', objects: '物品', other: '其他' };

export default function AdminSubmissions() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);

  const load = () => api.get('/api/admin/submissions?status=pending').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const review = async (id, decision) => {
    try {
      await api.put(`/api/admin/submissions/${id}/review`, { status: decision === 'approve' ? 'approved' : 'rejected' });
      toast.ok(decision === 'approve' ? '已通过' : '已驳回');
      setSel(null); load();
    } catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 投稿管理</div>
      <h1 style={{ marginTop: 0 }}>内容审核</h1>
      <p className="text-muted">家族成员提交的内容，需经审核后发布</p>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="📮" text="暂无待审核内容" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>类型</th><th>操作</th><th>投稿人</th><th>状态</th><th>时间</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td><span className="badge brown">{TYPE_LABEL[s.entity_type] || s.entity_type || '—'}</span></td>
                  <td>{s.action === 'create' ? '新增' : s.action === 'update' ? '修改' : s.action === 'delete' ? '删除' : s.action || '—'}</td>
                  <td>{s.submitted_by_name || '—'}</td>
                  <td>
                    {s.status === 'pending' ? <span className="badge gold">待审核</span>
                      : s.status === 'approved' ? <span className="badge green">已通过</span>
                      : <span className="badge red">已驳回</span>}
                  </td>
                  <td className="text-muted">{s.created_at ? s.created_at.slice(0, 10) : ''}</td>
                  <td>
                    {s.status === 'pending' && <button className="btn sm primary" onClick={() => setSel(s)}>审核</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title="内容审核" wide>
        {sel && (
          <div>
            <div className="flex flex-wrap mb-8">
              <span className="badge brown">{TYPE_LABEL[sel.entity_type] || sel.entity_type || '—'}</span>
              <span className="badge gray">{sel.submitted_by_name || '—'}</span>
            </div>
            <pre style={{ fontFamily: 'var(--serif)', lineHeight: 1.9, whiteSpace: 'pre-wrap', background: '#fbf7ec', padding: 14, borderRadius: 8, maxHeight: 380, overflow: 'auto' }}>{sel.data || '（无数据内容）'}</pre>
            <div className="flex" style={{ justifyContent: 'flex-end' }}>
              <button className="btn danger" onClick={() => review(sel.id, 'reject')}>驳回</button>
              <button className="btn primary" onClick={() => review(sel.id, 'approve')}>通过并发布</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
