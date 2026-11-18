import TableContent from "./TableContent";
import TableTooltip from "./TableTooltip";
import type { BaseRow, TableDataProps } from "./utils";


export default function Table<T extends BaseRow>({tooltip, content}: TableDataProps<T>) {
    return (
        <div className='h-full w-full bg-white'>

            {tooltip && (
                <TableTooltip {...tooltip}
                />
            ) }

            {content && (
                <TableContent  columns={content.columns}  rows={content.rows}/> 
            ) }


            

        </div>
    )
}
