import { useEffect, useState } from "react";
import Table from "@/components/reusable/ui/Table/Table";
import type { ColumnProp, TableContentProps, TableDataProps } from "@/components/reusable/ui/Table/utils";
import type { Config } from "../../../../entities/Config";
import { configService } from "../../../../services/configLangService";
import { Input } from "@/components/ui/input";


export default function ConfigLangTest() {

  const [textSearch, setTextSearch] = useState("")
  const [inputValue, setInputValue] = useState("");
  const [configs, setConfigs] = useState<Config[]>([])

  useEffect(() => {
    const fetchConfigs = async () => {
      const res = await configService.getAllConfigs();
      console.log('res', res);
      setConfigs(res)

    }

    fetchConfigs();
  }, [textSearch])


  const tableColumns: ColumnProp<Config>[] = [
    {
      key: "lang",
      label: "Language",
      accessorKey: 'language'
    },
    {
      key: "v",
      label: "Version",
      accessorKey: 'version'
    },
    {
      key: "dur",
      label: "Duration",
      accessorKey: 'duration'
    },
    {
      key: "status",
      label: "Status",
      accessorKey: 'isActive',
      render: (config) => <ConfigStatusBadge isActive={config.isActive} />,
    },
    {
      type: "actions",
      key: "actions",
      label: "Actions",
      actions: [
        {
          key: "activate",
          label: "Activate",
          icon: "lucide:check",
          // variant: "primary",
          isVisible: (config) => !config.isActive,
          onClick: (config) => handleToggleStatus(config, true),
        }
      ],
    },
  ]


  const tableContent: TableContentProps<Config> = {
    columns: tableColumns,
    rows: configs
  }


  const tableData: TableDataProps<Config> = {
    tooltip: {
      search: {
        label: "Search ...",
        onChange: (value) => (handleSearch(value))
      },
      primaryAction: {
        type: "link",
        label: 'Add',
        icon: 'carbon:add',
        to: '/admin/configs/lang/add'
      }
    },
    content: tableContent
  }



  const handleSearch = (text: string) => {
    setTextSearch(text);
  }



  const handleToggleStatus = async (config: Config, nextStatus: boolean) => {
    if (config.isActive && !nextStatus) return;

    try {
      await configService.setActive(config.id, nextStatus);
      setConfigs((currentConfigs) => currentConfigs.map((currentConfig) => {
        if (currentConfig.language !== config.language) return currentConfig;
        if (nextStatus) {
          return { ...currentConfig, isActive: currentConfig.id === config.id };
        }
        return currentConfig.id === config.id
          ? { ...currentConfig, isActive: false }
          : currentConfig;
      }));
    } catch (error: unknown) {
      console.error("Failed to update config status", error);

    }
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 md:p-8">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Administration
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          Test configurations
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review versions, duration, and activation status by language.
        </p>
      </header>
      <Table tooltip={tableData.tooltip} content={tableData.content} />
    </section>
  );
}

function ConfigStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${isActive ? "bg-gray-100 text-black" : "bg-gray-100 text-gray-600"
      }`}>
      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-red" : "bg-gray-400"}`} />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
