import type { FileDTO, ResourceVisibility } from '@shared/types/domain';
import { ensureCsrfToken } from '../../lib/api';

export async function uploadPortalFile(
  file: File,
  options?: { visibility?: ResourceVisibility; courseId?: string | null }
): Promise<FileDTO> {
  const csrf = await ensureCsrfToken();
  const form = new FormData();
  form.append('file', file);
  if (options?.visibility) form.append('visibility', options.visibility);
  if (options?.courseId) form.append('courseId', options.courseId);

  const response = await fetch('/api/v1/files', {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-CSRF-Token': csrf },
    body: form,
  });

  if (!response.ok) {
    const json = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(json?.error?.message ?? `File upload failed (${response.status})`);
  }

  const payload = (await response.json()) as { data: FileDTO };
  return payload.data;
}
