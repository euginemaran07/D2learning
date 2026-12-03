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
import { FormField, Input } from '../components/ui/FormControls';
import { useToast } from '../components/ui/Toast';

export type LoginRole = 'admin' | 'student' | 'mentor';

export interface LoginPageProps {
  role?: LoginRole;
}

type LoginForm = z.infer<typeof loginSchema>;

interface RoleConfig {
  expectedRole: UserRole;
  badge: string;
  badgeClassName: string;
  heading: string;
  subtitle: string;
  metaTitle: string;
  metaDescription: string;
  placeholderEmail: string;
  noIndex?: boolean;
}

const ROLE_CONFIG: Record<LoginRole, RoleConfig> = {
  admin: {
    expectedRole: 'admin',
    badge: 'Admin Portal',
    badgeClassName: 'bg-orange-500/20 border border-orange-400/40 text-orange-200',
    heading: 'Admin Login',
    subtitle:
      'Sign in with an administrator account to manage courses, cohorts, faculty, and academy operations.',
    metaTitle: 'Admin Login',
    metaDescription: 'Administrator sign-in for D2 Learning Root Academy.',
    placeholderEmail: 'admin@d2learning.in',
    noIndex: true,
  },
  student: {
    expectedRole: 'student',
    badge: 'Student Portal',
    badgeClassName: 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200',
    heading: 'Student Login',
    subtitle:
      'Sign in to access your enrolled courses, assignments, mentorship sessions, and progress.',
    metaTitle: 'Student Login',
    metaDescription: 'Student sign-in for D2 Learning Root Academy.',
    placeholderEmail: 'student@d2learning.in',
  },
  mentor: {
    expectedRole: 'teacher',
    badge: 'Mentor Portal',
    badgeClassName: 'bg-amber-400/20 border border-amber-300/40 text-amber-200',
    heading: 'Mentor Login',
    subtitle:
      'Sign in with a mentor account to lead cohorts, review student submissions, and manage sessions.',
    metaTitle: 'Mentor Login',
    metaDescription: 'Mentor sign-in for D2 Learning Root Academy.',
    placeholderEmail: 'mentor@d2learning.in',
    noIndex: true,
  },
};

function isAllowedNextPath(nextPath: string | null, role: UserRole): boolean {
  if (!nextPath || !nextPath.startsWith('/')) return false;
  if (
    nextPath === '/login' ||
    nextPath === '/admin' ||
    nextPath === '/student' ||
    nextPath === '/mentor'
  ) {
    return false;
  }
  if (nextPath.startsWith('/admin/dashboard')) return role === 'admin';
  if (nextPath.startsWith('/mentor/dashboard') || nextPath.startsWith('/teacher')) {
    return role === 'teacher';
  }
  if (nextPath.startsWith('/student/dashboard')) return role === 'student';
  return true;
}

export const LoginPage: React.FC<LoginPageProps> = ({ role }) => {
  const { user, isLoading, login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get('next');
  const [isVerifyingRole, setIsVerifyingRole] = React.useState(false);

  const roleConfig = role ? ROLE_CONFIG[role] : null;
  const showStudentSignup = !role || role === 'student';

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  React.useEffect(() => {
    clearErrors();
  }, [role, clearErrors]);

  if (role && !isLoading && user && !isVerifyingRole && !isSubmitting) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  const onSubmit = async (values: LoginForm) => {
    if (roleConfig) setIsVerifyingRole(true);
    try {
      const signedInUser = await login(values.email, values.password);
      if (roleConfig && signedInUser.role !== roleConfig.expectedRole) {
        await logout();
        setIsVerifyingRole(false);
        setError('root', {
          message: `This account is not authorised for the ${role} portal.`,
        });
        return;
      }

      showToast(`Welcome back, ${signedInUser.name}!`);
      if (isAllowedNextPath(nextParam, signedInUser.role)) {
        navigate(nextParam!, { replace: true });
      } else {
        navigate(roleHomePath(signedInUser.role), { replace: true });
      }
    } catch (err) {
      setIsVerifyingRole(false);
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
        title={roleConfig ? roleConfig.metaTitle : 'Sign In'}
        description={
          roleConfig
            ? roleConfig.metaDescription
            : 'Sign in to your D2 Learning Root Academy student, mentor, or admin portal.'
        }
        noIndex={Boolean(roleConfig?.noIndex)}
      />

      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 shadow-xl overflow-hidden">
        <div className="bg-[#063a23] text-white p-5 sm:p-7">
          {roleConfig ? (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-widest ${roleConfig.badgeClassName}`}
            >
              {roleConfig.badge}
            </span>
          ) : (
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              Role Portals
            </p>
          )}
          <h1 className="font-display text-2xl font-bold mt-2">
            {roleConfig ? roleConfig.heading : 'Sign in to D2 Learning'}
          </h1>
          <p className="text-sm sm:text-xs text-emerald-100/85 mt-1">
            {roleConfig
              ? roleConfig.subtitle
              : 'Access your courses, assignments, mentorship, or academy management tools.'}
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
                placeholder={roleConfig ? roleConfig.placeholderEmail : 'you@d2learning.in'}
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
            {showStudentSignup && (
              <Link
                to="/register"
                className="inline-flex items-center min-h-11 sm:min-h-0 font-semibold text-[#c2410c] dark:text-orange-300 hover:underline"
              >
                Create student account
              </Link>
            )}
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
              <div
                className={
                  role ? 'grid grid-cols-1 gap-2 text-xs' : 'grid grid-cols-3 gap-2 text-xs'
                }
              >
                {(!role || role === 'admin') && (
                  <button
                    type="button"
                    onClick={() => fillDemo('admin@d2learning.in', 'ChangeMeAdmin123!')}
                    className="min-h-11 sm:min-h-9 px-2 py-2 rounded-lg bg-slate-100 dark:bg-emerald-950 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900"
                  >
                    Admin
                  </button>
                )}
                {(!role || role === 'mentor') && (
                  <button
                    type="button"
                    onClick={() => fillDemo('arun.teacher@d2learning.in', 'Teacher123!')}
                    className="min-h-11 sm:min-h-9 px-2 py-2 rounded-lg bg-slate-100 dark:bg-emerald-950 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900"
                  >
                    Mentor
                  </button>
                )}
                {(!role || role === 'student') && (
                  <button
                    type="button"
                    onClick={() => fillDemo('rohan.student@d2learning.in', 'Student123!')}
                    className="min-h-11 sm:min-h-9 px-2 py-2 rounded-lg bg-slate-100 dark:bg-emerald-950 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900"
                  >
                    Student
                  </button>
                )}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
