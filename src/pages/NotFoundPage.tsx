import React from 'react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => (
  <div className="min-h-[65vh] flex items-center justify-center p-6">
    <PageMeta title="Page Not Found" description="The requested page could not be found." />
    <div className="max-w-md text-center space-y-4">
      <p className="text-xs font-extrabold uppercase tracking-widest text-[#c2410c] dark:text-orange-300">404</p>
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="text-sm text-slate-600 dark:text-emerald-200/80">
        The link you followed may have moved or does not exist.
      </p>
      <Link to="/" className="inline-block">
        <Button>Return Home</Button>
      </Link>
    </div>
  </div>
);
