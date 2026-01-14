import React, { useEffect, useState } from 'react';

const pathsToCheck = ['/favicon.png', '/logo-full.png', '/creditcards.png', '/logo-wordmark.png'];

const StaticCheck = () => {
  const [results, setResults] = useState([]);

  useEffect(() => {
    (async () => {
      const checks = await Promise.all(
        pathsToCheck.map(async (p) => {
          try {
            const res = await fetch(p, { method: 'HEAD' });
            return { path: p, ok: res.ok, status: res.status };
          } catch (err) {
            return { path: p, ok: false, error: err.message };
          }
        })
      );
      // eslint-disable-next-line no-console
      console.log('Static asset check results:', checks);
      setResults(checks);
    })();
  }, []);

  return (
    <div style={{ position: 'fixed', right: 10, bottom: 10, background: 'rgba(0,0,0,0.7)', color: '#fff', padding: 8, borderRadius: 6, zIndex: 9999 }}>
      <strong>Static check</strong>
      <ul style={{ margin: 0, padding: '6px 12px' }}>
        {results.map((r) => (
          <li key={r.path} style={{ fontSize: 12 }}>
            {r.path} — {r.ok ? `OK (${r.status})` : `FAIL${r.status ? ` (${r.status})` : ''}${r.error ? `: ${r.error}` : ''}`}
          </li>
        ))}
        {!results.length && <li style={{ fontSize: 12 }}>Checking…</li>}
      </ul>
    </div>
  );
};

export default StaticCheck;
