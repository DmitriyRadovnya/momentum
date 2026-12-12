import { useState } from "react";
import { format } from "date-fns";
import { Button } from "../ui/Button";
import { FieldLabel, TextField, TextareaField } from "../ui/FormFields";
import { Modal } from "../ui/Modal";
import { SegmentedTabs } from "../ui/SegmentedTabs";
import { MOODS } from "../../lib/journal";
import { useAppDispatch } from "../../store/hooks";
import { addJournalEntry, type JournalEntry } from "../../store/journal";
import { MoodButton } from "./MoodButton";

const DAY_FORMAT = "yyyy-MM-dd";

type JournalEntryModalProps = {
  onClose: () => void;
};

export function JournalEntryModal({ onClose }: JournalEntryModalProps) {
  const dispatch = useAppDispatch();

  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<JournalEntry["kind"]>("win");
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [mood, setMood] = useState<JournalEntry["mood"]>("ok");
  const [tags, setTags] = useState("");

  const valid = title.trim() !== "" && text.trim() !== "";

  const save = () => {
    if (!valid) return;
    dispatch(
      addJournalEntry({
        id: crypto.randomUUID(),
        title: title.trim(),
        kind,
        text: text.trim(),
        result: result.trim() || undefined,
        mood,
        tags: tags
          .split(",")
          .map((tag) => tag.trim().replace(/^#+/, ""))
          .filter(Boolean),
        date: format(new Date(), DAY_FORMAT),
      })
    );
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Новая запись"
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
          label="Заголовок"
          id="entry-title"
          type="text"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Например, Утренняя пробежка"
        />
        <div>
          <FieldLabel>Тип</FieldLabel>
          <SegmentedTabs
            options={[
              { value: "win", label: "Достижение" },
              { value: "task", label: "Задача" },
              { value: "note", label: "Заметка" },
            ]}
            value={kind}
            onChange={setKind}
            className="w-full [&>button]:flex-1 [&>button]:px-2"
          />
        </div>
        <TextareaField
          label="Текст"
          id="entry-text"
          required
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Что произошло и почему это важно"
        />
        <TextField
          label="Результат"
          id="entry-result"
          type="text"
          value={result}
          onChange={(event) => setResult(event.target.value)}
          placeholder="Например, -2 кг или +15 000 ₽"
        />
        <div>
          <FieldLabel>Настроение</FieldLabel>
          <div className="grid grid-cols-3 gap-2">
            {MOODS.map((item) => (
              <MoodButton
                key={item}
                mood={item}
                selected={mood === item}
                onClick={() => setMood(item)}
                className="h-10 justify-center px-2"
              />
            ))}
          </div>
        </div>
        <TextField
          label="Теги"
          id="entry-tags"
          type="text"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="спорт, работа — через запятую"
        />
      </form>
    </Modal>
  );
}
