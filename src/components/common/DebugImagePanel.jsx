import React, { useEffect, useState } from 'react';

const DebugImagePanel = () => {
  const [imgs, setImgs] = useState([]);

  useEffect(() => {
    const nodes = Array.from(document.images || []);
    const data = nodes.map((img) => ({ src: img.currentSrc || img.src || img.getAttribute('src'), alt: img.alt, rect: img.getBoundingClientRect() }));
    setImgs(data);
    // update periodically in case SPA changes
    const t = setInterval(() => {
      const nodes2 = Array.from(document.images || []);
      const data2 = nodes2.map((img) => ({ src: img.currentSrc || img.src || img.getAttribute('src'), alt: img.alt, rect: img.getBoundingClientRect() }));
      setImgs(data2);
    }, 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 10, right: 10, zIndex: 99999, background: 'rgba(0,0,0,0.6)', color: '#fff', padding: 8, borderRadius: 6, maxHeight: '50vh', overflow: 'auto', minWidth: 240 }}>
      <strong>Debug Images</strong>
      <div style={{ fontSize: 12, marginTop: 6 }}>
        {imgs.length === 0 && <div>No images found</div>}
        {imgs.map((i, idx) => (
          <div key={i.src + idx} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <div style={{ width: 48, height: 48, background: '#222', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={i.src} alt={i.alt} style={{ maxWidth: '100%', maxHeight: '100%' }} onError={(e) => { e.currentTarget.style.opacity = 0.35; }} />
            </div>
            <div style={{ fontSize: 11, wordBreak: 'break-all' }}>
              <div style={{ fontWeight: 600 }}>{i.alt || '—'}</div>
              <div style={{ color: '#ddd' }}>{i.src}</div>
              <div style={{ color: '#aaa', fontSize: 11 }}>x:{Math.round(i.rect.x)} y:{Math.round(i.rect.y)} w:{Math.round(i.rect.width)} h:{Math.round(i.rect.height)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DebugImagePanel;
