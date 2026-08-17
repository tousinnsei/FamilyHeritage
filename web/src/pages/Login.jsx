import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../store';
import { useToast } from '../components/Toast';

export default function Login() {
  const { login } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(username, password);
      toast.ok(`欢迎回来，${user.display_name || user.username}`);
      navigate(user.role_code === 'guest' ? '/' : '/');
    } catch (err) {
      toast.err(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page">
      <div className="card" style={{ maxWidth: 400, margin: '20px auto', padding: '34px 32px' }}>
        <div className="text-center mb-16">
          <div className="seal-big" style={{ margin: '0 auto 10px', width: 56, height: 56, fontSize: '1.4rem' }}>家</div>
          <h2 style={{ margin: 0 }}>登录家族档案馆</h2>
          <p className="text-muted" style={{ fontSize: '0.88rem' }}>登录后可参与纪念、投稿与编辑</p>
        </div>
        <form onSubmit={submit}>
          <div className="field form-row">
            <label>用户名</label>
            <input autoFocus value={username} onChange={(e) => setUsername(e.target.value)} placeholder="用户名" required />
          </div>
          <div className="field form-row">
            <label>密码</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密码" required />
          </div>
          <button className="btn primary" style={{ width: '100%', padding: '11px' }} disabled={loading}>
            {loading ? '登录中…' : '登录'}
          </button>
        </form>
        <div className="text-center mt-16" style={{ fontSize: '0.9rem' }}>
          还没有账号？<Link to="/register">注册成为家族成员</Link>
        </div>
      </div>
    </div>
  );
}
