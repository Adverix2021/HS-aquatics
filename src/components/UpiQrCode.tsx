import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, Smartphone, Check } from 'lucide-react';

interface UpiQrCodeProps {
  upiUrl: string;
  amount: number;
  upiId?: string;
  size?: number;
}

export const UpiQrCode: React.FC<UpiQrCodeProps> = ({
  upiUrl,
  amount,
  upiId = 'umairansari1609-1@okaxis',
  size = 200
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="flex flex-col items-center justify-center p-5 bg-white border border-slate-200 rounded-2xl shadow-sm text-center">
      <div className="flex items-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-100 mb-3">
        <QrCode className="w-3.5 h-3.5" />
        <span>Scan QR with any UPI App</span>
      </div>

      {/* QR Code Frame */}
      <div className="p-3.5 bg-white rounded-2xl border-2 border-teal-500/20 shadow-md relative group hover:border-teal-500/50 transition-all">
        <QRCodeCanvas
          value={upiUrl}
          size={size}
          level="H"
          includeMargin={true}
          aria-label="UPI Payment QR Code"
        />
        <div className="mt-2 text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest text-center">
          HS AQUATICS • ₹{amount.toLocaleString('en-IN')}
        </div>
      </div>

      {/* UPI ID & One-click Copy */}
      <div className="mt-4 w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between text-xs">
        <div className="text-left overflow-hidden mr-2">
          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">
            Merchant VPA / UPI ID
          </span>
          <span className="font-mono font-bold text-slate-800 truncate block text-[11px]">
            {upiId}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
            copied
              ? 'bg-emerald-600 text-white'
              : 'bg-teal-600 hover:bg-teal-700 text-white shadow-xs'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" />
              <span>Copied!</span>
            </>
          ) : (
            <span>Copy VPA</span>
          )}
        </button>
      </div>

      <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
        <Smartphone className="w-3 h-3 text-teal-600" />
        <span>Compatible with Google Pay, PhonePe, Paytm, BHIM & Cred</span>
      </p>
    </div>
  );
};

export default UpiQrCode;
