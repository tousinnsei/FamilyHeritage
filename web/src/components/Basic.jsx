export function Loading({ text = '正在加载…' }) {
  return (
    <div className="loading">
      <span className="spinner" />
      <div>{text}</div>
    </div>
  );
}

export function Empty({ icon = '🕊️', text = '暂无内容' }) {
  return (
    <div className="empty">
      <div className="icon">{icon}</div>
      <div>{text}</div>
    </div>
  );
}

export function PageHead({ en, title, sub }) {
  return (
    <div className="page-head">
      <div className="en">{en}</div>
      <h1>{title}</h1>
      <div className="rule" />
      {sub && <p className="sub">{sub}</p>}
    </div>
  );
}
