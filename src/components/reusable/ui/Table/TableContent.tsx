import TableBody from "./TableBody"
import type { BaseRow, ColumnProp, TableContentProps, TableHeaderProp } from "./utils"

export default function TableContent<T extends BaseRow>({columns, rows}: TableContentProps<T>) {
    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                {columns.length > 0 && (
                    <thead className="bg-gray-50">
                        <tr>
                            {columns.map((column: ColumnProp<T>) => (
                                <TableHeader<T> column={column} key={column.key} />
                            ))}
                        </tr>
                    </thead>
                )}
                {columns.length > 0 && rows.length > 0 ? (
                    <TableBody<T> columns={columns} rows={rows} />
                ) : columns.length > 0 ? (
                    <tbody>
                        <tr>
                            <td colSpan={columns.length} className="px-5 py-12 text-center text-sm text-muted-foreground">
                                No configurations found.
                            </td>
                        </tr>
                    </tbody>
                ) : null}
            </table>
        </div>
    )
}



export function TableHeader<T extends BaseRow>({ column }: TableHeaderProp<T>) {
    return (
        <th scope="col" className="whitespace-nowrap border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-5">
            {column.label}
        </th>
    )
}
