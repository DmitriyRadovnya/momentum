import { useState } from "react";
import { Button } from "../ui/Button";
import { FieldLabel, SelectField, TextField } from "../ui/FormFields";
import { Modal } from "../ui/Modal";
import { plural } from "../../lib/format";
import { useAppDispatch } from "../../store/hooks";
import { addHabit } from "../../store/habits";

const HABIT_COLORS = ["#8B5CF6", "#06B6D4", "#EC4899", "#F59E0B", "#4F7CFF"];

type HabitModalProps = {
  onClose: () => void;
};

export function HabitModal({ onClose }: HabitModalProps) {
  const dispatch = useAppDispatch();

  const [name, setName] = useState("");
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [target, setTarget] = useState(3);
  const [reminder, setReminder] = useState("");

  const valid = name.trim() !== "";

  const save = () => {
    if (!valid) return;
    dispatch(
      addHabit({
        id: crypto.randomUUID(),
        name: name.trim(),
        color,
        targetPerWeek: target,
        checkins: [],
        reminder: reminder || undefined,
      })
    );
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Новая привычка"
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
        <TextField
          label="Название"
          id="habit-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Например, Зарядка"
        />
        <div>
          <FieldLabel>Цвет</FieldLabel>
          <div className="flex items-center gap-2">
            {HABIT_COLORS.map((item) => {
              const selected = color === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-label={`Цвет ${item}`}
                  aria-pressed={selected}
                  onClick={() => setColor(item)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors"
                  style={{ borderColor: selected ? item : "transparent" }}
                >
                  <span
                    className="h-6 w-6 rounded-full"
                    style={{ backgroundColor: item }}
                  />
                </button>
              );
            })}
          </div>
        </div>
        <SelectField
          label="Цель в неделю"
          id="habit-target"
          value={target}
          onChange={(event) => setTarget(Number(event.target.value))}
        >
          {Array.from({ length: 7 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} {plural(n, ["день", "дня", "дней"])}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Напоминание"
          id="habit-reminder"
          type="time"
          value={reminder}
          onChange={(event) => setReminder(event.target.value)}
        />
      </form>
    </Modal>
  );
}
