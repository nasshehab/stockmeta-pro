// components/GuideModal.tsx
'use client';

import { useTranslation } from '@/lib/useTranslation';

interface Props { onClose: () => void; }

const STEPS_EN = [
  {
    title: 'Option A — OpenAI (GPT-4o Vision)',
    steps: [
      {
        n: '1',
        title: 'Visit OpenAI Platform',
        body: 'Go to platform.openai.com/api-keys and sign in or create a free account.',
        code: 'https://platform.openai.com/api-keys',
      },
      {
        n: '2',
        title: 'Create a secret key',
        body: 'Click "Create new secret key", give it a name (e.g. StockMeta Pro), then copy it immediately — it won\'t be shown again.',
        code: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      },
      {
        n: '3',
        title: 'Add billing credits',
        body: 'Go to Billing → Add payment method. Add $5–$10 credits. GPT-4o vision costs ~$0.01–$0.05 per image.',
        code: null,
      },
      {
        n: '4',
        title: 'Paste key in StockMeta Pro',
        body: 'Select "OpenAI (GPT-4o)" as provider, paste your key in the sidebar, then upload images and click Generate All.',
        code: null,
      },
    ],
  },
  {
    title: 'Option B — Google Gemini 2.0 Flash',
    steps: [
      {
        n: '1',
        title: 'Visit Google AI Studio',
        body: 'Go to aistudio.google.com/apikey. Sign in with your Google account.',
        code: 'https://aistudio.google.com/apikey',
      },
      {
        n: '2',
        title: 'Create API Key',
        body: 'Click "Create API Key", choose a Google Cloud project (or create one), then copy the key.',
        code: 'AIzaxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      },
      {
        n: '3',
        title: 'Paste key in StockMeta Pro',
        body: 'Select "Google Gemini" as provider, paste your key, upload images and click Generate All. Gemini 2.0 Flash has a free tier.',
        code: null,
      },
    ],
  },
];

const STEPS_BN = [
  {
    title: 'বিকল্প A — OpenAI (GPT-4o Vision)',
    steps: [
      {
        n: '১',
        title: 'OpenAI প্ল্যাটফর্মে যান',
        body: 'platform.openai.com/api-keys এ যান এবং সাইন ইন করুন বা বিনামূল্যে অ্যাকাউন্ট তৈরি করুন।',
        code: 'https://platform.openai.com/api-keys',
      },
      {
        n: '২',
        title: 'সিক্রেট কী তৈরি করুন',
        body: '"Create new secret key" ক্লিক করুন, নাম দিন (যেমন StockMeta Pro), এবং সাথে সাথে কপি করুন — পরে আর দেখা যাবে না।',
        code: 'sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      },
      {
        n: '৩',
        title: 'বিলিং ক্রেডিট যোগ করুন',
        body: 'Billing → Add payment method এ যান। $৫–$১০ ক্রেডিট যোগ করুন। প্রতি ছবিতে GPT-4o এর খরচ প্রায় $০.০১–$০.০৫।',
        code: null,
      },
      {
        n: '৪',
        title: 'StockMeta Pro তে কী পেস্ট করুন',
        body: '"OpenAI (GPT-4o)" প্রদানকারী নির্বাচন করুন, সাইডবারে কী পেস্ট করুন, তারপর ছবি আপলোড করে Generate All ক্লিক করুন।',
        code: null,
      },
    ],
  },
  {
    title: 'বিকল্প B — Google Gemini 2.0 Flash',
    steps: [
      {
        n: '১',
        title: 'Google AI Studio তে যান',
        body: 'aistudio.google.com/apikey তে যান। আপনার Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।',
        code: 'https://aistudio.google.com/apikey',
      },
      {
        n: '২',
        title: 'API কী তৈরি করুন',
        body: '"Create API Key" ক্লিক করুন, একটি Google Cloud প্রজেক্ট নির্বাচন করুন (বা নতুন তৈরি করুন), তারপর কী কপি করুন।',
        code: 'AIzaxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      },
      {
        n: '৩',
        title: 'StockMeta Pro তে কী পেস্ট করুন',
        body: '"Google Gemini" প্রদানকারী নির্বাচন করুন, কী পেস্ট করুন, ছবি আপলোড করুন এবং Generate All ক্লিক করুন। Gemini 2.0 Flash এর বিনামূল্যে টায়ার আছে।',
        code: null,
      },
    ],
  },
];

export function GuideModal({ onClose }: Props) {
  const { t, lang } = useTranslation();
  const sections = lang === 'bn' ? STEPS_BN : STEPS_EN;
  const isBn = lang === 'bn';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-[var(--surface)] border border-[var(--border2)] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-[var(--surface)] border-b border-[var(--border)] px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h2 className={`text-base font-extrabold flex items-center gap-2 ${isBn ? 'font-[var(--font-bengali)]' : ''}`}>
            📖 {t('guideTitle')}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text3)] hover:bg-[var(--bg3)] transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-5">
          {/* Security note */}
          <div className="bg-[var(--accent-bg)] border border-[var(--accent-border)] rounded-xl p-3 mb-6 text-xs text-[var(--accent)] flex items-start gap-2">
            <span className="text-base leading-none">🔒</span>
            <span className={isBn ? 'font-[var(--font-bengali)]' : ''}>
              {isBn
                ? 'আপনার API কী শুধুমাত্র আপনার ব্রাউজার সেশনে (sessionStorage) রাখা হয়। কোনো সার্ভারে স্থায়ীভাবে সংরক্ষিত হয় না।'
                : 'Your API key is stored only in browser sessionStorage for this tab. It is never permanently saved on any server.'
              }
            </span>
          </div>

          {sections.map((section, si) => (
            <div key={si} className="mb-8">
              <h3 className={`text-sm font-extrabold text-[var(--text)] mb-4 pb-2 border-b border-[var(--border)] ${isBn ? 'font-[var(--font-bengali)]' : ''}`}>
                {section.title}
              </h3>
              <div className="flex flex-col gap-4">
                {section.steps.map((step, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-[var(--accent)] text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {step.n}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-bold text-[var(--text)] mb-1 ${isBn ? 'font-[var(--font-bengali)]' : ''}`}>
                        {step.title}
                      </p>
                      <p className={`text-xs text-[var(--text2)] leading-relaxed ${isBn ? 'font-[var(--font-bengali)]' : ''}`}>
                        {step.body}
                      </p>
                      {step.code && (
                        <div className="mt-2 px-3 py-2 bg-[var(--bg3)] border border-[var(--border)] rounded-lg font-mono text-[11px] text-[var(--accent)] break-all">
                          {step.code}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Cost estimate */}
          <div className="bg-[var(--bg3)] border border-[var(--border)] rounded-xl p-4 text-xs text-[var(--text2)]">
            <p className={`font-bold text-[var(--text)] mb-2 ${isBn ? 'font-[var(--font-bengali)]' : ''}`}>
              {isBn ? '💰 আনুমানিক খরচ' : '💰 Estimated Cost'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['OpenAI GPT-4o (vision)', '$0.01–0.05 / image'],
                ['OpenAI GPT-4o (text/vector)', '$0.001–0.005 / file'],
                ['Gemini 2.0 Flash', 'Free tier available'],
                ['100 images (OpenAI)', '~$1–5 total'],
              ].map(([label, cost]) => (
                <div key={label} className="flex justify-between gap-2 bg-[var(--surface)] rounded-lg px-3 py-2">
                  <span className="text-[var(--text2)]">{label}</span>
                  <span className="font-bold text-[var(--accent)] whitespace-nowrap">{cost}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-[var(--surface)] border-t border-[var(--border)] px-6 py-4 flex justify-end rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
