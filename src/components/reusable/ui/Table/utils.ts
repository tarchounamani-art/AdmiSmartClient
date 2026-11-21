import type { MouseEvent, MouseEventHandler, ReactNode } from "react";
import type { buttonVariants } from "../Button";
import type { VariantProps } from "class-variance-authority";

export type CellValue = string | number | boolean | null;

export interface BaseRow {
    id: number;
}

export interface TableFilterOption {
    label: string;
    value: string;
}

export interface SelectTableFilter {
    type: "select";
    key: string;
    label: string;
    value: string;
    options: readonly TableFilterOption[];
    onChange: (value: string) => void;
}

export type TableFilter = SelectTableFilter;

export interface TableTooltipProps {
    search?: {
        label: string;
        onChange: (value: string) => void;
    },
    filters?: TableFilter[];
    primaryAction?:
    | {
        type: "button";
        label: string;
        icon?: string;
        onClick: MouseEventHandler<HTMLButtonElement>;
    }
    | {
        type: "link";
        label: string;
        icon?: string;
        to: string;
    };
}

export interface TableContentProps<T extends BaseRow> {
    columns: ColumnProp<T>[];
    rows: T[];
}


export interface TableDataProps<T extends BaseRow> {
    content: TableContentProps<T>;
    tooltip?: TableTooltipProps;
}


export interface DataColumn<T extends BaseRow> {
    type?: "data";
    key: string;
    label: string;
    accessorKey: keyof T;
    render?: (row: T) => ReactNode;
}

export interface ActionsColumn<T extends BaseRow> {
    type: "actions";
    key: string;
    label: string;
    actions: RowAction<T>[];
}

export type ColumnProp<T extends BaseRow> = DataColumn<T> | ActionsColumn<T>;

export interface RowAction<T extends BaseRow> {
    key: string;
    label: string;
    icon?: string;
    variant?: VariantProps<typeof buttonVariants>["variant"];
    className?:string;
    isVisible?: (row: T) => boolean;
    onClick: (row: T, event: MouseEvent<HTMLButtonElement>) => void;
}


export interface TableHeaderProp<T extends BaseRow> {
    column: ColumnProp<T>;
}


export interface TableBodyProps<T extends BaseRow> {
    columns: ColumnProp<T>[];
    rows: T[];
}

export interface TableRowProps<T extends BaseRow> {
    columns: ColumnProp<T>[];
    rowData: T;
}

export interface TableCellProps {
    value?: ReactNode;
}