import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { counselingCreateSchema } from '@shared/schemas';
import { z } from 'zod';
import { useAuth } from '../../app/AuthContext';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';

type CounselingForm = z.infer<typeof counselingCreateSchema>;

const DEFAULT_SLOTS = [
  'Today · 6:30 PM IST',
  'Tomorrow · 11:00 AM IST',
  'Tomorrow · 5:00 PM IST',
  'Saturday · 10:30 AM IST',
];

const TRACKS = [
  'Full-Stack Software Engineering',
  'Applied AI & Data Intelligence',
  'Embedded Robotics & Smart IoT',
  'STEM & Core Academic Foundations',
  'Executive Skills & Career Placement',
];

interface CounselingDialogProps {
  open: boolean;
  onClose: () => void;
  defaultTrack?: string;
  slots?: string[];
  onBooked?: () => void;
}

export const CounselingDialog: React.FC<CounselingDialogProps> = ({
  open,
  onClose,
  defaultTrack,
  slots,
  onBooked,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [bookedInfo, setBookedInfo] = useState<CounselingForm | null>(null);
  const slotOptions = useMemo(
    () => (slots && slots.length > 0 ? slots : DEFAULT_SLOTS),
    [slots]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CounselingForm>({
    resolver: zodResolver(counselingCreateSchema),
    defaultValues: {
      fullName: user?.name ?? '',
      phone: user?.phone ?? '',
      email: user?.email ?? '',
      track: defaultTrack ?? TRACKS[0],
      topic: '',
      preferredSlot: slotOptions[0],
    },
  });

  useEffect(() => {
    if (open) {
      setBookedInfo(null);
      reset({
        fullName: user?.name ?? '',
        phone: user?.phone ?? '',
        email: user?.email ?? '',
        track: defaultTrack ?? TRACKS[0],
        topic: '',
        preferredSlot: slotOptions[0],
      });
    }
  }, [open, user, defaultTrack, slotOptions, reset]);

  const onSubmit = async (values: CounselingForm) => {
    try {
      await api.post('/counseling', {
        ...values,
        email: values.email || null,
        topic: values.topic || null,
      });
      setBookedInfo(values);
      showToast('Counseling request saved. An advisor will confirm shortly.');
      onBooked?.();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to book counseling call',
        'error'
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Schedule Free Mentor Call"
      subtitle="20-Minute 1-on-1 Career & Curriculum Review"
      maxWidthClass="max-w-md"
    >
      {bookedInfo ? (
        <div className="text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-full bg-[var(--surface-tint)] border border-[var(--border-default)] text-[var(--accent-primary)] flex items-center justify-center mx-auto">
            <Check className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-base font-extrabold text-[var(--text-primary)]">
              Counseling Request Submitted
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
              An advisor for <strong>{bookedInfo.track}</strong> will reach out at{' '}
              <strong className="tabular-nums">{bookedInfo.phone}</strong> for{' '}
              <strong>{bookedInfo.preferredSlot}</strong>.
            </p>
          </div>
          <Button onClick={onClose} className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField
            label="Full Name"
            htmlFor="counseling-name"
            required
            error={errors.fullName?.message}
          >
            <Input
              id="counseling-name"
              autoComplete="name"
              placeholder="e.g. Ananya Verma"
              hasError={Boolean(errors.fullName)}
              {...register('fullName')}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField
              label="Phone / WhatsApp"
              htmlFor="counseling-phone"
              required
              error={errors.phone?.message}
            >
              <Input
                id="counseling-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                hasError={Boolean(errors.phone)}
                {...register('phone')}
              />
            </FormField>

            <FormField label="Email" htmlFor="counseling-email" error={errors.email?.message}>
              <Input
                id="counseling-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
            </FormField>
          </div>

          <FormField
            label="Target Learning Track"
            htmlFor="counseling-track"
            required
            error={errors.track?.message}
          >
            <Select id="counseling-track" {...register('track')}>
              {TRACKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Preferred Time Slot"
            htmlFor="counseling-slot"
            required
            error={errors.preferredSlot?.message}
          >
            <Select id="counseling-slot" {...register('preferredSlot')}>
              {slotOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Goal / Topic (Optional)"
            htmlFor="counseling-topic"
            error={errors.topic?.message}
          >
            <Textarea
              id="counseling-topic"
              rows={2}
              placeholder="Share your background or questions..."
              {...register('topic')}
            />
          </FormField>

          <Button type="submit" variant="accent" loading={isSubmitting} className="w-full">
            Confirm Mentor Call
          </Button>
        </form>
      )}
    </Dialog>
  );
};
