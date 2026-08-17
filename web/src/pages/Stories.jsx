import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PageHead, Loading, Empty } from '../components/Basic';

export default function Stories() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    api.get('/api/stories').then((r) => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

  if (!items) return <Loading />;

  return (
    <div className="container page">
      <PageHead en="FAMILY STORIES" title="家族故事" sub="口耳相传的家风往事" />

      {items.length === 0 ? <Empty icon="📖" text="暂无故事" /> : (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px,1fr))' }}>
          {items.map((s) => (
            <Link key={s.id} to={`/stories/${s.id}`} className="card" style={{ display: 'block' }}>
              <div style={{ fontSize: '1.6rem' }}>📖</div>
              <h3 style={{ margin: '6px 0 4px' }}>{s.title}</h3>
              <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                {s.author || '佚名'}
                {s.story_date ? ` · ${s.story_date.slice(0, 10)}` : ''}
              </div>
              <p className="text-muted" style={{ fontSize: '0.92rem', margin: '10px 0 0', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {s.summary || s.content}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
