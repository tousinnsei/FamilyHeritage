import { useEffect, useState } from 'react';
import { api } from '../../api';
import { useApp } from '../../store';
import { useToast } from '../../components/Toast';
import { Loading, Empty } from '../../components/Basic';
import Modal from '../../components/Modal';

const ROLE_ORDER = { guest: 0, family_member: 1, editor: 2, family_admin: 3, super_admin: 4 };
const ROLE_LABEL = { guest: '游客', family_member: '家族成员', editor: '编辑', family_admin: '家族管理员', super_admin: '超级管理员' };

export default function AdminUsers() {
  const { user: me } = useApp();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [sel, setSel] = useState(null);
  const [role, setRole] = useState('');

  const load = () => api.get('/api/admin/users').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const updateRole = async () => {
    if (!sel) return;
    try {
      await api.put(`/api/admin/users/${sel.id}`, { role_code: role });
      toast.ok(`已将 ${sel.username} 的角色更新为 ${ROLE_LABEL[role] || role}`);
      setSel(null); load();
    } catch (err) { toast.err(err.message); }
  };

  const toggleActive = async (u) => {
    try {
      const next = u.status === 'active' ? 'inactive' : 'active';
      await api.put(`/api/admin/users/${u.id}`, { status: next });
      toast.ok(u.status === 'active' ? '已停用该用户' : '已启用该用户');
      load();
    } catch (err) { toast.err(err.message); }
  };

  return (
    <div>
      <div className="crumbs">后台 / 用户管理</div>
      <h1 style={{ marginTop: 0 }}>用户管理</h1>

      {!items ? <Loading /> : items.length === 0 ? <Empty icon="👤" text="暂无用户" /> : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>用户名</th><th>昵称</th><th>角色</th><th>状态</th><th>注册时间</th><th>操作</th></tr></thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.username}</strong>{u.id === me?.id && <span className="badge brown">我</span>}</td>
                  <td>{u.display_name || '—'}</td>
                  <td>{ROLE_LABEL[u.role_code] || u.role_code}</td>
                  <td>{u.status === 'active' ? <span className="badge green">正常</span> : <span className="badge red">停用</span>}</td>
                  <td className="text-muted">{u.created_at ? u.created_at.slice(0, 10) : ''}</td>
                  <td>
                    {u.id !== me?.id && (
                      <>
                        <button className="btn sm ghost" onClick={() => { setSel(u); setRole(u.role_code); }}>改角色</button>
                        <button className="btn sm danger" onClick={() => toggleActive(u)} style={{ marginLeft: 6 }}>
                          {u.status === 'active' ? '停用' : '启用'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `调整 ${sel.username} 的角色` : ''}>
        {sel && (
          <div>
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: '100%' }}>
              {Object.entries(ROLE_LABEL).map(([k, v]) => (
                <option key={k} value={k} disabled={ROLE_ORDER[k] > (ROLE_ORDER[me?.role_code] || 0)}>{v}</option>
              ))}
            </select>
            <div className="flex mt-16" style={{ justifyContent: 'flex-end' }}>
              <button className="btn ghost" onClick={() => setSel(null)}>取消</button>
              <button className="btn primary" onClick={updateRole}>保存</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
