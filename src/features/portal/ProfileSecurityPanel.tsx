import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Save, ShieldCheck, UserCheck } from 'lucide-react';
import { changePasswordSchema, updateProfileSchema } from '@shared/schemas';
import { z } from 'zod';
import { useAuth } from '../../app/AuthContext';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { FormField, Input, Textarea } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';

type ProfileForm = z.infer<typeof updateProfileSchema>;
type PasswordForm = z.infer<typeof changePasswordSchema>;

export const ProfileSecurityPanel: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(updateProfileSchema),
    values: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      track: user?.track ?? '',
      bio: user?.bio ?? '',
    },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const onSaveProfile = async (values: ProfileForm) => {
    try {
      await api.patch('/auth/profile', {
        name: values.name,
        phone: values.phone || null,
        track: values.track || null,
        bio: values.bio || null,
      });
      await refreshUser();
      showToast('Profile details updated.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const onChangePassword = async (values: PasswordForm) => {
    try {
      await api.post('/auth/change-password', values);
      passwordForm.reset();
      showToast('Password updated successfully.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (!user) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 shadow-xs space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-100 dark:border-emerald-900 pb-5">
          <Avatar initials={user.avatarInitials} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-extrabold text-slate-950 dark:text-white truncate">
                {user.name}
              </h3>
              <Badge tone="emerald">{user.role}</Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-emerald-200/70 truncate">
              {user.email}
            </p>
          </div>
        </div>

        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>Profile & Contact Details</span>
          </h4>

          <FormField
            label="Full Name"
            htmlFor="prof-name"
            required
            error={profileForm.formState.errors.name?.message}
          >
            <Input
              id="prof-name"
              hasError={Boolean(profileForm.formState.errors.name)}
              {...profileForm.register('name')}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Phone Number"
              htmlFor="prof-phone"
              error={profileForm.formState.errors.phone?.message}
            >
              <Input
                id="prof-phone"
                placeholder="+91 98..."
                {...profileForm.register('phone')}
              />
            </FormField>
            <FormField
              label="Learning Track / Specialty"
              htmlFor="prof-track"
              error={profileForm.formState.errors.track?.message}
            >
              <Input
                id="prof-track"
                placeholder="e.g., Full-Stack React"
                {...profileForm.register('track')}
              />
            </FormField>
          </div>

          <FormField
            label="Short Bio"
            htmlFor="prof-bio"
            error={profileForm.formState.errors.bio?.message}
          >
            <Textarea
              id="prof-bio"
              rows={3}
              placeholder="Academic background or teaching focus..."
              {...profileForm.register('bio')}
            />
          </FormField>

          <Button
            type="submit"
            loading={profileForm.formState.isSubmitting}
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </Button>
        </form>
      </div>

      <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 shadow-xs space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-emerald-900 pb-5">
          <div>
            <h4 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span>Change Password</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-emerald-200/75 mt-1">
              Use at least 8 characters with an uppercase letter and a number.
            </p>
          </div>
          <Badge tone={user.emailVerified ? 'emerald' : 'amber'}>
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{user.emailVerified ? 'Verified' : 'Unverified'}</span>
          </Badge>
        </div>

        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
          <FormField
            label="Current Password"
            htmlFor="pw-current"
            required
            error={passwordForm.formState.errors.currentPassword?.message}
          >
            <Input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              hasError={Boolean(passwordForm.formState.errors.currentPassword)}
              {...passwordForm.register('currentPassword')}
            />
          </FormField>

          <FormField
            label="New Password"
            htmlFor="pw-new"
            required
            error={passwordForm.formState.errors.newPassword?.message}
          >
            <Input
              id="pw-new"
              type="password"
              autoComplete="new-password"
              hasError={Boolean(passwordForm.formState.errors.newPassword)}
              {...passwordForm.register('newPassword')}
            />
          </FormField>

          <Button
            type="submit"
            variant="accent"
            loading={passwordForm.formState.isSubmitting}
          >
            <KeyRound className="w-4 h-4" />
            <span>Update Password</span>
          </Button>
        </form>
      </div>
    </div>
  );
};
