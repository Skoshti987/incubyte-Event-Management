import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  QrCode,
  Camera,
  CameraOff,
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  ArrowLeft,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/formatters';

export default function AdminScannerPage() {
  const toast = useToast();
  const scannerRef = useRef(null);
  const fileInputRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [history, setHistory] = useState([]);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors on unmount
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const verifyPayload = async (tokenOrCode) => {
    if (!tokenOrCode || verifying) return;
    setVerifying(true);
    try {
      const res = await api.post('/tickets/verify', { token: tokenOrCode });
      const booking = res.data.data.booking;
      const resultObj = {
        outcome: 'success',
        message: res.data.message,
        booking,
        timestamp: new Date(),
      };
      setScanResult(resultObj);
      setHistory((prev) => [resultObj, ...prev.slice(0, 9)]);
      toast.success(res.data.message);
      setManualInput('');
    } catch (err) {
      const isDuplicate = err.message.toLowerCase().includes('already checked in');
      const resultObj = {
        outcome: isDuplicate ? 'duplicate' : 'error',
        message: err.message,
        booking: null,
        timestamp: new Date(),
      };
      setScanResult(resultObj);
      setHistory((prev) => [resultObj, ...prev.slice(0, 9)]);
      toast.error(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const startCamera = async () => {
    try {
      const html5Qr = new Html5Qrcode('qr-reader-region');
      scannerRef.current = html5Qr;
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          await stopCamera();
          await verifyPayload(decodedText);
        },
        () => {}
      );
      setCameraActive(true);
    } catch (err) {
      toast.error(
        err?.message || 'Unable to access camera. You can upload a QR image or enter a code manually.'
      );
      await stopCamera();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const html5Qr = new Html5Qrcode('qr-file-decoder');
      const decodedText = await html5Qr.scanFile(file, false);
      html5Qr.clear();
      await verifyPayload(decodedText);
    } catch {
      toast.error('Could not decode a valid QR code from that image.');
    } finally {
      e.target.value = '';
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    await verifyPayload(manualInput.trim());
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Console
          </Link>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <QrCode className="h-6 w-6 text-emerald-400" />
            QR Ticket Verification & Check-In Scanner
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Verify HMAC-signed attendee QR passes via live webcam, uploaded QR image, or manual
            booking code.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Scanner Inputs */}
        <div className="space-y-5">
          {/* Camera Scanner Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">1. Live Camera Scanner</h2>
              {cameraActive ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300"
                >
                  <CameraOff className="h-3.5 w-3.5" />
                  Stop Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Start Camera
                </button>
              )}
            </div>

            <div
              id="qr-reader-region"
              className="min-h-[240px] rounded-xl border border-dashed border-slate-700 bg-slate-950/70 flex items-center justify-center overflow-hidden"
            >
              {!cameraActive && (
                <div className="text-center p-6 text-xs text-slate-500">
                  <Camera className="mx-auto h-8 w-8 text-slate-600 mb-2" />
                  Click &ldquo;Start Camera&rdquo; to scan an attendee&rsquo;s QR code live.
                </div>
              )}
            </div>
            <div id="qr-file-decoder" className="hidden" />
          </div>

          {/* Upload QR Image */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-white">2. Upload QR Ticket Image</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload a downloaded QR PNG/JPG to verify and check in.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 shrink-0"
            >
              <Upload className="h-4 w-4 text-indigo-400" />
              Choose Image
            </button>
          </div>

          {/* Manual Entry */}
          <form
            onSubmit={handleManualSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-white">3. Manual Booking Code / QR Payload</h2>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Enter EVF-XXXXXXXX or paste QR JSON..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 font-mono text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={verifying || !manualInput.trim()}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {verifying ? 'Verifying...' : 'Verify & Check In'}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Verification Result & Recent Scans */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h2 className="text-sm font-bold text-white mb-4">Verification Result</h2>

            {!scanResult ? (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-10 text-center text-xs text-slate-500">
                Scan a QR pass or enter a booking code to see live verification details here.
              </div>
            ) : (
              <div
                className={`rounded-2xl border p-5 space-y-4 ${
                  scanResult.outcome === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/30'
                    : scanResult.outcome === 'duplicate'
                      ? 'border-amber-500/40 bg-amber-950/30'
                      : 'border-rose-500/40 bg-rose-950/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  {scanResult.outcome === 'success' ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                  ) : scanResult.outcome === 'duplicate' ? (
                    <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0" />
                  ) : (
                    <XCircle className="h-6 w-6 text-rose-400 shrink-0" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-white">{scanResult.message}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {scanResult.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                {scanResult.booking && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Attendee</span>
                      <span className="font-semibold text-white">
                        {scanResult.booking.user?.name} ({scanResult.booking.user?.email})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Event</span>
                      <span className="font-semibold text-indigo-300">
                        {scanResult.booking.event?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Event Time</span>
                      <span className="text-slate-300">
                        {formatDateTime(scanResult.booking.event?.dateTime)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Seats ({scanResult.booking.tickets})</span>
                      <span className="font-mono text-white">
                        {(scanResult.booking.seatIds || []).join(', ') || 'Auto'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-sm font-bold text-white mb-3">Recent Session Scans</h2>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500">No scans recorded in this session yet.</p>
            ) : (
              <div className="space-y-2">
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs"
                  >
                    <div className="truncate pr-3">
                      <span
                        className={`font-semibold ${
                          item.outcome === 'success'
                            ? 'text-emerald-400'
                            : item.outcome === 'duplicate'
                              ? 'text-amber-400'
                              : 'text-rose-400'
                        }`}
                      >
                        {item.outcome === 'success'
                          ? 'CHECKED IN'
                          : item.outcome === 'duplicate'
                            ? 'DUPLICATE'
                            : 'REJECTED'}
                      </span>{' '}
                      <span className="text-slate-300">— {item.message}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {item.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
