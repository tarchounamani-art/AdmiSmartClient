import { Link } from "react-router-dom";
import Button from "../Button";
import { Input } from "../Input";
import type { TableTooltipProps } from "./utils";
import { Icon } from "@iconify/react";


export default function TableTooltip({
    search,
    primaryAction
}: TableTooltipProps) {
    return (
        <div className="w-full">
            <div className="px-4 py-6 flex justify-between items-center">
                {search && (
                    <Input label={search.label} onChange={((event) => search.onChange(event.target.value))} containerClassName="lg:w-1/6" />
                )}
                {primaryAction?.type === "button" && (
                    <Button
                        label={primaryAction.label}
                        icon={primaryAction.icon}
                        onClick={primaryAction.onClick}
                    />
                )}

                {primaryAction?.type === "link" && (
                    <Link
                        to={primaryAction.to}
                        className="h3 inline-flex items-center gap-2 rounded-3xl border border-red-900 bg-red px-6 py-4 text-white"
                    >
                        {primaryAction.icon && (
                            <Icon icon={primaryAction.icon} />
                        )}
                        {primaryAction.label}
                    </Link>
                )}
            </div>
        </div>
    )
}
