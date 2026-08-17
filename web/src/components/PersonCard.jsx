import { Link } from 'react-router-dom';
import { lifeRange } from '../api';

export function avatarStyle(name) {
  // 无头像时用姓氏/名字首字生成占位
  const char = name ? name[0] : '家';
  return { char, background: '#efe2d2', color: '#6b3f24' };
}

export default function PersonCard({ p }) {
  return (
    <Link to={`/persons/${p.id}`} className="person-card">
      {p.portrait ? (
        <img className="avatar" src={p.portrait} alt={p.name} />
      ) : (
        <div className="avatar" style={{ display: 'grid', placeItems: 'center', fontFamily: 'var(--serif)', fontSize: '1.4rem' }}>
          {avatarStyle(p.name).char}
        </div>
      )}
      <div className="meta">
        <div className="name">{p.name}
          {p.is_ancestor && <span className="badge gold">始祖</span>}
          {!p.is_alive && p.death_date && <span className="badge gray">已故</span>}
          {p.is_alive && <span className="badge green">在世</span>}
        </div>
        <div className="sub">
          {p.generation_no ? `第${p.generation_no}世 · ${p.generation_char || ''}字辈` : ''}
          {p.generation_no ? '　' : ''}
          {p.branch_name ? p.branch_name : ''}
        </div>
        <div className="sub">{lifeRange(p)}</div>
      </div>
    </Link>
  );
}
