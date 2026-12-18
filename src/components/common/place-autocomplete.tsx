import { MapPin, Search } from "lucide-react"
import { useState } from "react"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { searchPlaces } from "@/data/places"
import type { Place } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Demo stand-in for the Google Places Autocomplete widget. */
export function PlaceAutocomplete({
  value,
  onChange,
  placeholder = "Search a location",
  tone = "pickup",
  invalid,
}: {
  value?: Place | null
  onChange: (p: Place) => void
  placeholder?: string
  tone?: "pickup" | "drop"
  invalid?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const results = searchPlaces(q)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-invalid={invalid}
          className={cn(
            "flex h-auto min-h-10 w-full items-center gap-3 rounded-lg border bg-background px-3 py-2 text-left text-sm shadow-xs transition hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none aria-invalid:border-destructive",
          )}
        >
          <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white", tone === "pickup" ? "bg-brand" : "bg-signal")}>{tone === "pickup" ? "A" : "B"}</span>
          {value ? (
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{value.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{value.address}</span>
            </span>
          ) : (
            <span className="flex-1 text-muted-foreground">{placeholder}</span>
          )}
          <Search className="size-4 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-72 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Type an area, city or landmark…" value={q} onValueChange={setQ} />
          <CommandList>
            <CommandEmpty>No places found.</CommandEmpty>
            <CommandGroup heading="Suggestions">
              {results.map((p) => (
                <CommandItem
                  key={p.id}
                  value={p.id}
                  onSelect={() => {
                    onChange(p)
                    setOpen(false)
                    setQ("")
                  }}
                  className="gap-3"
                >
                  <MapPin className="size-4 text-muted-foreground" />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{p.name}</div>
                    <div className="truncate text-xs text-muted-foreground">{p.address}</div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          <div className="border-t px-3 py-1.5 text-[10px] text-muted-foreground">Powered by Google Places in production</div>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
