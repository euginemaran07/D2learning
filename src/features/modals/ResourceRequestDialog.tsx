import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resourceRequestCreateSchema } from '@shared/schemas';
import { z } from 'zod';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField, Input, Select, Textarea } from '../../components/ui/FormControls';
import { useToast } from '../../components/ui/Toast';

type ResourceRequestForm = z.infer<typeof resourceRequestCreateSchema>;

interface ResourceRequestDialogProps {
  open: boolean;
  onClose: () => void;
}

export const ResourceRequestDialog: React.FC<ResourceRequestDialogProps> = ({
  open,
  onClose,
}) => {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResourceRequestForm>({
    resolver: zodResolver(resourceRequestCreateSchema),
    defaultValues: {
      topic: '',
      preferredFormat: 'PDF Study Guide',
      notes: '',
    },
  });

  const onSubmit = async (values: ResourceRequestForm) => {
    try {
      await api.post('/resource-requests', values);
      showToast(`Resource request for "${values.topic}" sent to curriculum faculty.`);
      reset();
      onClose();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to submit request',
        'error'
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Request Custom Study Material"
      subtitle="Curriculum Faculty Inbox"
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          label="Topic or Course Module"
          htmlFor="res-req-topic"
          required
          error={errors.topic?.message}
        >
          <Input
            id="res-req-topic"
            placeholder="e.g. FreeRTOS Interrupt Priority Cheatsheet"
            hasError={Boolean(errors.topic)}
            {...register('topic')}
          />
        </FormField>

        <FormField
          label="Preferred Format"
          htmlFor="res-req-format"
          required
          error={errors.preferredFormat?.message}
        >
          <Select id="res-req-format" {...register('preferredFormat')}>
            <option>PDF Study Guide</option>
            <option>GitHub Code Starter Repo</option>
            <option>Interactive Jupyter Notebook</option>
            <option>Solved Practice Problem Bank</option>
          </Select>
        </FormField>

        <FormField
          label="Additional Context"
          htmlFor="res-req-notes"
          error={errors.notes?.message}
        >
          <Textarea
            id="res-req-notes"
            rows={3}
            placeholder="Describe the syllabus or concept you need covered..."
            {...register('notes')}
          />
        </FormField>

        <Button type="submit" variant="accent" loading={isSubmitting} className="w-full">
          Submit to Curriculum Faculty
        </Button>
      </form>
    </Dialog>
  );
};
