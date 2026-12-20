import { useState, type HTMLAttributes, type ReactNode } from "react";

export interface TileLayoutItem {
  id: string;
  title?: ReactNode;
  colSpan?: number;
  rowSpan?: number;
  content: ReactNode;
}

export interface TileLayoutProps extends HTMLAttributes<HTMLDivElement> {
  items: TileLayoutItem[];
  columns?: number;
  rowHeight?: number;
  gap?: number;
  reorderable?: boolean;
  onReorder?: (nextItems: TileLayoutItem[]) => void;
}

export function TileLayout({
  items,
  columns = 4,
  rowHeight = 140,
  gap = 12,
  reorderable = false,
  onReorder,
  className = "",
  style,
  ...rest
}: TileLayoutProps) {
  const [dragId, setDragId] = useState<string | null>(null);

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId || !onReorder) return;
    const fromIdx = items.findIndex((i) => i.id === dragId);
    const toIdx = items.findIndex((i) => i.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...items];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorder(next);
    setDragId(null);
  };

  return (
    <div
      className={`ui-tile-layout ${className}`.trim()}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: `${rowHeight}px`,
        gap,
        ...style,
      }}
      {...rest}
    >
      {items.map((item) => (
        <section
          key={item.id}
          draggable={reorderable}
          onDragStart={
            reorderable
              ? (e) => {
                  e.dataTransfer.effectAllowed = "move";
                  try {
                    e.dataTransfer.setData("text/plain", item.id);
                  } catch {
                    // Ignore in synthetic drag environments
                  }
                  setDragId(item.id);
                }
              : undefined
          }
          onDragOver={reorderable ? (e) => e.preventDefault() : undefined}
          onDrop={
            reorderable
              ? (e) => {
                  e.preventDefault();
                  handleDrop(item.id);
                }
              : undefined
          }
          onDragEnd={reorderable ? () => setDragId(null) : undefined}
          className={`ui-tile-layout__tile ${
            reorderable ? "ui-tile-layout__tile--draggable" : ""
          }`.trim()}
          style={{
            gridColumn: item.colSpan ? `span ${Math.min(item.colSpan, columns)}` : undefined,
            gridRow: item.rowSpan ? `span ${item.rowSpan}` : undefined,
          }}
        >
          {item.title ? <div className="ui-tile-layout__header">{item.title}</div> : null}
          <div className="ui-tile-layout__body">{item.content}</div>
        </section>
      ))}
    </div>
  );
}
