import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, LogIn, Mail } from 'lucide-react';
import { loginSchema } from '@shared/schemas';
import type { UserRole } from '@shared/types/domain';
import { z } from 'zod';
import { roleHomePath, useAuth } from '../app/AuthContext';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';
import { FormField, Input } from '../components/ui/FormControls';
import { useToast } from '../components/ui/Toast';

type LoginForm = z.infer<typeof loginSchema>;

function isAllowedNextPath(nextPath: string | null, role: UserRole): boolean {
  if (!nextPath || !nextPath.startsWith('/')) return false;
  if (nextPath.startsWith('/admin')) return role === 'admin';
  if (nextPath.startsWith('/teacher')) return role === 'teacher' || role === 'admin';
  if (nextPath.startsWith('/student')) return role === 'student';
  return true;
}

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get('next');

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      const user = await login(values.email, values.password);
      showToast(`Welcome back, ${user.name}!`);
      if (isAllowedNextPath(nextParam, user.role)) {
        navigate(nextParam!, { replace: true });
      } else {
        navigate(roleHomePath(user.role), { replace: true });
      }
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Invalid email or password',
      });
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 leaf-pattern-bg">
      <PageMeta
        title="Sign In"
        description="Sign in to your D2 Learning Root Academy student, teacher, or admin portal."
      />

      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 shadow-xl overflow-hidden">
        <div className="bg-[#063a23] text-white p-5 sm:p-7">
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
            Role Portals
          </p>
          <h1 className="font-display text-2xl font-bold mt-1">Sign in to D2 Learning</h1>
          <p className="text-sm sm:text-xs text-emerald-100/85 mt-1">
            Access your courses, assignments, mentorship, or academy management tools.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 sm:p-7 space-y-5" noValidate>
          {errors.root?.message && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-xs font-semibold text-red-800 dark:text-red-200"
            >
              {errors.root.message}
            </div>
          )}

          <FormField
            label="Email Address"
            htmlFor="login-email"
            required
            error={errors.email?.message}
          >
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@d2learning.in"
                className="pl-10"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
            </div>
          </FormField>

          <FormField
            label="Password"
            htmlFor="login-password"
            required
            error={errors.password?.message}
          >
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                className="pl-10"
                hasError={Boolean(errors.password)}
                {...register('password')}
              />
            </div>
          </FormField>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              to="/forgot-password"
              className="inline-flex items-center min-h-11 sm:min-h-0 font-semibold text-[#063a23] dark:text-emerald-300 hover:underline"
            >
              Forgot password?
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center min-h-11 sm:min-h-0 font-semibold text-[#c2410c] dark:text-orange-300 hover:underline"
            >
              Create student account
            </Link>
          </div>

          <Button type="submit" variant="accent" loading={isSubmitting} className="w-full">
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Button>

          {import.meta.env.DEV && (
            <div className="pt-4 border-t border-slate-100 dark:border-emerald-900 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                Development Quick Fill
              </p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => fillDemo('admin@d2learning.in', 'ChangeMeAdmin123!')}
                  className="min-h-11 sm:min-h-9 px-2 py-2 rounded-lg bg-slate-100 dark:bg-emerald-950 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('arun.teacher@d2learning.in', 'Teacher123!')}
                  className="min-h-11 sm:min-h-9 px-2 py-2 rounded-lg bg-slate-100 dark:bg-emerald-950 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900"
                >
                  Teacher
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('rohan.student@d2learning.in', 'Student123!')}
                  className="min-h-11 sm:min-h-9 px-2 py-2 rounded-lg bg-slate-100 dark:bg-emerald-950 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900"
                >
                  Student
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
