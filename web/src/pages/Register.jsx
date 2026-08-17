import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { useToast } from '../components/Toast';

export default function Register() {
  const { register } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', confirm: '', display_name: '', invite_code: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.err('两次输入的密码不一致'); return; }
    setLoading(true);
    try {
      const user = await register({ username: form.username, password: form.password, display_name: form.display_name, invite_code: form.invite_code || undefined });
      toast.ok('注册成功，欢迎加入家族！');
      navigate('/me');
    } catch (err) {
      toast.err(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page">
      <div className="card" style={{ maxWidth: 440, margin: '20px auto', padding: '34px 32px' }}>
        <div className="text-center mb-16">
          <h2 style={{ margin: 0 }}>注册家族成员账号</h2>
          <p className="text-muted" style={{ fontSize: '0.88rem' }}>若家族启用了邀请码，请填写正确邀请码完成注册</p>
        </div>
        <form onSubmit={submit} className="form-grid">
          <div className="field">
            <label>用户名 *</label>
            <input value={form.username} onChange={set('username')} placeholder="登录用户名" required />
          </div>
          <div className="field">
            <label>显示昵称</label>
            <input value={form.display_name} onChange={set('display_name')} placeholder="家族中如何称呼您" />
          </div>
          <div className="field">
            <label>密码 *</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="至少6位" required />
          </div>
          <div className="field">
            <label>确认密码 *</label>
            <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="再次输入" required />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>邀请码（如有）</label>
            <input value={form.invite_code} onChange={set('invite_code')} placeholder="家族管理员发放的邀请码" />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="btn primary" style={{ width: '100%', padding: '11px' }} disabled={loading}>
              {loading ? '提交中…' : '注册'}
            </button>
          </div>
        </form>
        <div className="text-center mt-16" style={{ fontSize: '0.9rem' }}>
          已有账号？<Link to="/login">直接登录</Link>
        </div>
      </div>
    </div>
  );
}
