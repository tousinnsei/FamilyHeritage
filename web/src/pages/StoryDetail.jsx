import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Loading, Empty } from '../components/Basic';

export default function StoryDetail() {
  const { id } = useParams();
  const [s, setS] = useState(null);

  useEffect(() => {
    setS(null);
    api.get(`/api/stories/${id}`).then(setS).catch(() => setS(false));
    window.scrollTo(0, 0);
  }, [id]);

  if (s === false) return <div className="container page"><Empty icon="📖" text="故事不存在" /></div>;
  if (!s) return <Loading />;

  return (
    <div className="container page" style={{ maxWidth: 820 }}>
      <Link to="/stories" className="btn sm ghost mb-8">← 返回故事列表</Link>
      <div className="card">
        <h1 style={{ margin: '0 0 8px' }}>{s.title}</h1>
        <div className="flex flex-wrap mb-16">
          {s.author && <span className="badge gray">讲述/整理：{s.author}</span>}
          {s.story_date && <span className="badge gold">📅 {s.story_date.slice(0, 10)}</span>}
        </div>
        <div style={{ fontFamily: 'var(--serif)', fontSize: '1.06rem', lineHeight: 2.1, whiteSpace: 'pre-wrap' }}>
          {s.content}
        </div>
      </div>

      {s.persons && s.persons.length > 0 && (
        <div className="card mt-16">
          <h3 style={{ marginTop: 0 }}>相关人物</h3>
          <div className="flex flex-wrap">
            {s.persons.map((p) => (
              <Link key={p.id} to={`/persons/${p.id}`} className="badge brown" style={{ fontSize: '0.92rem', padding: '6px 14px' }}>{p.name}</Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
