import { useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import { EntryCard } from "../components/journal/EntryCard";
import { JournalEntryModal } from "../components/journal/JournalEntryModal";
import { MoodButton } from "../components/journal/MoodButton";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { SearchInput } from "../components/ui/FormFields";
import { PageHeader } from "../components/ui/PageHeader";
import { SegmentedTabs } from "../components/ui/SegmentedTabs";
import { plural } from "../lib/format";
import { MOODS } from "../lib/journal";
import { useAppSelector } from "../store/hooks";
import {
  selectEntries,
  selectSortedEntries,
  type JournalEntry,
} from "../store/journal";

type KindFilter = "all" | JournalEntry["kind"];
type MoodFilter = "all" | JournalEntry["mood"];

export function JournalPage() {
  const entries = useAppSelector(selectEntries);
  const sortedEntries = useAppSelector(selectSortedEntries);

  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [moodFilter, setMoodFilter] = useState<MoodFilter>("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredEntries = sortedEntries
    .filter((e) => kindFilter === "all" || e.kind === kindFilter)
    .filter((e) => moodFilter === "all" || e.mood === moodFilter)
    .filter(
      (e) =>
        normalizedQuery === "" ||
        e.title.toLowerCase().includes(normalizedQuery) ||
        e.text.toLowerCase().includes(normalizedQuery) ||
        e.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
    );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Дневник достижений"
        subtitle={
          <>
            {entries.length}{" "}
            {plural(entries.length, ["запись", "записи", "записей"])}
          </>
        }
        actions={
          <>
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Поиск по записям и тегам"
              aria-label="Поиск по дневнику"
              className="w-full sm:w-64"
            />
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={16} />
              Запись
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <SegmentedTabs
          options={[
            { value: "all", label: "Все" },
            { value: "win", label: "Достижения" },
            { value: "task", label: "Задачи" },
            { value: "note", label: "Заметки" },
          ]}
          value={kindFilter}
          onChange={setKindFilter}
          className="w-full [&>button]:flex-1 [&>button]:px-2 sm:w-auto sm:[&>button]:flex-none sm:[&>button]:px-4"
        />
        <div className="flex flex-wrap items-center gap-2">
          <MoodButton
            mood="all"
            selected={moodFilter === "all"}
            onClick={() => setMoodFilter("all")}
            className="h-9 px-3"
          />
          {MOODS.map((mood) => (
            <MoodButton
              key={mood}
              mood={mood}
              selected={moodFilter === mood}
              onClick={() => setMoodFilter(mood)}
              className="h-9 px-3"
            />
          ))}
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            text="Записи не найдены — измените фильтры или добавьте новую"
            action={
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                <Plus size={16} />
                Запись
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredEntries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}

      {modalOpen && <JournalEntryModal onClose={() => setModalOpen(false)} />}
    </div>
  );
}
