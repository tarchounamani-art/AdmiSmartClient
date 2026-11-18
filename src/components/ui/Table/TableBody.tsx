import type { ReactNode } from "react"
import Button from "../Button"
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
        <tr>
            {columns.map((column) => {
                if (column.type === "actions") {
                    return (
                        <TableCell key={column.key} value={(
                            <div className="flex items-center gap-2">
                                {column.actions.filter((action) => action.isVisible?.(rowData) ?? true).map((action) => (
                                    <Button
                                        key={action.key}
                                        label={action.label}
                                        icon={action.icon}
                                        variant={action.variant}
                                        onClick={(event) => action.onClick(rowData, event)}
                                    />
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
        <td className="px-6 py-4 text-caption text-lg border border-gray-700" >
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

