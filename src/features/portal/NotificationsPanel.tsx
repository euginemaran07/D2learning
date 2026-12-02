import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, CheckCircle2 } from 'lucide-react';
import type { NotificationDTO } from '@shared/types/domain';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { api, getErrorMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/format';

export const NotificationsPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<{ data: NotificationDTO[]; unreadCount: number }>('/notifications'),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      showToast('All notifications marked as read.');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const items = data?.data ?? [];
  const unread = data?.unreadCount ?? 0;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#071e15] border border-slate-200 dark:border-emerald-900 p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
          <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
            Notifications
          </h3>
          {unread > 0 && <Badge tone="orange">{unread} unread</Badge>}
        </div>
        {unread > 0 && (
          <Button
            size="sm"
            variant="outline"
            loading={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all read</span>
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-slate-100 dark:bg-emerald-950 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="All caught up"
          description="Course updates, graded assignments, and counseling notifications will appear here."
          icon={<Bell className="w-6 h-6" />}
        />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-emerald-900/70">
          {items.map((item) => (
            <div
              key={item.id}
              className={`py-4 flex items-start justify-between gap-4 ${
                item.isRead ? 'opacity-75' : ''
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" aria-hidden="true" />
                  )}
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</p>
                  <span className="text-xs text-slate-400 dark:text-emerald-200/50">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-emerald-200/80">{item.body}</p>
              </div>
              {!item.isRead && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markReadMutation.mutate(item.id)}
                  aria-label={`Mark "${item.title}" as read`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
