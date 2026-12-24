import React, { useEffect, useRef, useState } from 'react';
import { Move, RefreshCw, RotateCcw, Save, Trash2, Upload, ZoomIn } from 'lucide-react';
import { deleteFile, putFile, useMedia } from '../utils/storage.js';

export function PhotoCropEditor({ currentKey, originalKey, onSave, onRemove, onNotify }) {
  const inputRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);

  const savedMedia = useMedia(originalKey || currentKey);
  const [stagedFile, setStagedFile] = useState(null);
  const [stagedUrl, setStagedUrl] = useState('');
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (stagedUrl) URL.revokeObjectURL(stagedUrl);
    };
  }, [stagedUrl]);

  const activeUrl = stagedUrl || savedMedia.url || '';

  const handleFilePick = event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type?.startsWith('image/')) {
      onNotify?.('Please select a valid image file (JPG, PNG, or WebP).', 'error');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      onNotify?.('Please choose an image smaller than 12 MB.', 'error');
      return;
    }
    if (stagedUrl) URL.revokeObjectURL(stagedUrl);
    setStagedFile(file);
    setStagedUrl(URL.createObjectURL(file));
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = e => {
    if (!activeUrl) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: offset.x, origY: offset.y };
  };

  const handlePointerMove = e => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: Math.max(-140, Math.min(140, dragRef.current.origX + dx)),
      y: Math.max(-140, Math.min(140, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleResetCrop = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const renderCroppedBlob = async sourceUrl => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const size = 640;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Fill subtle soft white fallback behind transparent PNGs
        ctx.fillStyle = '#f4f8fc';
        ctx.fillRect(0, 0, size, size);

        // Compute cover scaling matching the 220px preview box
        const previewBox = 220;
        const ratio = Math.max(previewBox / img.width, previewBox / img.height);
        const drawW = img.width * ratio * zoom * (size / previewBox);
        const drawH = img.height * ratio * zoom * (size / previewBox);
        const dx = (size - drawW) / 2 + offset.x * (size / previewBox);
        const dy = (size - drawH) / 2 + offset.y * (size / previewBox);

        ctx.drawImage(img, dx, dy, drawW, drawH);
        canvas.toBlob(
          blob => {
            if (!blob) reject(new Error('Could not export cropped photo.'));
            else resolve(new File([blob], 'profile-photo.png', { type: 'image/png' }));
          },
          'image/png',
          0.95
        );
      };
      img.onerror = () => reject(new Error('Could not load image for cropping.'));
      img.src = sourceUrl;
    });
  };

  const handleSave = async () => {
    if (!activeUrl) return;
    setBusy(true);
    try {
      const croppedFile = await renderCroppedBlob(activeUrl);
      const croppedKey = await putFile(croppedFile);

      let nextOriginalKey = originalKey || currentKey || '';
      if (stagedFile) {
        const oldOrig = originalKey;
        nextOriginalKey = await putFile(stagedFile);
        if (oldOrig && oldOrig !== nextOriginalKey) deleteFile(oldOrig);
      }

      const oldCropped = currentKey;
      onSave({ profileImage: croppedKey, profileImageOriginal: nextOriginalKey });
      if (oldCropped && oldCropped !== croppedKey && oldCropped !== nextOriginalKey) {
        deleteFile(oldCropped);
      }

      if (stagedUrl) URL.revokeObjectURL(stagedUrl);
      setStagedFile(null);
      setStagedUrl('');
      onNotify?.('Profile photo cropped, saved, and updated on the live portfolio!', 'success');
    } catch (err) {
      onNotify?.(`Could not save photo: ${err?.message || 'Storage error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = () => {
    if (currentKey) deleteFile(currentKey);
    if (originalKey && originalKey !== currentKey) deleteFile(originalKey);
    if (stagedUrl) URL.revokeObjectURL(stagedUrl);
    setStagedFile(null);
    setStagedUrl('');
    handleResetCrop();
    onRemove();
    onNotify?.('Profile photo removed.', 'info');
  };

  return (
    <div className="crop-editor">
      <div className="crop-editor-top">
        <strong>Profile Photo (Upload, Crop & Reposition)</strong>
        <small>Drag inside the circle to reposition. Stored permanently in IndexedDB — persists after refresh.</small>
      </div>

      {activeUrl ? (
        <div className="crop-workspace">
          <div
            className="crop-viewport"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            title="Drag to reposition your photo"
          >
            <img
              ref={imgRef}
              src={activeUrl}
              alt="Profile crop preview"
              draggable={false}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
              }}
            />
            <div className="crop-drag-hint">
              <Move size={13} /> Drag to reposition
            </div>
          </div>

          <div className="crop-controls">
            <label className="crop-slider-label">
              <span><ZoomIn size={14} /> Zoom ({zoom.toFixed(2)}×)</span>
              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={zoom}
                onChange={e => setZoom(parseFloat(e.target.value))}
              />
            </label>
            <label className="crop-slider-label">
              <span>Horizontal ({Math.round(offset.x)} px)</span>
              <input
                type="range"
                min="-140"
                max="140"
                step="1"
                value={offset.x}
                onChange={e => setOffset(prev => ({ ...prev, x: parseFloat(e.target.value) }))}
              />
            </label>
            <label className="crop-slider-label">
              <span>Vertical ({Math.round(offset.y)} px)</span>
              <input
                type="range"
                min="-140"
                max="140"
                step="1"
                value={offset.y}
                onChange={e => setOffset(prev => ({ ...prev, y: parseFloat(e.target.value) }))}
              />
            </label>

            <div className="crop-actions">
              <button type="button" className="admin-btn admin-btn-primary" onClick={handleSave} disabled={busy}>
                <Save size={14} /> {busy ? 'Saving…' : stagedFile ? 'Save Cropped Photo' : 'Apply & Save Crop'}
              </button>
              <button type="button" className="admin-btn" onClick={handleResetCrop} disabled={busy}>
                <RotateCcw size={14} /> Reset
              </button>
              <button type="button" className="admin-btn" onClick={() => inputRef.current?.click()} disabled={busy}>
                <RefreshCw size={14} /> Replace
              </button>
              <button type="button" className="admin-btn admin-btn-danger" onClick={handleRemove} disabled={busy}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button type="button" className="uploader-drop crop-empty-drop" onClick={() => inputRef.current?.click()}>
          <Upload size={22} />
          <span>Choose your real profile photograph</span>
          <small>JPG, PNG, or WebP up to 12 MB</small>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only-input"
        onChange={handleFilePick}
      />
    </div>
  );
}
