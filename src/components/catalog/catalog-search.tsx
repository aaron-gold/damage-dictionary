import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CatalogSearch({
  value,
  onSearch,
}: {
  value: string;
  onSearch: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const submitted = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (value === submitted.current) return;
    clearTimeout(timer.current);
    setText(value);
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const change = (next: string, immediate = false) => {
    setText(next);
    clearTimeout(timer.current);
    const submit = () => {
      submitted.current = next;
      onSearch(next);
    };
    if (immediate) submit();
    else timer.current = setTimeout(submit, 180);
  };
  return (
    <div className="relative min-w-0 flex-[1_1_220px]">
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        aria-label="Search damage dictionary"
        placeholder="Search parts or damage types…"
        value={text}
        onChange={(e) => change(e.target.value)}
        className="pl-9 pr-9"
      />
      {text && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-0"
          aria-label="Clear search"
          onClick={() => change("", true)}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
