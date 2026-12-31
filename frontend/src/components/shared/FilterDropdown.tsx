import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, ListFilter } from "lucide-react";

export type FilterOption = {
    label: string;
    value: string;
};

type FilterDropdownProps = {
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
    label: string;
    className?: string;
};

export default function FilterDropdown({
    value,
    options,
    onChange,
    label,
    className = "",
}: FilterDropdownProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const listboxId = useId();
    const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
    const selectedOption = options[selectedIndex];

    useEffect(() => {
        if (!open) return;

        const closeOutside = (event: PointerEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", closeOutside);
        document.addEventListener("keydown", closeOnEscape);
        optionRefs.current[selectedIndex]?.focus();

        return () => {
            document.removeEventListener("pointerdown", closeOutside);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [open, selectedIndex]);

    function choose(option: FilterOption) {
        onChange(option.value);
        setOpen(false);
        triggerRef.current?.focus();
    }

    function handleOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const direction = event.key === "ArrowDown" ? 1 : -1;
            const nextIndex = (index + direction + options.length) % options.length;
            optionRefs.current[nextIndex]?.focus();
        } else if (event.key === "Home") {
            event.preventDefault();
            optionRefs.current[0]?.focus();
        } else if (event.key === "End") {
            event.preventDefault();
            optionRefs.current[options.length - 1]?.focus();
        }
    }

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                ref={triggerRef}
                type="button"
                aria-label={`${label}: ${selectedOption?.label ?? "Select"}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                onClick={() => setOpen((wasOpen) => !wasOpen)}
                onKeyDown={(event) => {
                    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                        event.preventDefault();
                        setOpen(true);
                    }
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-700 shadow-sm outline-none transition hover:border-indigo-200 hover:bg-indigo-50/40 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            >
                <span className="flex min-w-0 items-center gap-2.5">
                    <ListFilter size={16} className="shrink-0 text-indigo-500" />
                    <span className="truncate font-medium">{selectedOption?.label ?? "Select"}</span>
                </span>
                <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div
                    id={listboxId}
                    role="listbox"
                    aria-label={label}
                    className="absolute left-0 top-[calc(100%+0.5rem)] z-50 max-h-72 w-full min-w-48 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 ring-1 ring-black/5"
                >
                    <p className="px-3 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {label}
                    </p>
                    {options.map((option, index) => {
                        const selected = option.value === value;
                        return (
                            <button
                                key={option.value}
                                ref={(element) => { optionRefs.current[index] = element; }}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                tabIndex={0}
                                onClick={() => choose(option)}
                                onKeyDown={(event) => handleOptionKeyDown(event, index)}
                                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                                    selected
                                        ? "bg-indigo-50 font-semibold text-indigo-700"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                }`}
                            >
                                <span className="truncate">{option.label}</span>
                                {selected && <Check size={16} className="shrink-0 text-indigo-600" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
