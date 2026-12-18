import { PencilLine } from "lucide-react"
import { Link } from "react-router-dom"
import { useApp } from "@/store/app-store"
import { cn } from "@/lib/utils"

/**
 * Wraps a public section. When an admin is signed in with "Edit mode" on, the
 * section is outlined and gets a button that opens its editor in the dashboard.
 */
export function Editable({ page, section, children, className, label }: { page: string; section: string; children: React.ReactNode; className?: string; label?: string }) {
  const on = useApp((s) => !!s.adminSession && s.editMode)
  if (!on) return <div className={className}>{children}</div>
  return (
    <div className={cn("group/edit relative outline-2 -outline-offset-2 outline-dashed outline-signal/70", className)}>
      {children}
      <Link
        to={`/admin/content?page=${page}&section=${section}`}
        className="absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 rounded-full bg-signal px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:scale-105"
      >
        <PencilLine className="size-3.5" /> Edit {label ?? section}
      </Link>
    </div>
  )
}
