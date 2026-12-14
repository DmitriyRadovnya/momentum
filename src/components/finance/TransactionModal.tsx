import { useState } from "react";
import { format } from "date-fns";
import { Button } from "../ui/Button";
import { FieldLabel, SelectField, TextField } from "../ui/FormFields";
import { Modal } from "../ui/Modal";
import { SegmentedTabs } from "../ui/SegmentedTabs";
import { CATEGORIES } from "../../lib/categories";
import { useAppDispatch } from "../../store/hooks";
import { addTransaction, type Transaction } from "../../store/finance";

const DAY_FORMAT = "yyyy-MM-dd";

type TransactionModalProps = {
  onClose: () => void;
  initialType?: Transaction["type"];
};

export function TransactionModal({ onClose, initialType }: TransactionModalProps) {
  const dispatch = useAppDispatch();

  const [type, setType] = useState<Transaction["type"]>(initialType ?? "expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Продукты");
  const [date, setDate] = useState(() => format(new Date(), DAY_FORMAT));
  const [note, setNote] = useState("");

  const amountNumber = Number(amount);
  const valid =
    amount.trim() !== "" &&
    Number.isFinite(amountNumber) &&
    amountNumber > 0 &&
    date !== "";

  const save = () => {
    if (!valid) return;
    dispatch(
      addTransaction({
        id: crypto.randomUUID(),
        type,
        amount: amountNumber,
        category,
        date,
        note: note.trim() || undefined,
      })
    );
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Новая транзакция"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
          <Button onClick={save} disabled={!valid}>
            Сохранить
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div>
          <FieldLabel>Тип</FieldLabel>
          <SegmentedTabs
            options={[
              { value: "expense", label: "Расход" },
              { value: "income", label: "Доход" },
            ]}
            value={type}
            onChange={setType}
            className="w-full [&>button]:flex-1"
          />
        </div>
        <TextField
          label="Сумма, ₽"
          id="transaction-amount"
          type="number"
          min="1"
          step="any"
          inputMode="decimal"
          required
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0"
        />
        <SelectField
          label="Категория"
          id="transaction-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          {CATEGORIES.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Дата"
          id="transaction-date"
          type="date"
          required
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <TextField
          label="Комментарий"
          id="transaction-note"
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Необязательно"
        />
      </form>
    </Modal>
  );
}
