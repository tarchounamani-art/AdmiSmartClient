import type { MouseEvent, MouseEventHandler, ReactNode } from "react";
import type { ButtonVariant } from "../Button";

export type CellValue = string | number | boolean | null;

export interface BaseRow {
    id: number;
}

export interface TableTooltipProps {
    search?: {
        label: string;
        onChange: (value: string) => void;
    },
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
    tooltip?: TableTooltipProps;
    content: TableContentProps<T>;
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
    variant?: ButtonVariant;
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