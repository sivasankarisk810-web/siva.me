import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, Image as ImageIcon, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { deleteFile, putFile, useMedia } from '../utils/storage.js';

export function formatBytes(bytes = 0) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaImage({ fileKey, alt, className = '', fallback }) {
  const { url, loading } = useMedia(fileKey);
  if (url) {
    return <img src={url} alt={alt} className={className} loading="lazy" />;
  }
  if (loading) {
    return <div className="media-skeleton" aria-hidden="true" />;
  }
  return fallback || null;
}

export function CertificateViewer({ fileKey, title }) {
  const { url, name, type, loading } = useMedia(fileKey);
  const isPdf = type === 'application/pdf' || name?.toLowerCase().endsWith('.pdf');

  if (!fileKey) {
    return (
      <div className="cert-empty-viewer">
        <FileText size={44} />
        <strong>No certificate uploaded yet</strong>
        <p>You can upload the actual certificate image or PDF from the Admin Dashboard.</p>
      </div>
    );
  }
  if (loading) {
    return <div className="cert-empty-viewer"><p>Loading certificate…</p></div>;
  }
  if (!url) {
    return (
      <div className="cert-empty-viewer">
        <FileText size={44} />
        <strong>Certificate file unavailable</strong>
        <p>Please re-upload the certificate file in the Admin Dashboard.</p>
      </div>
    );
  }

  return (
    <div className="cert-viewer-wrap">
      {isPdf ? (
        <iframe src={url} title={title} className="cert-pdf-frame" />
      ) : (
        <img src={url} alt={title} className="cert-full-image" />
      )}
      <div className="cert-viewer-actions">
        <span>{name || title}</span>
        <a href={url} download={name || `${title}.file`} className="btn btn-secondary btn-sm">
          <Download size={15} /> Download File
        </a>
      </div>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="section-heading">
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
      <div className="heading-rule" />
    </div>
  );
}

export function Modal({ title, onClose, wide = false, children }) {
  useEffect(() => {
    const onKey = event => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title} onMouseDown={onClose}>
      <div className={`modal-card ${wide ? 'modal-wide' : ''}`} onMouseDown={event => event.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function TiltCard({ className = '', children, onClick, style }) {
  const ref = useRef(null);

  const handleMove = event => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 7;
    const ry = (px - 0.5) * 7;
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      ref={ref}
      className={`tilt-card ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
    >
      {children}
    </article>
  );
}

export function FileUploader({
  label,
  accept = 'image/*',
  currentKey = '',
  kind = 'image', // 'image' | 'certificate' | 'document'
  onSave,
  onRemove,
  onNotify,
  helperText,
  onFileSelected,
}) {
  const inputRef = useRef(null);
  const current = useMedia(currentKey);
  const [staged, setStaged] = useState(null); // { file, previewUrl, isImage }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (staged?.previewUrl) URL.revokeObjectURL(staged.previewUrl);
    };
  }, [staged]);

  const clearInput = () => {
    if (inputRef.current) inputRef.current.value = '';
  };

  const handlePick = event => {
    const file = event.target.files?.[0];
    clearInput();
    if (!file) return;

    const maxBytes = kind === 'document' ? 15 * 1024 * 1024 : 12 * 1024 * 1024;
    if (file.size > maxBytes) {
      onNotify?.(`File is too large. Please choose a file under ${Math.round(maxBytes / (1024 * 1024))} MB.`, 'error');
      return;
    }

    if (staged?.previewUrl) URL.revokeObjectURL(staged.previewUrl);
    const isImage = file.type?.startsWith('image/');
    const previewUrl = isImage ? URL.createObjectURL(file) : '';
    setStaged({ file, previewUrl, isImage });
  };

  const handleConfirmSave = async () => {
    if (!staged?.file) return;
    setBusy(true);
    try {
      const extraMeta = onFileSelected ? await onFileSelected(staged.file) : undefined;
      const newKey = await putFile(staged.file);
      const oldKey = currentKey;
      await onSave(newKey, extraMeta, staged.file);
      if (oldKey && oldKey !== newKey) {
        deleteFile(oldKey);
      }
      if (staged.previewUrl) URL.revokeObjectURL(staged.previewUrl);
      setStaged(null);
      onNotify?.(`${label} saved and persisted.`, 'success');
    } catch (err) {
      onNotify?.(`Could not save file: ${err?.message || 'Storage error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCancelStage = () => {
    if (staged?.previewUrl) URL.revokeObjectURL(staged.previewUrl);
    setStaged(null);
  };

  const handleRemove = () => {
    const oldKey = currentKey;
    onRemove();
    if (oldKey) deleteFile(oldKey);
    onNotify?.(`${label} removed.`, 'info');
  };

  const isCurrentImage = current.type?.startsWith('image/') || (kind === 'image' && Boolean(current.url));

  return (
    <div className="uploader-card">
      <div className="uploader-top">
        <strong>{label}</strong>
        {helperText && <small>{helperText}</small>}
      </div>

      {/* Preview area */}
      {staged ? (
        <div className="uploader-stage">
          <div className="uploader-stage-badge">Preview — not saved yet</div>
          <div className="uploader-preview-row">
            {staged.isImage ? (
              <img src={staged.previewUrl} alt="Upload preview" className="uploader-thumb" />
            ) : (
              <div className="uploader-doc-icon"><FileText size={28} /></div>
            )}
            <div className="uploader-meta">
              <strong>{staged.file.name}</strong>
              <span>{formatBytes(staged.file.size)}</span>
            </div>
          </div>
          <div className="uploader-actions">
            <button type="button" className="admin-btn admin-btn-primary" onClick={handleConfirmSave} disabled={busy}>
              {busy ? 'Saving…' : 'Save File'}
            </button>
            <button type="button" className="admin-btn" onClick={handleCancelStage} disabled={busy}>
              Cancel
            </button>
          </div>
        </div>
      ) : currentKey && current.url ? (
        <div className="uploader-current">
          <div className="uploader-preview-row">
            {isCurrentImage ? (
              <img src={current.url} alt={label} className="uploader-thumb" />
            ) : (
              <div className="uploader-doc-icon"><FileText size={28} /></div>
            )}
            <div className="uploader-meta">
              <strong>{current.name || 'Saved file'}</strong>
              <span>{current.size ? formatBytes(current.size) : 'Stored in IndexedDB'}</span>
            </div>
          </div>
          <div className="uploader-actions">
            <button type="button" className="admin-btn" onClick={() => inputRef.current?.click()}>
              <RefreshCw size={14} /> Replace
            </button>
            <button type="button" className="admin-btn admin-btn-danger" onClick={handleRemove}>
              <Trash2 size={14} /> Remove
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="uploader-drop" onClick={() => inputRef.current?.click()}>
          {kind === 'image' ? <ImageIcon size={20} /> : <Upload size={20} />}
          <span>Choose file to upload</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only-input"
        onChange={handlePick}
      />
    </div>
  );
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type || 'info'}`} role="status" aria-live="polite">
      <span>{toast.message}</span>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification">
        <X size={15} />
      </button>
    </div>
  );
}
