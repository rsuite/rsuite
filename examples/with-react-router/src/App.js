import React from 'react';
import { Nav } from 'rsuite';
import { HashRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<PageLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="users" element={<Users />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

function PageLayout() {
  const { pathname } = useLocation();
  const cards = [
    {
      title: 'Docs',
      href: 'https://reactrouter.com/en/main',
      description: 'Find in-depth information about React Router.'
    },
    {
      title: 'RSuite',
      href: 'https://rsuitejs.com/',
      description: 'A suite of React components for building enterprise web apps.'
    },
    {
      title: 'Components',
      href: 'https://rsuitejs.com/components/overview/',
      description: 'Explore all RSuite components and examples.'
    },
    {
      title: 'GitHub',
      href: 'https://github.com/rsuite/rsuite',
      description: 'Source code, issues and contribution guide.'
    }
  ];

  return (
    <main className="page-main">
      <div className="page-description">
        <p>
          Get started by editing&nbsp;
          <code className="page-code">src/App.js</code>
        </p>
        <Nav activeKey={pathname}>
          <Nav.Item as={Link} to="/" eventKey="/">
            Home
          </Nav.Item>
          <Nav.Item as={Link} to="/about" eventKey="/about">
            About
          </Nav.Item>
          <Nav.Item as={Link} to="/users" eventKey="/users">
            Users
          </Nav.Item>
        </Nav>
      </div>

      <div className="page-center">
        <div className="page-brand">
          <h1 className="page-title">React Router + React Suite</h1>
          <p className="page-subtitle">A minimal example using React Router v6 with RSuite components</p>
        </div>
      </div>

      <div style={{ maxWidth: 'var(--max-width)', width: '100%' }}><Outlet /></div>

      <div className="page-grid">
        {cards.map(card => (
          <a key={card.href} className="page-card" href={card.href} target="_blank" rel="noopener noreferrer">
            <h2>
              {card.title} <span>-&gt;</span>
            </h2>
            <p>{card.description}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

function Home() {
  return <h2>Home</h2>;
}

function About() {
  return <h2>About</h2>;
}

function Users() {
  return <h2>Users</h2>;
}
