import { useId } from "react";
import { Link } from "react-router-dom";
import { Button } from "../Button";
import { Input } from "../Input";
import type { TableTooltipProps } from "./utils";
import { Icon } from "@iconify/react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { cn } from "cn";


export default function TableTooltip({
    search,
    filters,
    primaryAction
}: TableTooltipProps) {
    const filterId = useId();

    return (
        <div className="flex w-full flex-col gap-4 border-b border-border bg-card p-4 sm:px-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end">
                {search && (
                    <div className={cn("min-w-0 sm:col-span-2 lg:w-64 lg:flex-none", !filters?.length && "lg:max-w-sm")}>
                    <Input
                        label={search.label}
                        onChange={(event) => search.onChange(event.target.value)}
                        containerClassName="rounded-md border-gray-200 bg-white px-3 py-2 shadow-none focus-within:border-red focus-within:ring-red/15"
                        className="text-sm placeholder:text-gray-400"
                    />
                    </div>
                )}
                {filters?.map((filter) => {
                    switch (filter.type) {
                        case "select": {
                            const id = `${filterId}-${filter.key}`;
                            return (
                                <div className="min-w-0 sm:min-w-0 lg:w-44 lg:flex-none" key={filter.key}>
                                    <label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor={id}>
                                        {filter.label}
                                    </label>
                                    <Select
                                        value={filter.value || null}
                                        onValueChange={(value) => filter.onChange(value ?? "")}
                                    >
                                        <SelectTrigger id={id} className="w-full bg-white">
                                            <SelectValue placeholder={`Select ${filter.label.toLowerCase()}`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {filter.options.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            );
                        }
                    }
                })}
            </div>
            <div className="flex w-full items-center justify-end lg:w-auto lg:shrink-0">
                {primaryAction?.type === "button" && (
                    <Button
                        className="w-full rounded-md sm:w-auto"
                        onClick={primaryAction.onClick}
                    >
                        {primaryAction.icon && (
                            <Icon icon={primaryAction.icon} aria-hidden="true" />
                        )}
                        <span>{primaryAction.label}</span>
                    </Button>
                )}

                {primaryAction?.type === "link" && (
                    <Link
                        to={primaryAction.to}
                        className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-md bg-black px-3 text-sm font-medium text-white transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2 sm:w-auto"
                    >
                        {primaryAction.icon && (
                            <Icon icon={primaryAction.icon} aria-hidden="true" />
                        )}
                        {primaryAction.label}
                    </Link>
                )}
            </div>
        </div>
    )
}
