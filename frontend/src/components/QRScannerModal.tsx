import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useAuth } from '../context/AuthContext';
import { X, Camera, CheckCircle2, AlertCircle } from 'lucide-react';

interface QRScannerModalProps {
  eventId?: number;
  eventTitle?: string;
  onClose: () => void;
  onScanSuccess?: (scannedCode: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  eventId,
  eventTitle,
  onClose,
}) => {
  const { token } = useAuth();
  const [manualCode, setManualCode] = useState('');
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    attendeeName?: string;
    registrationCode?: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initialize HTML5 QR Code Scanner
    const scanner = new Html5QrcodeScanner(
      'qr-reader-container',
      { fps: 10, qrbox: { width: 220, height: 220 } },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        // Scanned QR text
        handleCheckin(decodedText);
      },
      () => {
        // Normal scanning frame noise
      }
    );

    scannerRef.current = scanner;

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.warn);
      }
    };
  }, []);

  const handleCheckin = async (codeToVerify: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setScanResult(null);

    try {
      const res = await fetch('/api/attendance/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          registrationCode: codeToVerify.trim(),
          eventId,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setScanResult({
          success: true,
          message: data.message,
          attendeeName: data.attendeeName,
          registrationCode: data.registrationCode,
        });
      } else {
        setScanResult({
          success: false,
          message: data.error || 'Attendance check-in failed.',
        });
      }
    } catch (err) {
      setScanResult({
        success: false,
        message: 'Network error verifying QR code.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      handleCheckin(manualCode.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="font-extrabold text-base">QR Attendance Check-in</h3>
              {eventTitle && <p className="text-xs text-teal-200 truncate">{eventTitle}</p>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Result Alert */}
          {scanResult && (
            <div
              className={`p-4 rounded-2xl border text-sm space-y-1 ${
                scanResult.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-black">
                {scanResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                )}
                <span>{scanResult.message}</span>
              </div>
              {scanResult.attendeeName && (
                <p className="text-xs font-bold text-slate-700 pl-7">
                  Participant: {scanResult.attendeeName} ({scanResult.registrationCode})
                </p>
              )}
            </div>
          )}

          {/* QR Camera Reader Container */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Position QR Code in Camera Frame:
            </span>
            <div
              id="qr-reader-container"
              className="overflow-hidden rounded-2xl border-2 border-teal-500 shadow-inner"
            />
          </div>

          {/* Manual Entry Fallback */}
          <form onSubmit={handleManualSubmit} className="pt-2 space-y-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500 uppercase">
              Or Enter Registration Code Manually:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. AS-REG-2026-123456"
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500 uppercase"
              />
              <button
                type="submit"
                disabled={isProcessing}
                className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {isProcessing ? 'Verifying...' : 'Check-in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
