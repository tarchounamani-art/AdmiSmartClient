import TableBody from "./TableBody"
import type { BaseRow, ColumnProp, TableContentProps, TableHeaderProp } from "./utils"

export default function TableContent<T extends BaseRow>({columns, rows}: TableContentProps<T>) {
    return (
        <table className="border-collapse">
            <thead>
                {columns.length>0 && columns.map((c: ColumnProp<T>) => (
                    <TableHeader<T> column={c} key={c.key} />
                ))}
            </thead>
            {columns.length>0 && rows.length>0 && (
                <TableBody<T> columns={columns} rows={rows} />
            )}
        </table>
    )
}



export function TableHeader<T extends BaseRow>({ column }: TableHeaderProp<T>) {
    return (
        <th className="px-6 py-4 text-caption text-lg border border-gray-700 " key={column.key}>
            {column.label}
        </th>
    )
}
