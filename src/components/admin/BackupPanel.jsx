import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  HardDrive,
  RotateCcw,
  Upload,
  Database,
} from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import {
  buildBackup,
  importBackup,
  clearAllData,
} from '../../lib/localStore';
import { formatDateTime } from '../../utils/format';
import { ConfirmDialog } from '../common/ConfirmDialog';

export function BackupPanel({ onDataChanged }) {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    priceHistory: 0,
    exportedAt: null,
  });
  const [importText, setImportText] = useState('');
  const [fileName, setFileName] = useState('');
  const [mode, setMode] = useState('replace');
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const refreshStats = useCallback(async () => {
    try {
      const backup = await buildBackup();
      setStats({
        products: backup.products.length,
        categories: backup.categories.length,
        priceHistory: backup.priceHistory.length,
        exportedAt: backup.exportedAt,
      });
    } catch {
      /* ignore stats errors */
    }
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const serialize = async () => {
    const backup = await buildBackup();
    return { json: JSON.stringify(backup, null, 2), backup };
  };

  const handleDownload = async () => {
    setBusy(true);
    try {
      const { json } = await serialize();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const stamp = new Date().toISOString().slice(0, 10);
      const link = document.createElement('a');
      link.href = url;
      link.download = `vilma-store-backup-${stamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Backup file downloaded.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not create backup file.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    setBusy(true);
    try {
      const { json } = await serialize();
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(json);
      } else {
        const area = document.createElement('textarea');
        area.value = json;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast('All store data copied. Paste it on your other device.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not copy data.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setImportText(text);
      setFileName(file.name);
      showToast(`Loaded "${file.name}". Click Import to apply.`, 'info');
    } catch {
      showToast('Could not read that file.', 'error');
    } finally {
      event.target.value = '';
    }
  };

  const handleImport = async () => {
    if (!importText.trim()) {
      showToast('Paste a backup or choose a file first.', 'error');
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(importText);
    } catch {
      showToast('That is not valid JSON. Check the pasted text or file.', 'error');
      return;
    }

    setBusy(true);
    try {
      const result = await importBackup(parsed, mode);
      showToast(
        `Imported ${result.products} products and ${result.categories} categories.`,
        'success'
      );
      setImportText('');
      setFileName('');
      await refreshStats();
      await onDataChanged?.();
    } catch (err) {
      showToast(err.message || 'Could not import that backup.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleClear = async () => {
      setClearing(true);
    try {
      await clearAllData();
      showToast('All data cleared. Default catalog restored.', 'info');
      setConfirmClear(false);
      await refreshStats();
      await onDataChanged?.();
    } catch (err) {
      showToast(err.message || 'Could not clear data.', 'error');
    } finally {
      setClearing(false);
    }
  };

  const summary = [
    { label: 'Products', value: stats.products },
    { label: 'Categories', value: stats.categories },
    { label: 'Price History', value: stats.priceHistory },
  ];

  return (
    <div className="space-y-5">
      {/* Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <HardDrive className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Backup &amp; Transfer
              </h2>
              <p className="text-xs text-slate-500">
                Your data is stored only on this device. Download a backup or copy it to
                move everything to another phone or computer.
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-400 sm:text-right">
            {stats.exportedAt ? `Saved ${formatDateTime(stats.exportedAt)}` : '—'}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {summary.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-[#F8FAFC] px-3 py-3 text-center"
            >
              <p className="text-2xl font-extrabold text-[#0F172A]">{item.value}</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            Download Backup File
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={busy}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors disabled:opacity-60"
          >
            <Copy className="h-4 w-4 text-[#2563EB]" />
            Copy Data
          </button>
        </div>
      </div>

      {/* Import */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Restore on This Device</h2>
            <p className="text-xs text-slate-500">
              Choose a backup file or paste copied data, then import it.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-[#EFF6FF] px-4 py-2.5 text-sm font-semibold text-[#2563EB] hover:bg-blue-100 transition-colors"
            >
              <Upload className="h-4 w-4" />
              Choose Backup File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="sr-only"
            />
            {fileName && (
              <span className="inline-flex items-center gap-1.5 self-center text-xs font-medium text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                {fileName}
              </span>
            )}
          </div>

          <div className="relative">
            <ClipboardPaste className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <textarea
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                setFileName('');
              }}
              rows={5}
              placeholder="...or paste copied Vilma Store data here"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-9 pr-3 py-3 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Mode
              </span>
              <label className="inline-flex items-center gap-1.5 text-slate-700">
                <input
                  type="radio"
                  name="import-mode"
                  value="replace"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                  className="text-[#2563EB] focus:ring-[#2563EB]"
                />
                Replace everything
              </label>
              <label className="inline-flex items-center gap-1.5 text-slate-700">
                <input
                  type="radio"
                  name="import-mode"
                  value="merge"
                  checked={mode === 'merge'}
                  onChange={() => setMode('merge')}
                  className="text-[#2563EB] focus:ring-[#2563EB]"
                />
                Merge with current
              </label>
            </div>

            <button
              type="button"
              onClick={handleImport}
              disabled={busy || !importText.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Database className="h-4 w-4" />
              Import Data
            </button>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-red-200 bg-red-50/40 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Clear All Data</h2>
            <p className="text-xs text-slate-500">
              Removes all products and price history on this device and restores the
              default sari-sari store catalog. Download a backup first.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Clear Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear All Data"
        message="This permanently deletes all products and price history stored on this device. This cannot be undone. Have you downloaded a backup?"
        confirmLabel="Yes, Clear Everything"
        loading={clearing}
        onConfirm={handleClear}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
