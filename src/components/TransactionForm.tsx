import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Banknote, CreditCard, Ellipsis, Landmark, Smartphone, Trash2, Plus, Check } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import type { PaymentMethod, Transaction, TransactionType } from '../types';
import { PAYMENT_METHODS } from '../utils/constants';
import { cn, currencySymbol } from '../utils/format';
import { toDateKey } from '../utils/calculations';
import { getCategoryIcon } from '../utils/categoryMeta';
import Modal from './ui/Modal';
import Button from './ui/Button';
import ConfirmDialog from './ui/ConfirmDialog';
import SegmentedControl from './ui/SegmentedControl';
import { inputClass, labelClass } from './ui/styles';

interface TransactionFormProps {
  onClose: () => void;
  initial?: Partial<Transaction>;
}

const PAYMENT_ICONS: Record<PaymentMethod, LucideIcon> = {
  Cash: Banknote,
  UPI: Smartphone,
  'Debit Card': CreditCard,
  'Credit Card': CreditCard,
  'Bank Transfer': Landmark,
  Other: Ellipsis,
};

interface FormErrors {
  amount?: string;
  categoryId?: string;
  date?: string;
  time?: string;
}

export default function TransactionForm({ onClose, initial }: TransactionFormProps) {
  const { addTransaction, updateTransaction, deleteTransaction, categories, settings } = useFinance();
  const { toast } = useToast();
  const isEdit = !!initial?.id;
  const symbol = currencySymbol(settings.currency);

  const [type, setType] = useState<TransactionType>(initial?.type || 'expense');
  const [amount, setAmount] = useState(initial?.amount?.toString() || '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [date, setDate] = useState(initial?.date || toDateKey(new Date()));
  const [time, setTime] = useState(initial?.time || new Date().toTimeString().slice(0, 5));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initial?.paymentMethod || 'Cash');
  const [notes, setNotes] = useState(initial?.notes || '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const availableCategories = useMemo(
    () => categories.filter((c) => !c.kind || c.kind === type),
    [categories, type],
  );

  const onTypeChange = (next: TransactionType) => {
    setType(next);
    // Drop a category that does not belong to the new type.
    const stillValid = categories.some((c) => c.id === categoryId && (!c.kind || c.kind === next));
    if (!stillValid) setCategoryId('');
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const parsed = parseFloat(amount);
    if (!amount || Number.isNaN(parsed)) next.amount = 'Enter an amount.';
    else if (parsed <= 0) next.amount = 'Amount must be greater than zero.';
    if (!categoryId) next.categoryId = 'Choose a category.';
    if (!date) next.date = 'Pick a date.';
    if (!time) next.time = 'Pick a time.';
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      amount: parseFloat(amount),
      type,
      categoryId,
      description: description.trim(),
      date,
      time,
      paymentMethod,
      notes: notes.trim(),
    };

    setSaving(true);
    try {
      if (isEdit && initial?.id) {
        await updateTransaction(initial.id, payload);
        toast('Transaction updated');
      } else {
        await addTransaction(payload);
        toast(type === 'income' ? 'Income added' : 'Expense added');
      }
      onClose();
    } catch {
      toast('Could not save the transaction. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initial?.id) return;
    try {
      await deleteTransaction(initial.id);
      toast('Transaction deleted');
      onClose();
    } catch {
      toast('Could not delete the transaction.', 'error');
    }
  };

  const fieldError = (msg?: string) => (msg ? <p className="mt-1.5 text-xs text-danger">{msg}</p> : null);

  return (
    <>
      <Modal
        open
        onClose={onClose}
        title={isEdit ? 'Edit transaction' : 'Add transaction'}
        description={isEdit ? 'Update the details below.' : 'Record income or an expense.'}
        size="md"
        footer={
          <div className="flex items-center justify-between gap-3">
            {isEdit ? (
              <Button variant="ghost" className="text-danger hover:bg-danger/10 hover:text-danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => setConfirmDelete(true)}>
                <span className="hidden sm:inline">Delete</span>
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="transaction-form"
                disabled={saving}
                icon={isEdit ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                className="min-w-36"
              >
                {saving ? 'Saving…' : isEdit ? 'Save changes' : type === 'income' ? 'Add income' : 'Add expense'}
              </Button>
            </div>
          </div>
        }
      >
        <form id="transaction-form" onSubmit={handleSubmit} noValidate className="space-y-6">
          <SegmentedControl
            label="Transaction type"
            fullWidth
            value={type}
            onChange={onTypeChange}
            options={[
              { value: 'expense', label: 'Expense' },
              { value: 'income', label: 'Income' },
            ]}
          />

          <div>
            <label htmlFor="tx-amount" className={labelClass}>
              Amount
            </label>
            <div
              className={cn(
                'flex items-center gap-2 rounded-2xl border bg-surface-2 px-4 py-3 transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15',
                errors.amount ? 'border-danger' : 'border-line',
              )}
            >
              <span className="text-2xl font-semibold text-fg-muted">{symbol}</span>
              <input
                id="tx-amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
                className="min-w-0 flex-1 bg-transparent text-3xl font-semibold tracking-tight text-fg tabular-nums outline-none placeholder:text-fg-muted/50"
              />
            </div>
            <div id="tx-amount-error">{fieldError(errors.amount)}</div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className={labelClass + ' mb-0'}>Category</span>
              {availableCategories.length === 0 && <span className="text-xs text-fg-muted">No categories for this type</span>}
            </div>
            <div role="radiogroup" aria-label="Category" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {availableCategories.map((c) => {
                const Icon = getCategoryIcon(c.icon);
                const selected = c.id === categoryId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setCategoryId(c.id)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition duration-200 focus-visible:outline-accent',
                      selected
                        ? 'border-accent bg-accent/10 text-fg ring-2 ring-accent/20'
                        : 'border-line bg-surface-2 text-fg-muted hover:border-line-strong hover:text-fg',
                    )}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${c.color}1f`, color: c.color }}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 truncate font-medium">{c.name}</span>
                  </button>
                );
              })}
            </div>
            {fieldError(errors.categoryId)}
          </div>

          <div>
            <label htmlFor="tx-description" className={labelClass}>
              Description
            </label>
            <input
              id="tx-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={type === 'income' ? 'e.g. March salary' : 'e.g. Lunch with team'}
              maxLength={120}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-date" className={labelClass}>
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-invalid={!!errors.date}
                className={cn(inputClass, errors.date && 'border-danger')}
              />
              {fieldError(errors.date)}
            </div>
            <div>
              <label htmlFor="tx-time" className={labelClass}>
                Time
              </label>
              <input
                id="tx-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                aria-invalid={!!errors.time}
                className={cn(inputClass, errors.time && 'border-danger')}
              />
              {fieldError(errors.time)}
            </div>
          </div>

          <div>
            <span className={labelClass}>Payment method</span>
            <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = PAYMENT_ICONS[method];
                const selected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPaymentMethod(method)}
                    className={cn(
                      'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition duration-200 focus-visible:outline-accent',
                      selected
                        ? 'border-accent bg-accent/10 font-medium text-fg'
                        : 'border-line bg-surface-2 text-fg-muted hover:border-line-strong hover:text-fg',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{method}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="tx-notes" className={labelClass}>
              Notes <span className="normal-case tracking-normal text-fg-muted/70">(optional)</span>
            </label>
            <textarea
              id="tx-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything worth remembering"
              maxLength={500}
              className={cn(inputClass, 'resize-none')}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete transaction?"
        message="This permanently removes the transaction and updates your totals. This cannot be undone."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
