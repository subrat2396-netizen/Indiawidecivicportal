import React, { useState } from 'react';
import { Clock, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { escalationService } from '@/services/escalationService';
import { Button } from '@/components/common/Button';

interface RequestExtensionModalProps {
  isOpen: boolean;
  onClose: () => void;
  problemId: string;
  ticketNumber: string;
  onSuccess?: () => void;
}

export const RequestExtensionModal: React.FC<RequestExtensionModalProps> = ({
  isOpen,
  onClose,
  problemId,
  ticketNumber,
  onSuccess,
}) => {
  const [hours, setHours] = useState<number>(24);
  const [reason, setReason] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a detailed reason for requesting additional SLA time.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await escalationService.requestExtension(problemId, hours, reason.trim());
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
        setSuccess(false);
        setReason('');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to submit extension request');
    } finally {
      setLoading(false);
    }
  };

  const quickReasons = [
    'Specialized replacement parts awaiting procurement',
    'Excavation required due to underground utility obstruction',
    'Heavy rain or waterlogging impedes safe electrical/asphalt work',
    'Property owner / local access permission pending',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Request SLA Extension
            </h3>
            <p className="text-xs text-slate-500">Ticket #{ticketNumber}</p>
          </div>
        </div>

        {success ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-sm font-semibold">
              Extension request submitted! Your supervisor has been notified for authorization.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Requested Extra Time (Hours)
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2">
                {[12, 24, 48, 72].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setHours(opt)}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      hours === opt
                        ? 'border-civic-600 bg-civic-50 text-civic-700 dark:bg-civic-950 dark:text-civic-300'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    +{opt}h
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="1"
                max="168"
                value={hours}
                onChange={(e) => setHours(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Reason for Delay & Additional Time
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why the current SLA cannot be met..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-civic-500 focus:outline-hidden"
              />

              <div className="mt-2">
                <span className="text-[11px] text-slate-400 font-medium">Quick suggestions:</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {quickReasons.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setReason(qr)}
                      className="text-[10px] px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 text-left transition-colors"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={loading}>
                Submit Request
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
