import { X, QrCode, ShieldCheck } from 'lucide-react';

interface QRCodeModalProps {
  registrationCode: string;
  qrDataUrl: string;
  eventTitle: string;
  onClose: () => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  registrationCode,
  qrDataUrl,
  eventTitle,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden text-center p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-teal-700" />
            <h3 className="font-extrabold text-base text-teal-950">Camp Check-in QR</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:bg-slate-100 text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1">
          <p className="font-black text-sm text-slate-900 line-clamp-1">{eventTitle}</p>
          <p className="text-xs text-slate-500">Show this QR code at the camp reception counter</p>
        </div>

        <div className="bg-teal-50 border-2 border-dashed border-teal-300 p-4 rounded-2xl flex flex-col items-center gap-2">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR Code for ${registrationCode}`}
              className="w-48 h-48 rounded-xl shadow-xs"
            />
          ) : (
            <div className="w-48 h-48 bg-slate-200 rounded-xl flex items-center justify-center text-xs text-slate-500">
              Generating QR Code...
            </div>
          )}
          <span className="font-mono font-black text-sm text-teal-950 tracking-wider">
            {registrationCode}
          </span>
        </div>

        <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-950 text-[11px] font-medium flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
          <span>Contains only secure registration token. Zero sensitive health data stored inside QR.</span>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-teal-700 hover:bg-teal-800 text-white font-extrabold py-2.5 rounded-xl transition-colors text-sm"
        >
          Close QR View
        </button>
      </div>
    </div>
  );
};
