import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fmtDate } from '../api';
import { useApp } from '../store';
import { Loading, Empty } from '../components/Basic';
import { useToast } from '../components/Toast';

export default function MemorialDetail() {
  const { id } = useParams();
  const { user } = useApp();
  const toast = useToast();
  const [m, setM] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState('');
  const [light, setLight] = useState(0);

  useEffect(() => {
    setM(null);
    api.get(`/api/memorials/${id}`).then(setM).catch(() => setM(false));
    api.get(`/api/memorials/${id}/messages`).then((r) => setMessages(Array.isArray(r) ? r : (r.messages || []))).catch(() => setMessages([]));
    window.scrollTo(0, 0);
  }, [id]);

  if (m === false) return <div className="container page"><Empty icon="🕯️" text="纪念人物不存在" /></div>;
  if (!m) return <Loading />;

  const lightCandle = () => {
    if (!user) { toast.err('请先登录后再点烛'); return; }
    api.post(`/api/memorials/${id}/light`, {}).then((r) => { setLight(r.total || light + 1); toast.ok('已为您点亮一盏烛'); })
      .catch((e) => toast.err(e.message));
  };

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    if (!user) { toast.err('请先登录后再留言'); return; }
    try {
      await api.post(`/api/memorials/${id}/messages`, { content: msg });
      setMsg('');
      const r = await api.get(`/api/memorials/${id}/messages`);
      setMessages(Array.isArray(r) ? r : (r.messages || []));
      toast.ok('留言已发布');
    } catch (err) { toast.err(err.message); }
  };

  return (
    <div className="container page">
      <div className="card text-center" style={{ maxWidth: 700, margin: '0 auto', padding: '40px 30px', background: 'linear-gradient(180deg,#fffdf7,#f7f1e4)' }}>
        <div style={{ fontSize: '3rem' }}>🕯️</div>
        <h1 style={{ fontSize: '2.2rem', margin: '10px 0 2px' }}>{m.name}</h1>
        <div style={{ fontFamily: 'var(--serif)', color: 'var(--primary-deep)', fontSize: '1.1rem', margin: '6px 0' }}>
          {fmtDate(m.birth_date)?.slice(0, 4)} — {fmtDate(m.death_date)?.slice(0, 4)}
        </div>
        <div className="text-muted" style={{ fontSize: '0.88rem' }}>
          {m.generation_no ? `第${m.generation_no}世 · ${m.generation_char}字辈 · ` : ''}{m.branch_name || ''}
        </div>
        {m.bio && <p style={{ fontFamily: 'var(--serif)', lineHeight: 2, marginTop: 20 }}>{m.bio}</p>}
        {m.epitaph && (
          <blockquote style={{ fontFamily: 'var(--serif)', fontSize: '1.2rem', color: 'var(--primary-deep)', borderLeft: '3px solid var(--gold)', margin: '20px auto 0', padding: '6px 18px', maxWidth: 460, fontStyle: 'italic' }}>
            {m.epitaph}
          </blockquote>
        )}
        <div className="mt-24 flex" style={{ justifyContent: 'center', gap: 16 }}>
          <button className="btn primary" onClick={lightCandle}>🕯️ 点烛致敬</button>
          <span className="text-muted" style={{ fontSize: '0.9rem', alignSelf: 'center' }}>已点烛 {m.candle_count + light} 次</span>
        </div>
        <div className="mt-8">
          <Link to={`/persons/${m.person_id}`} className="btn sm ghost">查看完整档案</Link>
        </div>
      </div>

      {/* 留言 */}
      <div className="card mt-16" style={{ maxWidth: 700, margin: '20px auto 0' }}>
        <h3 style={{ marginTop: 0 }}>悼念留言</h3>
        <form className="flex" onSubmit={sendMsg} style={{ marginBottom: 18 }}>
          <input className="grow" placeholder="写下您想说的话…" value={msg} onChange={(e) => setMsg(e.target.value)} />
          <button className="btn primary" type="submit">发布</button>
        </form>
        {messages.length === 0 ? <Empty icon="📜" text="暂无留言，做第一个留言的人" /> : (
          messages.map((mt) => (
            <div key={mt.id} className="msg-item">
              <div className="who">{mt.author_name || mt.display_name || mt.username} · {mt.created_at ? mt.created_at.slice(0, 16) : ''}</div>
              <div className="body">{mt.content}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
