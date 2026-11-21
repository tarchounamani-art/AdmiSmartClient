import TableContent from "./TableContent";
import TableTooltip from "./TableTooltip";
import type { BaseRow, TableDataProps } from "./utils";
import { cn } from "cn";


export default function Table<T extends BaseRow>({
    tooltip,
    content,
    className,
}: TableDataProps<T> & { className?: string }) {
    return (
        <div className={cn("w-full overflow-hidden rounded-md border border-border bg-card shadow-sm", className)}>
            {tooltip && <TableTooltip {...tooltip} />}
            {content && <TableContent columns={content.columns} rows={content.rows} />}
        </div>
    )
}
