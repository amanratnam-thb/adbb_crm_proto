// Dialog frame drawn on top of the whole page. size: 'sm' is a small dialog (a slide-up sheet on phones),
// 'full' fills the screen on phones and tablets. With onSubmit the frame is a form.
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './ui.jsx';

export default function Dialog({ title, size, onClose, onSubmit, boxRef, footer, children }) {
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  const Box = onSubmit ? 'form' : 'div';
  return createPortal(
    <div className={`ov ${size}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Box ref={boxRef} className={`md cl-md ${size}`} role="dialog" aria-modal="true" aria-label={title} onSubmit={onSubmit} noValidate={onSubmit ? true : undefined}>
        <div className="cl-hd"><h2>{title}</h2><button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button></div>
        <div className="cl-bd">{children}</div>
        {footer ? <div className="cl-ft">{footer}</div> : null}
      </Box>
    </div>, document.body);
}
