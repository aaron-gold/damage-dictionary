import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { emptyReview, type ReviewDraft, type ReviewChange } from "./review-model";
import type { DamageLine } from "./types";
interface ReviewContextValue {
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  draft: ReviewDraft;
  update: (change: ReviewChange) => void;
  add: (row: DamageLine) => void;
  clear: () => void;
  exported: boolean;
  markExported: () => void;
  remove: (id: string) => void;
  undoSeverity: (id: string) => void;
}
const ReviewContext = createContext<ReviewContextValue | null>(null);
export function ReviewProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [draft, setDraft] = useState<ReviewDraft>(emptyReview);
  const [exported, setExported] = useState(false);
  const dirty = !exported && draft.changes.length + draft.additions.length > 0;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const update = (change: ReviewChange) => {
    setExported(false);
    setDraft((d) => ({
      ...d,
      changes: [
        ...d.changes.filter((c) => c.id !== change.id),
        { ...d.changes.find((c) => c.id === change.id), ...change },
      ],
    }));
  };
  return (
    <ReviewContext.Provider
      value={{
        enabled,
        setEnabled,
        draft,
        update,
        exported,
        markExported: () => setExported(true),
        remove: (id) => {
          setExported(false);
          setDraft((d) => ({
            changes: d.changes.filter((c) => c.id !== id),
            additions: d.additions.filter((r) => r.id !== id),
          }));
        },
        undoSeverity: (id) => {
          setExported(false);
          setDraft((d) => ({
            ...d,
            changes: d.changes.flatMap((c) => {
              if (c.id !== id) return [c];
              const { severity, reason, ...rest } = c;
              return rest.links?.length || rest.healthy?.length || rest.damaged?.length
                ? [rest]
                : [];
            }),
          }));
        },
        add: (row) => {
          setExported(false);
          setDraft((d) => ({ ...d, additions: [...d.additions, row] }));
        },
        clear: () => {
          setDraft(emptyReview);
          setExported(false);
        },
      }}
    >
      {children}
    </ReviewContext.Provider>
  );
}
export function useReview() {
  const value = useContext(ReviewContext);
  if (!value) throw new Error("Review tools are unavailable");
  return value;
}
