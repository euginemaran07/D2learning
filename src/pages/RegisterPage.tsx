import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { registerSchema } from '@shared/schemas';
import { z } from 'zod';
import { useAuth } from '../app/AuthContext';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';
import { FormField, Input, PasswordInput, Select } from '../components/ui/FormControls';
import { useToast } from '../components/ui/Toast';

type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { register: signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      track: 'Full-Stack Software Engineering',
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    try {
      const user = await signup(values);
      showToast(`Welcome to Root Academy, ${user.name}!`);
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to register account',
      });
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 leaf-pattern-bg">
      <PageMeta
        title="Student Sign Up"
        description="Create your D2 Learning Root Academy student account to enroll in cohorts and track progress."
      />

      <div className="w-full max-w-md rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevated)] overflow-hidden">
        <div className="bg-[var(--surface-dark)] text-[var(--text-on-dark)] p-5 sm:p-7 border-b-4 border-[var(--accent-highlight)]">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--text-on-dark-muted)]">
            Student Onboarding
          </p>
          <h1 className="font-display text-2xl font-bold mt-1">Create Learner Account</h1>
          <p className="text-sm sm:text-xs text-[var(--text-on-dark-muted)] mt-1">
            Enroll in courses, book 1-on-1 counseling, and access cohort labs.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-5 sm:p-7 space-y-4" noValidate>
          {errors.root?.message && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger-border)] text-xs font-semibold text-[var(--danger-text)]"
            >
              {errors.root.message}
            </div>
          )}

          <FormField
            label="Full Name"
            htmlFor="reg-name"
            required
            error={errors.name?.message}
          >
            <Input
              id="reg-name"
              autoComplete="name"
              placeholder="e.g. Meera Krishnan"
              hasError={Boolean(errors.name)}
              {...register('name')}
            />
          </FormField>

          <FormField
            label="Email Address"
            htmlFor="reg-email"
            required
            error={errors.email?.message}
          >
            <Input
              id="reg-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="meera@example.com"
              hasError={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="reg-password"
            required
            hint="At least 8 characters with 1 uppercase letter and 1 number"
            error={errors.password?.message}
          >
            <PasswordInput
              id="reg-password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              hasError={Boolean(errors.password)}
              {...register('password')}
            />
          </FormField>

          <FormField
            label="Phone (Optional)"
            htmlFor="reg-phone"
            error={errors.phone?.message}
          >
            <Input
              id="reg-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              {...register('phone')}
            />
          </FormField>

          <FormField label="Primary Track" htmlFor="reg-track" error={errors.track?.message}>
            <Select id="reg-track" {...register('track')}>
              <option>Full-Stack Software Engineering</option>
              <option>Applied AI & Data Intelligence</option>
              <option>Embedded Robotics & Smart IoT</option>
              <option>STEM & Core Academic Foundations</option>
              <option>Executive Skills & Career Placement</option>
            </Select>
          </FormField>

          <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
            <UserPlus className="w-4 h-4" />
            <span>Create Account</span>
          </Button>

          <p className="text-center text-sm sm:text-xs text-[var(--text-muted)] pt-1">
            Already have an account?{' '}
            <Link
              to="/login"
              className="inline-flex items-center min-h-11 sm:min-h-0 font-bold text-[var(--accent-primary)] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};
