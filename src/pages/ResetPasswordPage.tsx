import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema } from '@shared/schemas';
import { z } from 'zod';
import { api } from '../lib/api';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';
import { FormField, PasswordInput } from '../components/ui/FormControls';

const formSchema = resetPasswordSchema.pick({ password: true });
type ResetForm = z.infer<typeof formSchema>;

export const ResetPasswordPage: React.FC = () => {
  const { token = '' } = useParams();
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (values: ResetForm) => {
    try {
      await api.post('/auth/reset-password', { token, password: values.password });
      setDone(true);
    } catch (err) {
      setError('root', {
        message: err instanceof Error ? err.message : 'Unable to reset password',
      });
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 leaf-pattern-bg">
      <PageMeta
        title="Choose New Password"
        description="Set a new password for your account."
      />
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 shadow-xl p-7 space-y-5">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Choose a new password
        </h1>

        {done ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-xs space-y-3">
            <p>Your password has been updated cleanly.</p>
            <Link
              to="/login"
              className="inline-block font-bold text-[#063a23] dark:text-emerald-300 underline"
            >
              Sign In Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {errors.root?.message && (
              <p role="alert" className="text-xs font-semibold text-red-600">
                {errors.root.message}
              </p>
            )}
            <FormField
              label="New Password"
              htmlFor="rp-password"
              required
              hint="8+ characters with 1 uppercase letter and 1 number"
              error={errors.password?.message}
            >
              <PasswordInput
                id="rp-password"
                autoComplete="new-password"
                hasError={Boolean(errors.password)}
                {...register('password')}
              />
            </FormField>
            <Button type="submit" variant="accent" loading={isSubmitting} className="w-full">
              Update Password
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
