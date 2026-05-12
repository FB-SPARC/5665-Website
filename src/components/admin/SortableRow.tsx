"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CSSProperties, ReactNode } from "react";

interface Props {
  id: string;
  children: ReactNode;
  className?: string;
}

/**
 * A <tr> that is draggable via @dnd-kit/sortable.
 * The drag handle is the first <td> rendered by this component.
 * Children should be the remaining <td> cells.
 *
 * Must live inside a <SortableContext> and <DndContext>.
 */
export default function SortableRow({ id, children, className = "" }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <tr ref={setNodeRef} style={style} className={className}>
      {/* Drag handle cell */}
      <td className="px-2 py-3 w-8">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 transition-colors touch-none"
          aria-label="Drag to reorder"
          {...listeners}
          {...attributes}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <circle cx="9" cy="5" r="1.5" />
            <circle cx="15" cy="5" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="19" r="1.5" />
            <circle cx="15" cy="19" r="1.5" />
          </svg>
        </button>
      </td>
      {children}
    </tr>
  );
}
