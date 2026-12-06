import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  Handshake,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();

  const howItWorks = [
    {
      step: '01',
      title: 'List What You Offer & Want',
      description:
        'Share the practical skills you already know and the skills you want to master next—from React and SQL to UI/UX Design and Data Analysis.',
      icon: Sparkles,
    },
    {
      step: '02',
      title: 'Get a Prerequisite-Ordered Path',
      description:
        'Our career engine maps your skills to high-demand roles and builds a step-by-step learning path with curated free resources.',
      icon: Compass,
    },
    {
      step: '03',
      title: 'Learn Solo or Match 1-to-1',
      description:
        'Follow your path independently or swap skills inside the platform via @handles—learning from real challenges peers faced and solved.',
      icon: Handshake,
    },
    {
      step: '04',
      title: 'Unlock Vetted Opportunities & Referrals',
      description:
        'See exact job-fit scores with transparent explanations and receive direct referrals from peers you have learned with.',
      icon: Briefcase,
    },
  ];

  const impactChain = [
    { label: 'Skill Development', detail: 'Structured, prerequisite-first learning', icon: Compass },
    { label: 'Mentorship', detail: '1-to-1 peer experience & real problem-solving', icon: Users },
    { label: 'Networking', detail: 'Safe in-platform @handle connections & groups', icon: MessageSquare },
    { label: 'Career Opportunities', detail: 'Matched Africa & remote jobs, gigs & internships', icon: Briefcase },
    { label: 'Employment & Income Growth', detail: 'Peer referrals & Decent Work (UN SDG 8)', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar />

      <main id="landing-main" className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50/80 via-white to-surface-muted border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-4 py-1.5 text-xs font-bold text-primary-800">
              <Award className="h-4 w-4 text-primary-600" aria-hidden="true" />
              Aligned with UN SDG 8 — Decent Work &amp; Economic Growth
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Learning is more valuable when it comes from{' '}
              <span className="text-primary-600">people</span>, not just content.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              SkillSwap Africa pairs peer-to-peer skill exchange with prerequisite-aware learning
              paths, real-world engineering &amp; design war stories, and transparent job-fit
              matching across Africa and remote teams.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {user ? (
                <Link to="/dashboard" className="btn-primary px-6 py-3 text-base w-full sm:w-auto">
                  Go to Your Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn-primary px-6 py-3 text-base w-full sm:w-auto"
                  >
                    Start Swapping Skills
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/login"
                    className="btn-outline px-6 py-3 text-base w-full sm:w-auto"
                  >
                    Explore Demo Account
                  </Link>
                </>
              )}
            </div>

            <p className="text-xs text-slate-500 pt-1">
              100% in-platform @handle messaging &bull; Zero exposed phone numbers or emails &bull; Free forever
            </p>
          </div>
        </div>
      </section>

      {/* 4-Step How It Works */}
      <section className="py-16 sm:py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary-700">
            How SkillSwap Africa Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            From your current skills to your next career milestone
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {howItWorks.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card-interactive p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 border border-primary-100">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-extrabold text-slate-300 tracking-widest">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SDG 8 Impact Chain */}
      <section className="bg-secondary-900 text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block rounded-full bg-secondary-800 border border-secondary-700 px-3 py-1 text-xs font-semibold text-secondary-200">
              UN SDG 8 Impact Chain
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Turning peer knowledge into decent work &amp; economic resilience
            </h2>
            <p className="text-secondary-100/90 text-sm sm:text-base leading-relaxed">
              Courses teach syntax; peers teach how real problems get solved under real constraints.
              Every feature in SkillSwap Africa advances one connected chain:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {impactChain.map((node, index) => {
              const Icon = node.icon;
              return (
                <div
                  key={node.label}
                  className="rounded-xl bg-secondary-800/80 border border-secondary-700 p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-500/20 text-primary-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold text-secondary-300">0{index + 1}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">{node.label}</h3>
                  <p className="text-xs text-secondary-200 leading-relaxed">{node.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="card p-8 sm:p-10 bg-gradient-to-r from-primary-50 via-white to-secondary-50 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Ready to trade skills and unlock new roles?
            </h2>
            <p className="text-sm text-slate-600 max-w-xl">
              Create your @handle in 30 seconds or sign in with a pre-loaded demo account to test
              matching, learning paths, peer messaging, and job-fit explanations immediately.
            </p>
          </div>
          <Link to={user ? '/dashboard' : '/register'} className="btn-primary px-6 py-3 shrink-0">
            {user ? 'Open Dashboard' : 'Create Your @handle'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ArrowLeftRight className="h-4 w-4 text-primary-600" aria-hidden="true" />
            SkillSwap Africa
          </div>
          <p>Built for UN Sustainable Development Goal 8: Decent Work &amp; Economic Growth.</p>
        </div>
      </footer>
    </div>
  );
}
