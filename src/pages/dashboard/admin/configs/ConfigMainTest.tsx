import { useEffect, useState } from "react";
import Table from "@/components/reusable/ui/Table/Table";
import type {
  ColumnProp,
  TableFilter,
  TableContentProps,
  TableDataProps,
} from "@/components/reusable/ui/Table/utils";
import type { ConfigMain, MainQuestionType } from "@/entities/ConfigMain";
import { configMainService } from "@/services/configMainService";
import { toast } from "react-toastify";

type StatusFilter = "all" | "active" | "inactive";
type QuestionTypeFilter = "all" | MainQuestionType;

const questionTypes: MainQuestionType[] = ["QCM", "QROC", "WRITING", "MEDIA"];

export default function ConfigMainTest() {
  const [textSearch, setTextSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [questionTypeFilter, setQuestionTypeFilter] = useState<QuestionTypeFilter>("all");
  const [configs, setConfigs] = useState<ConfigMain[]>([]);

  useEffect(() => {
    const fetchMainConfigs = async () => {
      try {
        const res = await configMainService.getAllConfigMains();
        setConfigs(res);
      } catch (error: unknown) {
        toast.error(error instanceof Error ? error.message : "Failed to fetch main configs.");
      }
    };

    void fetchMainConfigs();
  }, []);

  const handleToggleStatus = async (config: ConfigMain) => {
    try {
      await configMainService.setConfigMainActive(config.id, true);
      setConfigs((currentConfigs) => currentConfigs.map((currentConfig) =>
        ({
          ...currentConfig,
          isActive: currentConfig.id === config.id,
        }),
      ));
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to update main config status.");
    }
  };

  const tableColumns: ColumnProp<ConfigMain>[] = [
    {
      key: "scope",
      label: "Scope",
      accessorKey: "language",
      render: (config) => `${config.language ?? "-"} · ${config.program?.name ?? "No program"}`,
    },
    {
      key: "description",
      label: "Description",
      accessorKey: "description",
      render: (config) => config.description ?? "-",
    },
    {
      key: "questions",
      label: "Questions per type",
      accessorKey: "questionsPerType",
      render: (config) => config.questionsPerType
        ? Object.entries(config.questionsPerType)
          .map(([type, count]) => `${type}: ${count}`)
          .join(", ")
        : "-",
    },
    {
      key: "recording",
      label: "Recorded response",
      accessorKey: "mediaType",
      render: (config) => `${config.mediaType} · ${config.minDurationSeconds}-${config.maxDurationSeconds}s`,
    },
    {
      key: "duration",
      label: "Duration",
      accessorKey: "duration",
      render: (config) => `${config.duration} min`,
    },
    {
      key: "version",
      label: "Version",
      accessorKey: "version",
    },
    {
      key: "status",
      label: "Status",
      accessorKey: "isActive",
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
          isVisible: (config) => !config.isActive,
          onClick: (config) => handleToggleStatus(config),
        },
      ],
    },
  ];

  const search = textSearch.trim().toLowerCase();
  const filteredConfigs = configs.filter((config) => {
    const searchableText = [
      config.description ?? "",
      config.language ?? "",
      config.program?.name ?? "",
      config.questionsPrompt ?? "",
      JSON.stringify(config.questionsPerType ?? {}),
      String(config.duration),
      String(config.version),
    ].join(" ").toLowerCase();
    const matchesStatus = statusFilter === "all" ||
      (config.isActive ? "active" : "inactive") === statusFilter;
    const matchesQuestionType = questionTypeFilter === "all" ||
      (config.questionsPerType?.[questionTypeFilter] ?? 0) > 0;

    return searchableText.includes(search) && matchesStatus && matchesQuestionType;
  });

  const filters: TableFilter[] = [
    {
      type: "select",
      key: "status",
      label: "Status",
      value: statusFilter,
      options: [
        { label: "All statuses", value: "all" },
        { label: "Active", value: "active" },
        { label: "Inactive", value: "inactive" },
      ],
      onChange: (value) => setStatusFilter(value as StatusFilter),
    },
    {
      type: "select",
      key: "question-type",
      label: "Question type",
      value: questionTypeFilter,
      options: [
        { label: "All types", value: "all" },
        ...questionTypes.map((type) => ({
          label: type === "WRITING" ? "Writing" : type === "MEDIA" ? "Recorded response" : type,
          value: type,
        })),
      ],
      onChange: (value) => setQuestionTypeFilter(value as QuestionTypeFilter),
    },
  ];

  const tableContent: TableContentProps<ConfigMain> = {
    columns: tableColumns,
    rows: filteredConfigs,
  };

  const tableData: TableDataProps<ConfigMain> = {
    tooltip: {
      search: {
        label: "Search ...",
        onChange: setTextSearch,
      },
      filters,
      primaryAction: {
        type: "link",
        label: "Add",
        icon: "carbon:add",
        to: "/admin/configs/main/add",
      },
    },
    content: tableContent,
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 md:p-8">
      <header className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Administration
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">
          Main test configurations
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review question distribution, duration, version, and activation status.
        </p>
      </header>
      <Table tooltip={tableData.tooltip} content={tableData.content} />
    </section>
  );
}

function ConfigStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${isActive ? "bg-gray-100 text-black" : "bg-gray-100 text-gray-600"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-red" : "bg-gray-400"}`} />
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
