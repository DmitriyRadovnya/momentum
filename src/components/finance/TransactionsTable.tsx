import { useState } from "react";
import { Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { getCategory, type Category } from "../../lib/categories";
import { moneySigned } from "../../lib/format";
import type { Transaction } from "../../store/finance";
import { ConfirmDialog } from "../ui/ConfirmDialog";

function CategoryBadge({ category }: { category: Category }) {
  const Icon = category.icon;
  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
      style={{ backgroundColor: `${category.color}1A`, color: category.color }}
    >
      <Icon size={16} />
    </span>
  );
}

function SignedAmount({
  transaction,
  className = "",
}: {
  transaction: Transaction;
  className?: string;
}) {
  return (
    <span
      className={`whitespace-nowrap font-semibold ${
        transaction.type === "income" ? "text-success" : "text-danger"
      } ${className}`}
    >
      {moneySigned(
        transaction.type === "income" ? transaction.amount : -transaction.amount
      )}
    </span>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Удалить транзакцию"
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
    >
      <Trash2 size={16} />
    </button>
  );
}

type TransactionsTableProps = {
  transactions: Transaction[];
  onRemove: (id: string) => void;
};

export function TransactionsTable({
  transactions,
  onRemove,
}: TransactionsTableProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const pending = transactions.find((t) => t.id === pendingId);

  return (
    <>
      <table className="hidden w-full text-sm lg:table">
        <thead>
          <tr className="border-b border-line text-left text-xs text-muted">
            <th className="pb-2 font-medium">Транзакция</th>
            <th className="pb-2 font-medium">Категория</th>
            <th className="pb-2 font-medium">Дата</th>
            <th className="pb-2 text-right font-medium">Сумма</th>
            <th className="pb-2">
              <span className="sr-only">Удалить</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {transactions.map((t) => {
            const category = getCategory(t.category);
            return (
              <tr key={t.id}>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-3">
                    <CategoryBadge category={category} />
                    <span className="max-w-[220px] truncate font-medium">
                      {t.note || t.category}
                    </span>
                  </div>
                </td>
                <td className="py-3 pr-3">
                  <span
                    className="whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: `${category.color}1A`,
                      color: category.color,
                    }}
                  >
                    {t.category}
                  </span>
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-muted">
                  {format(parseISO(t.date), "d MMM", { locale: ru })}
                </td>
                <td className="whitespace-nowrap py-3 text-right">
                  <SignedAmount transaction={t} />
                </td>
                <td className="py-3 pl-2 text-right">
                  <RemoveButton onClick={() => setPendingId(t.id)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ul className="divide-y divide-line lg:hidden">
        {transactions.map((t) => {
          const category = getCategory(t.category);
          return (
            <li key={t.id} className="flex items-center gap-3 py-3">
              <CategoryBadge category={category} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {t.note || t.category}
                </p>
                <p className="truncate text-xs text-muted">
                  {t.category} •{" "}
                  {format(parseISO(t.date), "d MMM", { locale: ru })}
                </p>
              </div>
              <SignedAmount transaction={t} className="text-sm" />
              <RemoveButton onClick={() => setPendingId(t.id)} />
            </li>
          );
        })}
      </ul>

      {pending && (
        <ConfirmDialog
          title="Удалить транзакцию?"
          description={`«${pending.note || pending.category}» (${moneySigned(
            pending.type === "income" ? pending.amount : -pending.amount
          )}, ${format(parseISO(pending.date), "d MMM", { locale: ru })}) будет удалена безвозвратно.`}
          onConfirm={() => onRemove(pending.id)}
          onClose={() => setPendingId(null)}
        />
      )}
    </>
  );
}
