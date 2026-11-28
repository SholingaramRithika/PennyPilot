import { useCallback, useEffect, useState } from 'react';
import { BellOff, CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { notificationService } from '../services/notificationService';
import type { AppNotification } from '../types';
import { useToast } from '../context/ToastContext';
import { cn } from '../utils/format';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Panel from '../components/ui/Panel';
import SegmentedControl from '../components/ui/SegmentedControl';
import Skeleton from '../components/ui/Skeleton';

const TYPE_STYLE: Record<string, { icon: LucideIcon; className: string }> = {
  danger: { icon: CircleAlert, className: 'bg-danger/10 text-danger' },
  warning: { icon: TriangleAlert, className: 'bg-warning/10 text-warning' },
  success: { icon: CircleCheck, className: 'bg-success/10 text-success' },
  info: { icon: Info, className: 'bg-accent/10 text-accent' },
};

export default function Notifications() {
  const { toast } = useToast();
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const load = useCallback(async () => {
    setItems(await notificationService.getAll());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id: string) => {
    await notificationService.markRead(id);
    await load();
  };

  const markAllRead = async () => {
    const unread = (items ?? []).filter((n) => !n.read);
    await Promise.all(unread.map((n) => notificationService.markRead(n.id)));
    await load();
    toast(unread.length ? 'All notifications marked as read' : 'Nothing unread');
  };

  const clearAll = async () => {
    await notificationService.clearAll();
    await load();
    setConfirmClear(false);
    toast('Notifications cleared');
  };

  const unreadCount = items?.filter((n) => !n.read).length ?? 0;
  const visible = (items ?? []).filter((n) => filter === 'all' || !n.read);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-fg-muted">{unreadCount ? `${unreadCount} unread` : 'You are all caught up'}</p>
          <h2 className="mt-0.5 text-2xl font-semibold tracking-tight sm:text-3xl">Notifications</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            label="Filter notifications"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'unread', label: `Unread${unreadCount ? ` (${unreadCount})` : ''}` },
            ]}
          />
          <Button variant="secondary" size="md" onClick={markAllRead} disabled={!unreadCount}>
            Mark all read
          </Button>
          <Button variant="ghost" size="md" onClick={() => setConfirmClear(true)} disabled={!items?.length}>
            Clear all
          </Button>
        </div>
      </div>

      {items === null ? (
        <Skeleton className="h-64" />
      ) : visible.length === 0 ? (
        <Panel>
          <EmptyState
            icon={BellOff}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications'}
            description="Budget alerts show up here when your daily spending approaches or passes its limit."
          />
        </Panel>
      ) : (
        <Panel padded={false} bodyClassName="p-2">
          <ul className="divide-y divide-line/70">
            {visible.map((n) => {
              const style = TYPE_STYLE[n.type] ?? TYPE_STYLE.info;
              const Icon = style.icon;
              return (
                <li key={n.id} className={cn('flex items-start gap-3.5 rounded-xl px-4 py-4 transition hover:bg-line/30', !n.read && 'bg-accent/[0.04]')}>
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', style.className)}>
                    <Icon className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm', n.read ? 'text-fg-muted' : 'font-medium text-fg')}>{n.message}</p>
                    <p className="mt-0.5 text-xs text-fg-muted">{format(parseISO(n.createdAt), 'd MMM yyyy, h:mm a')}</p>
                  </div>
                  {!n.read ? (
                    <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                      Mark read
                    </Button>
                  ) : (
                    <span className="mt-2 text-xs text-fg-muted">Read</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear all notifications?"
        message="This removes every notification from your history. Your transactions and budgets are not affected."
        confirmLabel="Clear all"
        onCancel={() => setConfirmClear(false)}
        onConfirm={clearAll}
      />
    </div>
  );
}
