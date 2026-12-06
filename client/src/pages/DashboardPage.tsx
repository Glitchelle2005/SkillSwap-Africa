import { Briefcase, Compass, Settings, Sparkles, User, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { AppLayout } from '../components/Navbar';
import { SkillChip } from '../components/SkillChip';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;

  const checks = [
    Boolean(user.bio && user.bio.trim().length >= 10),
    Boolean(user.experience_level),
    user.offered_skills.length > 0,
    user.wanted_skills.length > 0,
  ];
  const completeness = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="card p-6 sm:p-8 bg-gradient-to-r from-amber-50/90 via-white to-teal-50/70">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <Avatar handle={user.handle} avatarUrl={user.avatar_url} size="lg" />
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  SkillSwap Africa Workspace
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Habari, @{user.handle}!
                </h1>
                <p className="text-sm text-slate-600 max-w-xl">
                  {user.bio || 'Complete your profile to unlock personalized peer matches and job fit scores.'}
                </p>
              </div>
            </div>

            <div className="w-full md:w-64 rounded-xl bg-white border border-slate-200 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700">Profile Completeness</span>
                <span className="text-secondary-700">{completeness}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-secondary-600 transition-all duration-300"
                  style={{ width: `${completeness}%` }}
                />
              </div>
              <div className="flex justify-between pt-1">
                <Link
                  to={`/u/${user.handle}`}
                  className="text-xs font-semibold text-primary-700 hover:underline inline-flex items-center gap-1"
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Public profile
                </Link>
                <Link
                  to="/settings/profile"
                  className="text-xs font-semibold text-slate-600 hover:underline inline-flex items-center gap-1"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit skills
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Skills Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="card p-6 space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              Skills I Offer ({user.offered_skills.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {user.offered_skills.map((s) => (
                <SkillChip key={s.id} name={s.name} variant="offered" />
              ))}
            </div>
          </section>

          <section className="card p-6 space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              Skills I Want to Learn ({user.wanted_skills.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {user.wanted_skills.map((s) => (
                <SkillChip key={s.id} name={s.name} variant="wanted" />
              ))}
            </div>
          </section>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link to="/learning-path" className="card-interactive p-5 space-y-2">
            <Compass className="h-6 w-6 text-primary-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">Career &amp; Learning Path</h3>
            <p className="text-xs text-slate-600">
              Prerequisite-ordered roadmap tailored to your wanted skills.
            </p>
          </Link>
          <Link to="/matches" className="card-interactive p-5 space-y-2">
            <Users className="h-6 w-6 text-secondary-700" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">1-to-1 Peer Matches</h3>
            <p className="text-xs text-slate-600">
              Find peers who offer what you want and want what you offer.
            </p>
          </Link>
          <Link to="/opportunities" className="card-interactive p-5 space-y-2">
            <Briefcase className="h-6 w-6 text-primary-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">Opportunities &amp; Referrals</h3>
            <p className="text-xs text-slate-600">
              Jobs, internships, scholarships, and gigs scored by your skills.
            </p>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
