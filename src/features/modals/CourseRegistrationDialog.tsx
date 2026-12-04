import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { courseRegistrationCreateSchema } from '@shared/schemas';
import type { CourseDTO, PaginatedResponse } from '@shared/types/domain';
import { z } from 'zod';
import { api, getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';

type RegistrationForm = z.input<typeof courseRegistrationCreateSchema>;

interface CourseRegistrationDialogProps {
  open: boolean;
  onClose: () => void;
  defaultCourseId?: string;
  defaultLevel?: string;
}

export const CourseRegistrationDialog: React.FC<CourseRegistrationDialogProps> = ({
  open,
  onClose,
  defaultCourseId,
  defaultLevel,
}) => {
  const { showToast } = useToast();
  const { data: coursesRes } = useQuery({
    queryKey: ['courses', 'public-reg'],
    queryFn: () => api.get<PaginatedResponse<CourseDTO>>('/courses?limit=50'),
    enabled: open,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationForm>({
    resolver: zodResolver(courseRegistrationCreateSchema),
    defaultValues: {
      courseId: defaultCourseId ?? '',
      programLevel: defaultLevel ?? 'LEVEL_1',
      batchPreference: 'Weekend Morning (Sat & Sun)',
    },
  });

  const onSubmit = async (values: RegistrationForm) => {
    try {
      await api.post('/registrations', {
        ...values,
        courseId: values.courseId || null,
      });
      showToast('Registration received! Our admissions team will contact you shortly.');
      reset();
      onClose();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Course Registration"
      subtitle="Enroll or request batch allocation"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Parent / Guardian Name"
            htmlFor="reg-parent"
            required
            error={errors.parentName?.message}
          >
            <Input
              id="reg-parent"
              placeholder="Suresh Menon"
              hasError={Boolean(errors.parentName)}
              {...register('parentName')}
            />
          </FormField>

          <FormField
            label="Student Name"
            htmlFor="reg-student"
            required
            error={errors.studentName?.message}
          >
            <Input
              id="reg-student"
              placeholder="Aarav Menon"
              hasError={Boolean(errors.studentName)}
              {...register('studentName')}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Email Address"
            htmlFor="reg-lead-email"
            required
            error={errors.email?.message}
          >
            <Input
              id="reg-lead-email"
              type="email"
              placeholder="parent@example.com"
              hasError={Boolean(errors.email)}
              {...register('email')}
            />
          </FormField>

          <FormField
            label="Phone / WhatsApp"
            htmlFor="reg-lead-phone"
            required
            error={errors.phone?.message}
          >
            <Input
              id="reg-lead-phone"
              type="tel"
              placeholder="+91 98765 43210"
              hasError={Boolean(errors.phone)}
              {...register('phone')}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Program / Course"
            htmlFor="reg-course"
            error={errors.courseId?.message}
          >
            <Select id="reg-course" {...register('courseId')}>
              <option value="">General Curriculum</option>
              {(coursesRes?.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Level"
            htmlFor="reg-level"
            required
            error={errors.programLevel?.message}
          >
            <Select id="reg-level" {...register('programLevel')}>
              <option value="LEVEL_1">LEVEL_1</option>
              <option value="LEVEL_2">LEVEL_2</option>
              <option value="LEVEL_3">LEVEL_3</option>
            </Select>
          </FormField>
        </div>

        <FormField
          label="Batch Preference"
          htmlFor="reg-batch"
          error={errors.batchPreference?.message}
        >
          <Select id="reg-batch" {...register('batchPreference')}>
            <option>Weekend Morning (Sat &amp; Sun)</option>
            <option>Weekday Evening (Tue &amp; Thu)</option>
            <option>1-on-1 Flexible Schedule</option>
          </Select>
        </FormField>

        <FormField label="Notes (Optional)" htmlFor="reg-notes">
          <Textarea
            id="reg-notes"
            rows={2}
            placeholder="Share student background or preferred timing..."
            {...register('notes')}
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="coral" loading={isSubmitting}>
            Submit Registration
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
