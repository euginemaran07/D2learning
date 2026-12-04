import React from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, LogIn, Mail } from 'lucide-react';
import { loginSchema } from '@shared/schemas';
import type { UserRole } from '@shared/types/domain';
import { z } from 'zod';
import { roleHomePath, useAuth } from '../app/AuthContext';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';
import { FormField, Input, PasswordInput } from '../components/ui/FormControls';
import { useToast } from '../components/ui/Toast';
import { CONTENT_CONFIG } from '../config/content';

type LoginForm = z.infer<typeof loginSchema>;

function isAllowedNextPath(nextPath: string | null, role: UserRole): boolean {
  if (!nextPath || !nextPath.startsWith('/') || nextPath === '/login') return false;
  if (nextPath.startsWith('/admin')) return role === 'admin';
  if (nextPath.startsWith('/teacher')) return role === 'teacher';
  if (nextPath.startsWith('/student')) return role === 'student';
  if (nextPath.startsWith('/parent')) return role === 'parent';
  return true;
}

export const LoginPage: React.FC = () => {
  const { user, isLoading, login, clearPostLogoutRedirect } = useAuth();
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

  React.useEffect(() => {
    clearPostLogoutRedirect();
  }, [clearPostLogoutRedirect]);

  if (!isLoading && user) {
    const dest = isAllowedNextPath(nextParam, user.role)
      ? nextParam!
      : roleHomePath(user.role);
    return <Navigate to={dest} replace />;
  }

  const onSubmit = async (values: LoginForm) => {
    try {
      const signedInUser = await login(values.email, values.password);
      showToast(`Welcome back, ${signedInUser.name}!`);
      if (isAllowedNextPath(nextParam, signedInUser.role)) {
        navigate(nextParam!, { replace: true });
      } else {
        navigate(roleHomePath(signedInUser.role), { replace: true });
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
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 bg-transparent">
      <PageMeta
        title="Portal Login"
        description={`Sign in to your ${CONTENT_CONFIG.brandName} Admin, Teacher, Student, or Parent portal.`}
      />

      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 shadow-xl overflow-hidden">
        <div className="bg-[#063a23] text-white p-6 sm:p-7 border-b-4 border-amber-400">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-amber-400/20 text-amber-300">
            {CONTENT_CONFIG.brandShort} Portals
          </span>
          <h1 className="text-2xl font-bold mt-2">Sign in to Your Account</h1>
          <p className="text-xs text-emerald-100/85 mt-1">
            Access your Admin, Educator, Student, or Parent portal dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-7 space-y-5" noValidate>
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
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              leftIcon={<Lock className="w-4 h-4" />}
              hasError={Boolean(errors.password)}
              {...register('password')}
            />
          </FormField>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <Link
              to="/forgot-password"
              className="inline-flex items-center min-h-10 sm:min-h-0 font-semibold text-[#0c462e] dark:text-amber-300 hover:underline"
            >
              Forgot password?
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center min-h-10 sm:min-h-0 font-bold text-[#c2410c] dark:text-orange-400 hover:underline"
            >
              Create student account
            </Link>
          </div>

          <Button type="submit" variant="coral" loading={isSubmitting} className="w-full">
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Button>

          {import.meta.env.DEV && (
            <div className="pt-4 border-t border-slate-200 dark:border-emerald-900 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Development Quick Fill
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => fillDemo('admin@d2learning.in', 'ChangeMeAdmin123!')}
                  className="min-h-10 px-2 py-1.5 rounded-xl bg-[#f0faf5] dark:bg-[#082419] font-bold text-[#0c462e] dark:text-emerald-100 hover:bg-amber-400/30"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('arun.teacher@d2learning.in', 'Mentor@2026')}
                  className="min-h-10 px-2 py-1.5 rounded-xl bg-[#f0faf5] dark:bg-[#082419] font-bold text-[#0c462e] dark:text-emerald-100 hover:bg-amber-400/30"
                >
                  Teacher
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('rohan.student@d2learning.in', 'Student@2026')}
                  className="min-h-10 px-2 py-1.5 rounded-xl bg-[#f0faf5] dark:bg-[#082419] font-bold text-[#0c462e] dark:text-emerald-100 hover:bg-amber-400/30"
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('parent@d2learning.in', 'Parent@2026')}
                  className="min-h-10 px-2 py-1.5 rounded-xl bg-[#f0faf5] dark:bg-[#082419] font-bold text-[#0c462e] dark:text-emerald-100 hover:bg-amber-400/30"
                >
                  Parent
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
