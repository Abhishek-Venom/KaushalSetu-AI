import React from 'react';
import { RefreshCw, ShieldCheck, AlertCircle } from 'lucide-react';

interface CaptchaFieldProps {
  id?: string;
  captchaId: string;
  imageUrl: string;
  answer: string;
  onAnswerChange: (value: string) => void;
  onRefresh: () => void;
  loading?: boolean;
  error?: string;
}

export const CaptchaField: React.FC<CaptchaFieldProps> = ({
  id = 'captcha-input',
  captchaId,
  imageUrl,
  answer,
  onAnswerChange,
  onRefresh,
  loading = false,
  error,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label htmlFor={id} className="font-semibold text-slate-700 flex items-center gap-1.5 text-xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>
            Security CAPTCHA <span className="text-rose-500">*</span>
          </span>
        </label>
        <span className="text-[10px] text-slate-400">Case-insensitive · 5 chars</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex items-center gap-1.5 bg-[#0B2620] p-1 rounded-lg border border-[#1E5045] shrink-0">
          {imageUrl && captchaId && !loading ? (
            <img
              src={imageUrl}
              alt="CAPTCHA challenge characters"
              className="h-[42px] w-[144px] rounded object-contain select-none"
              data-testid="captcha-image"
            />
          ) : (
            <div className="h-[42px] w-[144px] rounded flex items-center justify-center text-[11px] text-amber-300 font-mono">
              Loading...
            </div>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh CAPTCHA"
            aria-label="Refresh CAPTCHA"
            className="p-2 rounded-md bg-[#12372F] hover:bg-[#194A3F] text-amber-300 hover:text-amber-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <input
          id={id}
          type="text"
          autoComplete="off"
          spellCheck={false}
          maxLength={6}
          required
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value.toUpperCase())}
          placeholder="Enter code"
          aria-invalid={Boolean(error)}
          className={`flex-1 min-w-0 px-3 py-2.5 bg-slate-50 border rounded-lg font-mono tracking-widest uppercase text-sm text-slate-900 focus:bg-white outline-none ${
            error ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-emerald-700'
          }`}
        />
      </div>

      {error && (
        <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1" role="alert">
          <AlertCircle className="w-3 h-3 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
