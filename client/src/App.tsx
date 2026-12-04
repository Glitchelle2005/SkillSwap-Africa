import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';

function ScaffoldHome() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="card max-w-xl w-full p-8 text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3.5 py-1 text-xs font-semibold text-primary-700 border border-primary-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          UN SDG 8 — Decent Work &amp; Economic Growth
        </div>
        <div className="flex items-center justify-center gap-2 text-2xl font-extrabold text-slate-900">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
            <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
          </span>
          SkillSwap Africa
        </div>
        <p className="text-slate-600 text-sm leading-relaxed">
          &ldquo;Learning is more valuable when it comes from people, not just content.&rdquo;
        </p>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<ScaffoldHome />} />
    </Routes>
  );
}
