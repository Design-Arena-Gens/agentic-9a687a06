"use client";
import { DndContext, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
// import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { GlassPanel } from "@/app/(components)/GlassPanel";
import { useWatchlist, categories, mediaFilters } from "@/lib/store";
import type { CategoryKey, WatchItem } from "@/lib/types";
import { useMemo, useState, type ReactNode } from "react";
import { clsx } from "clsx";
import { EditPanel } from "@/app/(components)/EditPanel";


function ItemCard({ item, onOpen, category }: { item: WatchItem; onOpen: () => void; category: CategoryKey }) {
  return (
    <DraggableItem item={item} category={category}>
      <button onClick={onOpen} className="group relative rounded-xl overflow-hidden border border-white/10 bg-white/5 hover:bg-white/10 transition w-full">
        <img src={item.posterUrl || "/seed/placeholder.jpg"} alt="" className="w-full aspect-[2/3] object-cover" />
        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 to-transparent text-left">
          <div className="text-sm font-semibold truncate">{item.title}</div>
          {item.rating ? <div className="text-xs text-white/80">★ {item.rating}/10</div> : <div className="text-xs text-white/50">No score</div>}
        </div>
        <div className="absolute inset-0 ring-2 ring-white/0 group-hover:ring-white/20 rounded-xl transition" />
      </button>
    </DraggableItem>
  );
}

function CategoryColumn({
  category,
  items,
  filter,
  onOpen,
}: {
  category: CategoryKey;
  items: WatchItem[];
  filter: "all" | "movie" | "tv";
  onOpen: (item: WatchItem, category: CategoryKey) => void;
}) {
  const filtered = useMemo(
    () => items.filter((i) => (filter === "all" ? true : i.type === filter)),
    [items, filter]
  );

  return (
    <div>
      <div className="grid grid-cols-4 gap-3">
        {filtered.map((it) => (
          <ItemCard key={it.id} item={it} category={category} onOpen={() => onOpen(it, category)} />
        ))}
      </div>
    </div>
  );
}

export function CategoryBoard() {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const state = useWatchlist();
  const [filterByCat, setFilterByCat] = useState<Record<CategoryKey, "all" | "movie" | "tv">>({
    currentlyWatching: "all",
    planning: "all",
    watched: "all",
    dropped: "all",
  });
  const [openItem, setOpenItem] = useState<{ item: WatchItem; category: CategoryKey } | null>(null);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const [fromCat, itemId] = String(active.id).split(":");
    const toCat = String(over.id) as CategoryKey;
    if (fromCat && toCat && itemId) {
      if (fromCat === toCat) return;
      state.moveItem(fromCat as CategoryKey, toCat, itemId);
    }
  };

  const itemsByCategory = state.itemsByCategory;

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <GlassPanel key={cat.key} className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-white font-semibold">{cat.title}</div>
              <div className="flex gap-1 bg-white/5 rounded-lg p-1 border border-white/10">
                {mediaFilters.map((f) => (
                  <button
                    key={f.key}
                    className={clsx(
                      "px-2 py-1 rounded-md text-xs",
                      filterByCat[cat.key] === f.key ? "bg-white text-black" : "text-white/70 hover:text-white"
                    )}
                    onClick={() => setFilterByCat((s) => ({ ...s, [cat.key]: f.key }))}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <CategoryDropZone id={cat.key}>
              <CategoryColumn
                category={cat.key}
                items={itemsByCategory[cat.key]}
                filter={filterByCat[cat.key]}
                onOpen={(item) => setOpenItem({ item, category: cat.key })}
              />
            </CategoryDropZone>
          </GlassPanel>
        ))}
      </div>
      <EditPanel open={!!openItem} onClose={() => setOpenItem(null)} item={openItem?.item ?? null} category={openItem?.category ?? null} />
    </DndContext>
  );
}

import { useDroppable, useDraggable } from "@dnd-kit/core";

function CategoryDropZone({ id, children }: { id: CategoryKey; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={clsx(isOver ? "outline outline-2 outline-white/30 rounded-xl" : "")}>{children}</div>
  );
}

export function DraggableItem({ item, category, children }: { item: WatchItem; category: CategoryKey; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: `${category}:${item.id}` });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className={clsx(isDragging && "opacity-50")}>{children}</div>
  );
}
