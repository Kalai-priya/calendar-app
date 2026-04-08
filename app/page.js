"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const calendarCells = [
  null,
  null,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  null,
  null,
  null,
];

const monthLabel = "April 2026";
const storageKey = "wall-calendar-april-2026";
const priorityOptions = [
  { value: "low", label: "Low", className: "bg-[#efe3d6] text-[#7a5b47]" },
  { value: "medium", label: "Medium", className: "bg-[#e7c7ae] text-[#77482f]" },
  { value: "high", label: "High", className: "bg-[#a45f46] text-white" },
];

const defaultMonthlyMemo =
  "Focus on steady planning, meaningful breaks, and the most important deadlines for the month.";

const defaultAttachedNotes = {
  "range-8-14": {
    text: "Mid-month planning window for meetings, follow-ups, and one quiet catch-up day.",
    priority: "medium",
  },
};

function getSelectionKey(start, end) {
  if (!start) {
    return null;
  }

  return end ? `range-${start}-${end}` : `date-${start}`;
}

function getSelectionTitle(start, end) {
  if (!start) {
    return "No date selected";
  }

  return end
    ? `${monthLabel} ${start} - ${monthLabel} ${end}`
    : `${monthLabel} ${start}`;
}

function normalizeNoteRecord(note) {
  if (typeof note === "string") {
    return {
      text: note,
      priority: "medium",
    };
  }

  if (note && typeof note === "object") {
    return {
      text: typeof note.text === "string" ? note.text : "",
      priority: ["low", "medium", "high"].includes(note.priority)
        ? note.priority
        : "medium",
    };
  }

  return {
    text: "",
    priority: "medium",
  };
}

function getPriorityMeta(priority) {
  return (
    priorityOptions.find((option) => option.value === priority) ?? priorityOptions[1]
  );
}

export default function Home() {
  const [rangeStart, setRangeStart] = useState(8);
  const [rangeEnd, setRangeEnd] = useState(14);
  const [showQuoteCard, setShowQuoteCard] = useState(false);
  const [monthlyMemo, setMonthlyMemo] = useState(defaultMonthlyMemo);
  const [attachedNotes, setAttachedNotes] = useState(defaultAttachedNotes);
  const [noteDraft, setNoteDraft] = useState(
    defaultAttachedNotes["range-8-14"].text
  );
  const [notePriority, setNotePriority] = useState(
    defaultAttachedNotes["range-8-14"].priority
  );
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  const selectionLabel = useMemo(() => {
    if (!rangeStart) {
      return "Select a start date";
    }

    if (!rangeEnd || rangeStart === rangeEnd) {
      return `Start date: ${monthLabel} ${rangeStart}`;
    }

    return `${monthLabel} ${rangeStart} - ${monthLabel} ${rangeEnd}`;
  }, [rangeEnd, rangeStart]);

  const activeSelectionKey = useMemo(
    () => getSelectionKey(rangeStart, rangeEnd),
    [rangeEnd, rangeStart]
  );

  const activeSelectionTitle = useMemo(
    () => getSelectionTitle(rangeStart, rangeEnd),
    [rangeEnd, rangeStart]
  );

  const savedSelectionNote = activeSelectionKey
    ? normalizeNoteRecord(attachedNotes[activeSelectionKey])
    : null;

  const savedNotesList = useMemo(
    () =>
      Object.entries(attachedNotes)
        .map(([key, note]) => {
          const normalizedNote = normalizeNoteRecord(note);

          if (key.startsWith("range-")) {
            const [, start, end] = key.split("-");
            return {
              key,
              label: `${monthLabel} ${start} - ${monthLabel} ${end}`,
              note: normalizedNote.text,
              priority: normalizedNote.priority,
            };
          }

          const [, day] = key.split("-");
          return {
            key,
            label: `${monthLabel} ${day}`,
            note: normalizedNote.text,
            priority: normalizedNote.priority,
          };
        })
        .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true })),
    [attachedNotes]
  );

  useEffect(() => {
    const savedState = window.localStorage.getItem(storageKey);

    if (!savedState) {
      setHasLoadedStorage(true);
      return;
    }

    try {
      const parsedState = JSON.parse(savedState);

      if (typeof parsedState.monthlyMemo === "string") {
        setMonthlyMemo(parsedState.monthlyMemo);
      }

      if (
        parsedState.attachedNotes &&
        typeof parsedState.attachedNotes === "object" &&
        !Array.isArray(parsedState.attachedNotes)
      ) {
        const normalizedNotes = Object.fromEntries(
          Object.entries(parsedState.attachedNotes).map(([key, note]) => [
            key,
            normalizeNoteRecord(note),
          ])
        );
        setAttachedNotes(normalizedNotes);
      }
    } catch {
      // Ignore invalid saved data and fall back to defaults.
    } finally {
      setHasLoadedStorage(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) {
      return;
    }

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        monthlyMemo,
        attachedNotes,
      })
    );
  }, [attachedNotes, hasLoadedStorage, monthlyMemo]);

  function handleDateClick(day) {
    if (!rangeStart || (rangeStart && rangeEnd)) {
      const noteRecord = normalizeNoteRecord(attachedNotes[getSelectionKey(day, null)]);
      setRangeStart(day);
      setRangeEnd(null);
      setNoteDraft(noteRecord.text);
      setNotePriority(noteRecord.priority);
      return;
    }

    if (day < rangeStart) {
      const noteRecord = normalizeNoteRecord(
        attachedNotes[getSelectionKey(day, rangeStart)]
      );
      setRangeEnd(rangeStart);
      setRangeStart(day);
      setNoteDraft(noteRecord.text);
      setNotePriority(noteRecord.priority);
      return;
    }

    const noteRecord = normalizeNoteRecord(
      attachedNotes[getSelectionKey(rangeStart, day)]
    );
    setRangeEnd(day);
    setNoteDraft(noteRecord.text);
    setNotePriority(noteRecord.priority);
  }

  function handleSaveNote() {
    if (!activeSelectionKey) {
      return;
    }

    const trimmedNote = noteDraft.trim();

    setAttachedNotes((currentNotes) => {
      if (!trimmedNote) {
        const updatedNotes = { ...currentNotes };
        delete updatedNotes[activeSelectionKey];
        return updatedNotes;
      }

      return {
        ...currentNotes,
        [activeSelectionKey]: {
          text: trimmedNote,
          priority: notePriority,
        },
      };
    });
  }

  function handleClearSelectionNote() {
    if (!activeSelectionKey) {
      return;
    }

    setAttachedNotes((currentNotes) => {
      const updatedNotes = { ...currentNotes };
      delete updatedNotes[activeSelectionKey];
      return updatedNotes;
    });
    setNoteDraft("");
    setNotePriority("medium");
  }

  function handleDeleteSavedNote(noteKey) {
    setAttachedNotes((currentNotes) => {
      const updatedNotes = { ...currentNotes };
      delete updatedNotes[noteKey];
      return updatedNotes;
    });

    if (noteKey === activeSelectionKey) {
      setNoteDraft("");
      setNotePriority("medium");
    }
  }

  function hasAttachedNote(day) {
    return Object.keys(attachedNotes).some((key) => {
      if (key === `date-${day}`) {
        return true;
      }

      if (!key.startsWith("range-")) {
        return false;
      }

      const [, start, end] = key.split("-");
      return day >= Number(start) && day <= Number(end);
    });
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#b89579_0%,#d8c0ab_34%,#f3ebe1_100%)] px-3 py-6 text-stone-900 sm:px-6 sm:py-8 lg:px-10">
      <section className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-5 flex w-fit items-center gap-3 rounded-full bg-[#5a3f31]/95 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#f8f1e8] shadow-[0_12px_30px_rgba(72,45,28,0.22)] sm:mb-6 sm:gap-4 sm:px-6 sm:py-3 sm:text-[11px] sm:tracking-[0.32em]">
          <span className="h-3 w-3 rounded-full bg-stone-100" />
          Wall Calendar
          <span className="h-3 w-3 rounded-full bg-stone-100" />
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.68fr_1.32fr] lg:items-start">
          <aside className="order-2 rounded-[1.7rem] border border-[#d2b8a2] bg-[#efe1d2] p-4 shadow-[0_18px_45px_rgba(92,60,38,0.16)] sm:rounded-[2rem] sm:p-6 lg:order-1 lg:sticky lg:top-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-stone-500">
                  Flower Notes
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-stone-900">
                  Side Pad
                </h2>
              </div>
              <div className="h-11 w-11 rounded-full border border-stone-300 bg-white/90 shadow-inner" />
            </div>

            <div className="space-y-4">
              <div className="rounded-[1.4rem] border border-[#dcc6b2] bg-[#fff9f3] p-4 shadow-[0_10px_25px_rgba(91,68,40,0.08)]">
                <div className="mb-3 h-2 w-16 rounded-full bg-[#b8815f]" />
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                  Monthly Memo 🌸
                </p>
                <textarea
                  value={monthlyMemo}
                  onChange={(event) => setMonthlyMemo(event.target.value)}
                  className="mt-3 min-h-32 w-full resize-none rounded-[1rem] border border-[#dcc7b4] bg-[#fffaf5] px-4 py-3 text-sm leading-7 text-stone-600 outline-none transition focus:border-[#a86f4c] focus:ring-2 focus:ring-[#e8cdb7]"
                  placeholder="Write a memo for the whole month..."
                />
              </div>
            </div>

            <div className="mt-6 rounded-[1.4rem] border border-dashed border-[#cdb29c] bg-[#fff7ee]/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Selected Range 🌸
              </p>
              <p className="mt-3 text-sm leading-7 text-stone-600">
                {selectionLabel}
              </p>
              <p className="mt-3 text-xs leading-6 text-stone-500">
                Click once for the start date, then click again for the end
                date. Clicking a new day after a full selection starts a new
                range.
              </p>
            </div>

            <div className="mt-6 rounded-[1.4rem] border border-[#d9c2ad] bg-[#fff6ec] p-4 shadow-[0_10px_25px_rgba(91,68,40,0.08)]">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Note for Selection 🌸
              </p>
              <h3 className="mt-2 text-lg font-semibold text-stone-900">
                {activeSelectionTitle}
              </h3>
              <textarea
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                className="mt-4 min-h-28 w-full resize-none rounded-[1rem] border border-[#dcc7b4] bg-[#fffdf9] px-4 py-3 text-sm leading-7 text-stone-600 outline-none transition focus:border-[#a86f4c] focus:ring-2 focus:ring-[#e8cdb7]"
                placeholder="Attach a note to this day or selected range..."
              />
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                  Priority Level
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {priorityOptions.map((option) => {
                    const isActive = notePriority === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setNotePriority(option.value)}
                        className={`min-h-10 rounded-full px-4 py-2 text-sm font-medium transition ${
                          isActive
                            ? `${option.className} ring-2 ring-[#8f6247]/25`
                            : "border border-[#ccb29c] bg-[#fffaf5] text-stone-600"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="min-h-11 rounded-full bg-[#6d4b38] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5f4030]"
                >
                  Save Note
                </button>
                <button
                  type="button"
                  onClick={handleClearSelectionNote}
                  className="min-h-11 rounded-full border border-[#ccb29c] bg-[#fffaf5] px-4 py-2 text-sm font-medium text-stone-600 transition hover:border-[#b89277]"
                >
                  Clear Note
                </button>
              </div>
              <p className="mt-3 text-xs leading-6 text-stone-500">
                {savedSelectionNote?.text
                  ? "A note is currently attached to this selection."
                  : "No saved note for this selection yet."}
              </p>
            </div>

            <div className="mt-6 rounded-[1.4rem] border border-[#d9c2ad] bg-[#fffaf4]/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
                Saved Notes 🌸
              </p>
              <div className="mt-4 space-y-3">
                {savedNotesList.length ? (
                  savedNotesList.map((item) => (
                    <div
                      key={item.key}
                      className="rounded-[1rem] border border-[#e3d0bf] bg-[#fffdf9] p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-stone-800">
                          {item.label}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                            getPriorityMeta(item.priority).className
                          }`}
                        >
                          {getPriorityMeta(item.priority).label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-stone-600">
                        {item.note}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedNote(item.key)}
                        className="mt-3 min-h-10 rounded-full border border-[#d6b8a1] bg-[#fff5eb] px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8a5a3e] transition hover:border-[#b98c71] hover:bg-[#f9e8d8]"
                      >
                        Delete Note
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm leading-6 text-stone-500">
                    Save a note for a day or range and it will appear here.
                  </p>
                )}
              </div>
            </div>
          </aside>

          <div className="relative order-1 lg:order-2">
            <div className="absolute left-1/2 top-0 z-10 hidden -translate-x-1/2 gap-20 sm:flex">
              <span className="h-6 w-6 rounded-full border-4 border-stone-400 bg-stone-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.14)]" />
              <span className="h-6 w-6 rounded-full border-4 border-stone-400 bg-stone-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.14)]" />
            </div>

            <article className="overflow-hidden rounded-[1.8rem] border border-[#ccb19a] bg-[#fcf6ef] pt-5 shadow-[0_28px_70px_rgba(92,60,38,0.2)] sm:rounded-[2.2rem] sm:pt-8">
              <div className="border-b border-[#d8c1ac] bg-[#f6ebdf] px-4 pb-4 sm:px-7 sm:pb-7">
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-stone-500">
                      2026 Collection
                    </p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-[0.08em] text-stone-900 sm:text-5xl">
                      APRIL
                    </h1>
                  </div>
                  <div className="w-fit rounded-full border border-[#cfb39c] bg-[#fff8f1] px-4 py-2 text-sm font-medium text-stone-600">
                    Thoughtful Month
                  </div>
                </div>

                <div className="rounded-[1.5rem] border border-[#d8c0aa] bg-[#e5d2be] p-3 sm:rounded-[1.8rem] sm:p-5">
                  <div className="[perspective:1400px]">
                    <button
                      type="button"
                      onClick={() => setShowQuoteCard((current) => !current)}
                      className="block w-full text-left"
                      aria-pressed={showQuoteCard}
                      aria-label={
                        showQuoteCard
                          ? "Show calendar image"
                          : "Show quote of the month"
                      }
                    >
                      <div
                        className={`relative h-[17rem] w-full [transform-style:preserve-3d] transition-transform duration-700 ease-out sm:h-[24rem] lg:h-[28rem] ${
                          showQuoteCard ? "[transform:rotateY(180deg)]" : ""
                        }`}
                      >
                      <div className="absolute inset-0 overflow-hidden rounded-[1.2rem] bg-[#d8bea6] [backface-visibility:hidden] sm:rounded-[1.4rem]">
                        <Image
                          src="/brown_flower.jpg"
                          alt="Brown floral arrangement for the monthly wall calendar"
                          fill
                          priority
                          className={`object-cover transition-transform duration-700 ease-out ${
                            showQuoteCard ? "scale-100" : "scale-[1.04]"
                          }`}
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(70,43,30,0.02)_0%,rgba(70,43,30,0.45)_100%)]" />
                        <div className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#fff8f1]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#6e4834] shadow-[0_8px_20px_rgba(73,48,35,0.12)] backdrop-blur-sm sm:left-5 sm:top-5">
                          Tap To Reveal
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-4 text-[#fff8f1] sm:p-6">
                          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#f3dfcf]">
                            Quote Of The Month
                          </p>
                          <p className="mt-2 max-w-sm text-lg font-medium leading-8 drop-shadow-[0_4px_10px_rgba(0,0,0,0.18)] sm:text-xl">
                            Let the quiet seasons teach you how to bloom with
                            intention.
                          </p>
                        </div>
                      </div>

                      <div className="absolute inset-0 flex [transform:rotateY(180deg)] [backface-visibility:hidden] items-center justify-center overflow-hidden rounded-[1.2rem] border border-[#b78969] bg-[radial-gradient(circle_at_top,#e9cdb6_0%,#b57c58_42%,#5c3829_100%)] p-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] sm:rounded-[1.4rem] sm:p-10">
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(58,34,24,0.12)_0%,rgba(58,34,24,0.55)_100%)]" />
                        <div className="absolute left-6 top-6 h-16 w-16 rounded-full border border-white/15 bg-white/8 blur-[2px]" />
                        <div className="absolute bottom-8 right-8 h-24 w-24 rounded-full border border-white/10 bg-[#fff4ea]/8 blur-[6px]" />
                        <div className="relative max-w-md text-[#fffdf9]">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.36em] text-[#fff0e1]">
                            Quote Of The Month
                          </p>
                          <p className="mt-5 text-2xl font-semibold leading-10 text-white drop-shadow-[0_4px_14px_rgba(33,18,12,0.38)] sm:text-3xl sm:leading-[3.2rem]">
                            "Growth does not rush. It opens when the season is
                            ready."
                          </p>
                          <p className="mt-5 text-sm leading-7 text-[#fff4ea] drop-shadow-[0_2px_10px_rgba(33,18,12,0.28)]">
                            Keep a gentle pace this month. Pick your range,
                            note what matters, and let the calendar hold the
                            rest.
                          </p>
                        </div>
                      </div>
                    </div>
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#fffaf4] px-3 py-4 sm:px-7 sm:py-7">
                <div className="mb-5 flex flex-col gap-4 border-b border-[#decab8] pb-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.32em] text-stone-500">
                      Monthly Grid
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-stone-900 sm:text-3xl">
                      April 2026
                    </h2>
                  </div>
                  <p className="max-w-xs text-sm leading-6 text-stone-500">
                    Select a start and end date right on the calendar. The
                    range fills in between them like a marked paper calendar.
                  </p>
                </div>

                <div className="mb-4 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500 sm:gap-3 sm:text-xs sm:tracking-[0.22em]">
                  <div className="rounded-full bg-[#7f5139] px-3 py-2 text-white">
                    Start Date
                  </div>
                  <div className="rounded-full bg-[#a76a4b] px-3 py-2 text-white">
                    End Date
                  </div>
                  <div className="rounded-full bg-[#e4c8b3] px-3 py-2 text-stone-700">
                    In Between
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-500 sm:gap-3 sm:text-[11px] sm:tracking-[0.26em]">
                  {weekdays.map((weekday) => (
                    <div key={weekday} className="py-2">
                      {weekday}
                    </div>
                  ))}
                </div>

                <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-3">
                  {calendarCells.map((day, index) => {
                    if (!day) {
                      return (
                        <div
                          key={`empty-${index}`}
                          className="min-h-18 rounded-[0.9rem] border border-transparent bg-[#f2e7da] sm:min-h-28 sm:rounded-[1.2rem]"
                        />
                      );
                    }

                    const isStart = day === rangeStart;
                    const isEnd = day === rangeEnd;
                    const isSingleDay = isStart && !rangeEnd;
                    const isInRange =
                      rangeStart && rangeEnd && day > rangeStart && day < rangeEnd;
                    const showsNote = hasAttachedNote(day);

                    let cellClass =
                      "border-[#dfcdbd] bg-[#fffdf9] text-stone-700 hover:border-[#b78d71] hover:bg-[#f9ede1]";

                    if (isInRange) {
                      cellClass =
                        "border-[#e2c7b1] bg-[#efd9c8] text-stone-800 hover:border-[#c69a7d]";
                    }

                    if (isStart || isSingleDay) {
                      cellClass =
                        "border-[#7f5139] bg-[#7f5139] text-white shadow-[0_10px_22px_rgba(127,81,57,0.24)] hover:bg-[#714632]";
                    }

                    if (isEnd) {
                      cellClass =
                        "border-[#a76a4b] bg-[#a76a4b] text-white shadow-[0_10px_22px_rgba(167,106,75,0.24)] hover:bg-[#945d42]";
                    }

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDateClick(day)}
                        className={`min-h-18 rounded-[0.9rem] border px-2 py-2 text-left text-xs transition-colors active:scale-[0.99] sm:min-h-28 sm:rounded-[1.2rem] sm:p-3 sm:text-sm ${cellClass}`}
                        aria-pressed={isStart || isEnd || isInRange}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="block font-semibold">{day}</span>
                          {showsNote ? (
                            <span className="mt-0.5 h-2 w-2 rounded-full bg-current opacity-80 sm:h-2.5 sm:w-2.5" />
                          ) : null}
                        </div>
                        <span className="mt-4 block text-[9px] uppercase tracking-[0.12em] opacity-80 sm:mt-10 sm:text-[10px] sm:tracking-[0.22em]">
                          {isStart || isSingleDay
                            ? "Start"
                            : isEnd
                              ? "End"
                              : isInRange
                                ? "Range"
                                : "Open"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
