import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema } from '@shared/schemas';
import { z } from 'zod';
import { api } from '../lib/api';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';
import { FormField, Input } from '../components/ui/FormControls';

type ForgotForm = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotForm) => {
    await api.post('/auth/forgot-password', values);
    setSent(true);
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 leaf-pattern-bg">
      <PageMeta
        title="Forgot Password"
        description="Request a password reset link for your D2 Learning account."
      />
      <div className="w-full max-w-md rounded-3xl bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevated)] p-7 space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Reset your password
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Enter your account email. In development, the reset URL is logged to the server
            console.
          </p>
        </div>

        {sent ? (
          <div className="p-4 rounded-2xl bg-[var(--surface-tint)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] space-y-3">
            <p>
              If an account exists for that email, a password reset link has been generated.
            </p>
            <Link to="/login" className="inline-block font-bold underline">
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              label="Email Address"
              htmlFor="fp-email"
              required
              error={errors.email?.message}
            >
              <Input
                id="fp-email"
                type="email"
                placeholder="you@d2learning.in"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
            </FormField>
            <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
              Send Reset Link
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
