import { Sparkles } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { AppLayout } from '../components/Navbar';

export function ComingSoonModulePage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <AppLayout>
      <div className="max-w-xl mx-auto py-10">
        <EmptyState
          icon={Sparkles}
          title={title}
          description={description}
          actionLabel="Back to Dashboard"
          actionTo="/dashboard"
        />
      </div>
    </AppLayout>
  );
}
