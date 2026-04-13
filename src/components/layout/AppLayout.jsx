import { useState } from 'react';
import Link from 'next/link';

export default function AppLayout({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo">LearnWithDD</div>

        <nav>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/dashboard/bugs">Bug Tracker</Link>
          <Link href="/dashboard/testcases">Test Cases</Link>
          <Link href="/">Domains</Link>
        </nav>
      </aside>

      {/* Main */}
      <div className="main">
        {/* Topbar */}
        <header className="topbar">
          <button className="menuBtn" onClick={() => setOpen(!open)}>
            ☰
          </button>
          <div className="title">QA Training Platform</div>
          <div className="user">👤</div>
        </header>

        <div className="content">{children}</div>
      </div>
    </div>
  );
}