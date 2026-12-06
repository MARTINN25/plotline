"use client";

import { useMemo, useState } from "react";
import { DndContext, DragEndEvent, DragOverEvent, DragOverlay, DragStartEvent, KeyboardSensor, MouseSensor, TouchSensor, closestCorners, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "motion/react";
import { CalendarDays, MessageSquare, Plus } from "lucide-react";
import { useStore } from "@/components/providers";
import { Avatar, LabelPill, PriorityIcon, StatusIcon, cn, fmtDate } from "@/components/ui";
import { Issue, PEOPLE, STATUSES, Status, TODAY, person } from "@/lib/data";
import { useShell } from "./shell";
import { EMPTY, FilterBar, Filters, applyFilters } from "./filters";
import { Select } from "./menu";

type Group = "status" | "assignee";
interface Col { key: string; name: string; icon: React.ReactNode }

function CardBody({ i, dragging }: { i: Issue; dragging?: boolean }) {
  const p = person(i.assignee);
  const overdue = i.due && new Date(i.due) < TODAY && i.status !== "done";
  const sub = i.subtasks.length ? `${i.subtasks.filter(s => s.done).length}/${i.subtasks.length}` : null;
  return (
    <div className={cn("rounded-lg bg-paper p-3 text-[13.5px] leading-snug shadow-[0_0_0_1px_var(--line)] transition-[box-shadow,transform] duration-200", dragging ? "rotate-[1.5deg] shadow-[0_0_0_1.5px_var(--color-ember),0_20px_36px_-14px_rgba(40,30,15,.4)]" : "group-hover:-translate-y-0.5 group-hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--line)_40%,var(--color-ember))]")}>
      <p className="flex items-center gap-1.5 font-mono text-[11px] text-faint"><PriorityIcon p={i.priority} size={12} />{i.id}<span className="ml-auto"><Avatar p={p} size={20} /></span></p>
      <p className="mt-1.5 font-medium text-ink">{i.title}</p>
      {(i.labels.length > 0 || i.due || sub || i.comments.length > 0) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted">
          {i.labels.slice(0, 2).map(l => <LabelPill key={l} id={l} />)}
          {i.due && <span className={cn("inline-flex items-center gap-1", overdue && "font-semibold text-urgent")}><CalendarDays size={12} />{fmtDate(i.due)}</span>}
          {sub && <span className="inline-flex items-center gap-1"><StatusIcon s={sub.split("/")[0] === sub.split("/")[1] ? "done" : "progress"} size={11} />{sub}</span>}
          {i.comments.length > 0 && <span className="inline-flex items-center gap-1"><MessageSquare size={12} />{i.comments.length}</span>}
        </div>
      )}
    </div>
  );
}

function SortableCard({ i }: { i: Issue }) {
  const { openIssue } = useShell();
  const { highlight } = useStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: i.id, data: { issue: i } });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} {...attributes} {...listeners}
      onClick={() => openIssue(i.id)} onKeyDown={e => { if (e.key === "Enter") openIssue(i.id); }}
      aria-label={`${i.id} ${i.title}. Press space to pick up, Enter to open.`}
      className={cn("group relative cursor-grab touch-manipulation select-none rounded-lg outline-offset-2 active:cursor-grabbing", isDragging && "opacity-0")}>
      {highlight === i.id && <motion.span className="pointer-events-none absolute -inset-1 rounded-[11px] bg-ember/20" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 2.2 }} />}
      <motion.div layout="position" transition={{ type: "spring", stiffness: 500, damping: 40 }}><CardBody i={i} /></motion.div>
    </div>
  );
}

function Column({ col, items, onAdd }: { col: Col; items: Issue[]; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${col.key}` });
  return (
    <section aria-label={col.name} className={cn("flex w-[288px] shrink-0 flex-col rounded-[10px] bg-sunk transition-colors", isOver && "bg-ember-soft")}>
      <header className="flex items-center gap-2 px-3 pb-2 pt-3 text-[13.5px] font-semibold">
        {col.icon}{col.name}<span className="font-medium tabular-nums text-muted">{items.length}</span>
        <button onClick={onAdd} className="ml-auto grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink" aria-label={`New issue in ${col.name}`}><Plus size={15} /></button>
      </header>
      <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-h-[120px] flex-1 flex-col gap-2 px-2 pb-3">
          {items.map(i => <SortableCard key={i.id} i={i} />)}
          {!items.length && <p className="grid flex-1 place-items-center rounded-lg border border-dashed border-line px-4 py-8 text-center text-[13px] text-faint">Drop issues here</p>}
        </div>
      </SortableContext>
    </section>
  );
}

export function Board({ mine }: { mine?: boolean }) {
  const { issues, moveIssue, updateIssue, toast, markTour } = useStore();
  const { team, openCreate } = useShell();
  const [f, setF] = useState<Filters>(mine ? { ...EMPTY, assignee: ["maya"] } : EMPTY);
  const [group, setGroup] = useState<Group>("status");
  const [activeId, setActiveId] = useState<string | null>(null);
  // while dragging, a local copy shows where the card will land
  const [draft, setDraft] = useState<Issue[] | null>(null);

  const source = draft ?? issues;
  const visible = useMemo(() => applyFilters(source, f, team), [source, f, team]);
  const cols: Col[] = group === "status"
    ? STATUSES.map(s => ({ key: s.id, name: s.name, icon: <StatusIcon s={s.id} /> }))
    : [{ key: "", name: "Unassigned", icon: <Avatar p={null} size={18} /> }, ...PEOPLE.map(p => ({ key: p.id, name: p.name.split(" ")[0], icon: <Avatar p={p} size={18} /> }))];
  const keyOf = (i: Issue) => (group === "status" ? i.status : i.assignee ?? "");
  const byCol = (k: string) => visible.filter(i => keyOf(i) === k).sort((a, b) => a.order - b.order);

  // mouse: drag after 5 px; touch: press and hold, so a normal swipe still scrolls the page
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 5 } }), useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const colOfId = (id: string, list: Issue[]) => (id.startsWith("col:") ? id.slice(4) : (() => { const it = list.find(x => x.id === id); return it ? (group === "status" ? it.status : it.assignee ?? "") : null; })());

  const place = (list: Issue[], id: string, colKey: string, beforeId: string | null) => {
    const moving = list.find(i => i.id === id)!;
    const patch = group === "status" ? { status: colKey as Status } : { assignee: colKey || null };
    const rest = list.filter(i => i.id !== id);
    const col = rest.filter(i => (group === "status" ? i.status : i.assignee ?? "") === colKey).sort((a, b) => a.order - b.order);
    const at = beforeId ? col.findIndex(i => i.id === beforeId) : col.length;
    col.splice(at < 0 ? col.length : at, 0, { ...moving, ...patch });
    const order = new Map(col.map((c, k) => [c.id, k]));
    return rest.concat({ ...moving, ...patch }).map(i => (order.has(i.id) ? { ...i, ...(i.id === id ? patch : {}), order: order.get(i.id)! } : i));
  };

  const onStart = (e: DragStartEvent) => { setActiveId(String(e.active.id)); setDraft(issues); };
  const onOver = (e: DragOverEvent) => {
    if (!e.over || !draft) return;
    const a = String(e.active.id), o = String(e.over.id);
    const from = colOfId(a, draft), to = colOfId(o, draft);
    if (to === null || from === null || from === to) return;
    setDraft(place(draft, a, to, o.startsWith("col:") ? null : o));
  };
  const onEnd = (e: DragEndEvent) => {
    const a = String(e.active.id), list = draft ?? issues;
    setActiveId(null); setDraft(null);
    if (!e.over) return;
    const o = String(e.over.id), to = colOfId(o, list); if (to === null) return;
    // final order inside the target column, the same way the sortable list showed it
    let col = list.filter(i => keyOf(i) === to).sort((x, y) => x.order - y.order);
    if (!col.some(i => i.id === a)) col = [...col, list.find(i => i.id === a)!];
    if (!o.startsWith("col:") && o !== a) col = arrayMove(col, col.findIndex(i => i.id === a), col.findIndex(i => i.id === o));
    const before = col[col.findIndex(i => i.id === a) + 1]?.id ?? null;
    const orig = issues.find(i => i.id === a)!;
    if (group === "status") {
      moveIssue(a, to as Status, before);
      if (orig.status !== to) { toast(`${a} moved to ${STATUSES.find(s => s.id === to)!.name}`); markTour("drag"); }
    } else {
      updateIssue(a, { assignee: to || null });
      if ((orig.assignee ?? "") !== to) toast(to ? `${a} assigned to ${person(to)!.name.split(" ")[0]}` : `${a} unassigned`);
    }
  };
  const active = activeId ? source.find(i => i.id === activeId) : null;

  return (
    <div className="flex min-h-[calc(100svh-56px-40px)] flex-col">
      <FilterBar f={f} set={setF} count={visible.length}>
        <span className="text-[13px] text-muted">Group by</span>
        <Select label="Group by" className="w-[130px]" value={group} options={[{ value: "status", label: "Status" }, { value: "assignee", label: "Assignee" }]} onChange={v => setGroup(v as Group)} />
      </FilterBar>
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onStart} onDragOver={onOver} onDragEnd={onEnd} onDragCancel={() => { setActiveId(null); setDraft(null); }}>
        <div className="flex flex-1 gap-3 overflow-x-auto px-5 pb-6 scroll-quiet">
          {cols.map(c => <Column key={c.key} col={c} items={byCol(c.key)} onAdd={() => openCreate(group === "status" ? { status: c.key as Status } : { assignee: c.key || null })} />)}
        </div>
        <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(.23,1,.32,1)" }}>{active ? <CardBody i={active} dragging /> : null}</DragOverlay>
      </DndContext>
    </div>
  );
}
