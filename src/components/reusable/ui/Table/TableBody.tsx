import type { ReactNode } from "react"
import { Icon } from "@iconify/react"
import { Button } from "../Button"
import type { BaseRow, TableBodyProps, TableCellProps, TableRowProps } from "./utils"

export default function TableBody<T extends BaseRow>({ columns, rows }: TableBodyProps<T>) {
    return (
        <tbody>
            {rows.map((row) => (
                <TableRow<T> columns={columns} rowData={row} key={row.id} />
            ))}
        </tbody>
    )
}



export function TableRow<T extends BaseRow>({
    columns,
    rowData
}: TableRowProps<T>) {

    return (
        <tr className="border-b border-border last:border-0 transition-colors hover:bg-gray-50">
            {columns.map((column) => {
                if (column.type === "actions") {
                    return (
                        <TableCell key={column.key} value={(
                            <div className="flex flex-wrap items-center gap-2">
                                {column.actions.filter((action) => action.isVisible?.(rowData) ?? true).map((action) => (
                                    <Button
                                        key={action.key}
                                        variant={action.variant ?? "outline"}
                                        size="sm"
                                        aria-label={action.label}
                                        onClick={(event) => action.onClick(rowData, event)}
                                        className={action.className ?? ""}
                                    >
                                        {action.icon && (
                                            <Icon icon={action.icon} aria-hidden="true" />
                                        )}
                                        <span>{action.label}</span>
                                    </Button>
                                ))}
                            </div>
                        )} />
                    );
                }

                const value = rowData[column.accessorKey];

                return (
                    <TableCell
                        key={column.key}
                        value={column.render ? column.render(rowData) : toCellContent(value)}
                    />
                );
            })}
        </tr>
    );
}


export function TableCell({ value }: TableCellProps) {
    return (
        <td className="border-b border-border px-4 py-3 text-sm text-foreground last:border-0 sm:px-5">
            {value ?? ""}
        </td>
    )
}

function toCellContent(value: unknown): ReactNode {
    if (value === null || value === undefined) return "";
    if (typeof value === "string" || typeof value === "number") return value;
    if (typeof value === "boolean" || typeof value === "bigint") return String(value);
    if (value instanceof Date) return value.toLocaleString();

    try {
        return JSON.stringify(value) ?? String(value);
    } catch {
        return String(value);
    }
}

