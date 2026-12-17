import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';
import { useApp } from '../context/AppContext';

/**
 * Compresses dropped/selected image files into a compact Data URL
 * so uploads persist cleanly in localStorage without hitting storage quota.
 */
function readAndCompressImage(file, maxDimension = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== 'string') {
        reject(new Error('Unsupported file format.'));
        return;
      }

      // Skip canvas re-encoding for SVGs
      if (file.type === 'image/svg+xml') {
        resolve(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const { width, height } = img;
        if (!width || !height) {
          resolve(rawDataUrl);
          return;
        }

        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function AdminImageDropzone({
  label = 'Image',
  value,
  onChange,
  presets = [],
  compact = false
}) {
  const { adminUser } = useApp();
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please drop or select an image file (JPG, PNG, WebP).');
      return;
    }
    if (!adminUser?.branch) {
      setError('Sign in with a verified branch admin account before uploading images.');
      return;
    }
    setError('');
    setIsProcessing(true);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `uploads/${adminUser.branch}/${Date.now()}-${safeName}`);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      setFileName(file.name);
      onChange(downloadUrl);
    } catch {
      try {
        const dataUrl = await readAndCompressImage(file);
        setFileName(file.name);
        onChange(dataUrl);
      } catch (err) {
        setError(err?.message || 'Failed to upload image.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const isUploadedData = typeof value === 'string' && value.startsWith('data:');

  return (
    <div className={`admin-dropzone-field ${compact ? 'is-compact' : ''}`}>
      {label && <label className="admin-dropzone-label">{label}</label>}

      <div
        className={`admin-dropzone-box ${isDragging ? 'is-dragging' : ''} ${compact ? 'is-compact' : ''}`}
        role="button"
        tabIndex={0}
        aria-label={`Upload ${label}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          style={{ display: 'none' }}
        />

        <div className="admin-dropzone-preview">
          {value ? (
            <img src={value} alt={label} />
          ) : (
            <ImageIcon size={22} color="var(--text-muted)" />
          )}
        </div>

        <div className="admin-dropzone-copy">
          <div className="admin-dropzone-title">
            <UploadCloud size={15} />
            <span>
              {isProcessing
                ? 'Optimizing image...'
                : isDragging
                  ? 'Drop image here to upload'
                  : 'Drag & drop image here, or click to browse'}
            </span>
          </div>
          <div className="admin-dropzone-sub">
            {fileName ? (
              <span className="admin-dropzone-status">
                <CheckCircle2 size={12} /> {fileName}
              </span>
            ) : isUploadedData ? (
              <span className="admin-dropzone-status">
                <CheckCircle2 size={12} /> Custom uploaded image
              </span>
            ) : (
              <span>Supports JPG, PNG, WebP (auto-optimized)</span>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="admin-dropzone-error" role="alert">
          <AlertCircle size={13} /> {error}
        </div>
      )}
    </div>
  );
}
