import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { roleHomePath, useAuth } from '../app/AuthContext';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';

export const ForbiddenPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8FAFC] dark:bg-[#0B1226]">
      <PageMeta
        title="Access Restricted (403)"
        description="You do not have permission to view this portal."
      />
      <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#111c3a] border border-[#E8EDF3] dark:border-slate-700 p-8 text-center space-y-4 shadow-lg">
        <div className="w-14 h-14 rounded-2xl bg-[#F98B69]/15 text-[#F26B3A] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#F26B3A]">
          403 · Forbidden
        </p>
        <h1 className="text-2xl font-bold text-[#172347] dark:text-white">
          Portal Access Restricted
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Your account role ({user?.role ?? 'guest'}) does not have permission to open this
          area.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          {user && (
            <Link to={roleHomePath(user.role)}>
              <Button variant="navy" size="sm">
                Go to My Portal
              </Button>
            </Link>
          )}
          <Link to="/">
            <Button variant="outline" size="sm">
              Public Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
