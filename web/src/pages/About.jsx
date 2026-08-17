import { useApp } from '../store';
import { PageHead, Empty } from '../components/Basic';

export default function About() {
  const { config } = useApp();
  const family = config.family || {};
  const settings = config.settings || {};

  const rows = [
    ['家族名称', family.name],
    ['姓氏', family.surname],
    ['祖籍', family.origin],
    ['始祖', family.founder_name],
    ['始迁年代', family.founder_year],
    ['族训/家风', family.motto],
    ['联系人', family.contact_name],
    ['联系方式', family.contact_phone]
  ].filter(([, v]) => v);

  return (
    <div className="container page">
      <PageHead en="ABOUT THE FAMILY" title="家族简介" sub={family.slogan || '记录过去 · 铭记先人 · 连接家族 · 传承未来'} />

      {!family.intro && !family.name ? <Empty /> : (
        <div className="grid" style={{ gridTemplateColumns: '1fr 340px' }}>
          <div className="card" style={{ fontFamily: 'var(--serif)', fontSize: '1.05rem', lineHeight: 2 }}>
            {family.intro || '（暂无家族简介）'}
            <div className="divider-orn">❖ ❖ ❖</div>
            {family.motto && (
              <div style={{ textAlign: 'center' }}>
                <div className="text-muted" style={{ fontSize: '0.9rem' }}>族训家风</div>
                <div style={{ fontSize: '1.3rem', color: 'var(--primary-deep)', letterSpacing: '0.15em' }}>{family.motto}</div>
              </div>
            )}
          </div>
          <div>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>家族信息</h3>
              {rows.length === 0 ? <Empty /> : rows.map(([k, v]) => (
                <div key={k} className="flex-between" style={{ padding: '7px 0', borderBottom: '1px dashed var(--line)', fontSize: '0.92rem' }}>
                  <span className="text-muted">{k}</span><span>{v}</span>
                </div>
              ))}
            </div>
            <div className="card mt-16">
              <h3 style={{ marginTop: 0 }}>数字档案馆</h3>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                本平台致力于将家族的历史资料数字化保存，包括族谱、人物、老照片、文献、口述历史等，
                让后人可以随时查阅、追思与传承。{(settings.platform_name || '')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
