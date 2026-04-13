import Link from 'next/link';

export default function DomainGrid({ domains }) {
  return (
    <div className="grid">
      {domains.map(d => (
        <Link key={d.id} href={d.path} className="card">
          <div className="icon">{d.icon}</div>

          <div className="title">{d.title}</div>
          <div className="subtitle">{d.subtitle}</div>

          <div className="meta">
            {d.pages} pages • {d.bugs} bugs
          </div>

          <div className="cta">Open →</div>
        </Link>
      ))}
    </div>
  );
}