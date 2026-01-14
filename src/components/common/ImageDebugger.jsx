import React, { useEffect, useState } from 'react';

const ImageDebugger = () => {
  const [results, setResults] = useState({ imgs: [], backgrounds: [] });

  useEffect(() => {
    const runChecks = async () => {
      const imgEls = Array.from(document.images || []);
      const imgChecks = await Promise.all(
        imgEls.map(async (img) => {
          const src = img.currentSrc || img.src || img.getAttribute('src');
          const loaded = img.naturalWidth > 0 && img.naturalHeight > 0;
          let status = loaded ? 200 : null;
          let ok = loaded;

          if (!loaded && src) {
            try {
              // do a GET to ensure resource actually returns image bytes
              const resp = await fetch(src, { method: 'GET', cache: 'no-store' });
              ok = resp.ok;
              status = resp.status;
            } catch (err) {
              status = err.message;
              ok = false;
            }
          }

          // visually mark failing image elements (viewport-fixed badges for visibility)
          try {
            if (!ok && img) {
              img.style.outline = '3px solid rgba(255,0,0,0.9)';

              // compute position
              const rect = img.getBoundingClientRect();
              const badge = document.createElement('div');
              const id = `img-debug-badge-${Math.random().toString(36).substr(2, 6)}`;
              badge.id = id;
              badge.textContent = `IMG FAIL ${status || ''}`;
              badge.style.position = 'fixed';
              badge.style.left = `${Math.max(0, rect.left)}px`;
              badge.style.top = `${Math.max(0, rect.top)}px`;
              badge.style.background = 'rgba(255,0,0,0.95)';
              badge.style.color = '#fff';
              badge.style.fontSize = '11px';
              badge.style.padding = '4px 8px';
              badge.style.zIndex = 2147483647; // very high
              badge.style.pointerEvents = 'none';
              badge.style.borderRadius = '3px';
              badge.style.boxShadow = '0 2px 6px rgba(0,0,0,0.4)';
              document.body.appendChild(badge);

              // remove after 10s
              setTimeout(() => {
                const el = document.getElementById(id);
                if (el && el.parentElement) el.parentElement.removeChild(el);
              }, 10000);
            }
          } catch (e) {
            // ignore DOM errors
          }

          return { tag: 'img', src, loaded: ok, status, alt: img.alt };
        })
      );

      // background images
      const els = Array.from(document.querySelectorAll('*'));
      const bgUrls = new Set();

      els.forEach((el) => {
        try {
          const cs = window.getComputedStyle(el);
          const bg = cs.backgroundImage || '';
          const match = bg.match(/url\((?:"|'|)(.*?)(?:"|'|)\)/);
          if (match && match[1]) bgUrls.add(match[1]);
        } catch (e) {
          // ignore
        }
      });

      const bgChecks = await Promise.all(
        Array.from(bgUrls).map(async (url) => {
          if (!url) return { url, ok: false, status: 'no-url' };
          let ok = false;
          let status = null;
          try {
            const r = await fetch(url, { method: 'GET', cache: 'no-store' });
            ok = r.ok;
            status = r.status;
          } catch (err) {
            status = err.message;
          }
          return { url, ok, status };
        })
      );

      // eslint-disable-next-line no-console
      console.log('ImageDebugger results:', { imgChecks, bgChecks });
      setResults({ imgs: imgChecks, backgrounds: bgChecks });
    };

    // Run after a short delay so SPA content can load
    const t = setTimeout(runChecks, 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ position: 'fixed', left: 10, bottom: 10, background: 'rgba(0,0,0,0.7)', color: '#fff', padding: 8, borderRadius: 6, zIndex: 9999, fontSize: 12 }}>
      <strong>Image Debugger</strong>
      <div style={{ marginTop: 6 }}>
        <div>Images found: {results.imgs.length}</div>
        <div>Background URLs: {results.backgrounds.length}</div>
        <details style={{ marginTop: 6, color: '#fff' }}>
          <summary>Failed images</summary>
          <ul style={{ maxHeight: 160, overflow: 'auto', paddingLeft: 12 }}>
            {results.imgs.filter(i => !i.loaded).map((i) => (
              <li key={i.src || Math.random()}>
                <code style={{ color: '#ff9' }}>{i.src}</code> — status: {String(i.status)}
              </li>
            ))}
          </ul>
        </details>
        <details style={{ marginTop: 6, color: '#fff' }}>
          <summary>Background checks</summary>
          <ul style={{ maxHeight: 160, overflow: 'auto', paddingLeft: 12 }}>
            {results.backgrounds.filter(b => !b.ok).map((b) => (
              <li key={b.url || Math.random()}>
                <code style={{ color: '#ff9' }}>{b.url}</code> — status: {String(b.status)}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
};

export default ImageDebugger;
