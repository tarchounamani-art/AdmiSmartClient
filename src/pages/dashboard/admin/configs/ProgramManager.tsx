import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "react-toastify";
import type {
  CatalogInput,
  Criterion,
  Dimension,
  Program,
  ProgramInput,
} from "@/entities/Program";
import { programService } from "@/services/programService";

type View = "programs" | "dimensions" | "criteria";
type CatalogItem = Dimension | Criterion;

interface CriterionDraft {
  criterionId: string;
  criteriaWeight: string;
  order: string;
  isActive: boolean;
}

interface DimensionDraft {
  dimensionId: string;
  dimensionWeight: string;
  criteria: CriterionDraft[];
  newCriterionId: string;
}

interface ProgramDraft {
  name: string;
  description: string;
  dimensions: DimensionDraft[];
}

const emptyCatalog: CatalogInput = { name: "", description: "", isActive: true };

export default function ProgramManager() {
  const [view, setView] = useState<View>("programs");
  const [programs, setPrograms] = useState<Program[]>([]);
  const [dimensions, setDimensions] = useState<Dimension[]>([]);
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [programDraft, setProgramDraft] = useState<ProgramDraft | null>(null);
  const [editingProgramId, setEditingProgramId] = useState<number | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [programRows, dimensionRows, criterionRows] = await Promise.all([
        programService.getPrograms(),
        programService.getDimensions(),
        programService.getCriteria(),
      ]);
      setPrograms(programRows);
      setDimensions(dimensionRows);
      setCriteria(criterionRows);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not load program settings.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const saveProgram = async (payload: ProgramInput, id?: number) => {
    try {
      if (id) {
        await programService.updateProgram(id, payload);
        toast.success("Program updated.");
      } else {
        await programService.createProgram(payload);
        toast.success("Program created.");
      }
      setProgramDraft(null);
      setEditingProgramId(null);
      await loadData();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not save program.");
    }
  };

  const removeProgram = async (program: Program) => {
    if (!window.confirm(`Delete "${program.name}"? This cannot be undone.`)) return;
    try {
      await programService.deleteProgram(program.id);
      toast.success("Program deleted.");
      await loadData();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not delete program.");
    }
  };

  const saveCatalog = async (kind: "dimension" | "criterion", id: number | null, payload: CatalogInput) => {
    try {
      if (kind === "dimension") {
        if (id) await programService.updateDimension(id, payload);
        else await programService.createDimension(payload);
      } else if (id) {
        await programService.updateCriterion(id, payload);
      } else {
        await programService.createCriterion(payload);
      }
      toast.success(`${kind === "dimension" ? "Dimension" : "Criterion"} ${id ? "updated" : "created"}.`);
      await loadData();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : `Could not save ${kind}.`);
      throw error;
    }
  };

  const removeCatalogItem = async (kind: "dimension" | "criterion", item: CatalogItem) => {
    if (!window.confirm(`Delete "${item.name}"? Existing program assignments will be removed.`)) return;
    try {
      if (kind === "dimension") await programService.deleteDimension(item.id);
      else await programService.deleteCriterion(item.id);
      toast.success(`${kind === "dimension" ? "Dimension" : "Criterion"} deleted.`);
      await loadData();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : `Could not delete ${kind}.`);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 md:p-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Administration / Configs</p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground">Program setup</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Manage programs and the dimensions and criteria used to assess them.</p>
        </div>
        {view === "programs" && !programDraft && (
          <button type="button" onClick={() => { setEditingProgramId(null); setProgramDraft({ name: "", description: "", dimensions: [] }); }} className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/85">
            <Plus size={16} aria-hidden="true" /> New program
          </button>
        )}
      </header>

      <div className="mb-6 flex w-full max-w-xl border-b border-border" role="tablist" aria-label="Program configuration">
        <TabButton active={view === "programs"} onClick={() => { setView("programs"); setProgramDraft(null); setEditingProgramId(null); }}>Programs</TabButton>
        <TabButton active={view === "dimensions"} onClick={() => { setView("dimensions"); setProgramDraft(null); setEditingProgramId(null); }}>Dimensions</TabButton>
        <TabButton active={view === "criteria"} onClick={() => { setView("criteria"); setProgramDraft(null); setEditingProgramId(null); }}>Criteria</TabButton>
      </div>

      {view === "programs" && (
        <>
          {programDraft && (
            <ProgramEditor
              initial={programDraft}
              dimensions={dimensions}
              criteria={criteria}
              editingId={editingProgramId ?? undefined}
              onCancel={() => { setProgramDraft(null); setEditingProgramId(null); }}
              onSave={saveProgram}
            />
          )}
          {isLoading ? <p className="py-10 text-sm text-muted-foreground">Loading programs...</p> : (
            <div className="border-t border-border">
              {programs.length === 0 ? (
                <p className="py-10 text-sm text-muted-foreground">No programs yet. Create one to start building an assessment.</p>
              ) : programs.map((program) => (
                <article key={program.id} className="flex flex-col gap-4 border-b border-border py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h2 className="font-semibold text-foreground">{program.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{program.description || "No description"}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {(program.programDimensions ?? []).length} dimensions / {(program.programDimensions ?? []).reduce((total, item) => total + (item.criteria?.length ?? 0), 0)} criteria
                    </p>
                    {(program.programDimensions ?? []).length > 0 && (
                      <div className="mt-4 space-y-3">
                        {program.programDimensions.map((dimensionAssignment) => (
                          <section key={dimensionAssignment.dimensionId} className="border-l-2 border-border pl-3">
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                              <h3 className="text-sm font-medium text-foreground">{dimensionAssignment.dimension.name}</h3>
                              <span className="text-xs text-muted-foreground">Dimension weight: {dimensionAssignment.dimensionWeight}</span>
                            </div>
                            {dimensionAssignment.criteria.length > 0 ? (
                              <ul className="mt-1.5 space-y-1">
                                {dimensionAssignment.criteria.map((criterionAssignment) => (
                                  <li key={criterionAssignment.criterionId} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                                    <span className="text-foreground">{criterionAssignment.criterion.name}</span>
                                    <span className="text-xs text-muted-foreground">Weight: {criterionAssignment.criteriaWeight} / Order: {criterionAssignment.order}</span>
                                    {!criterionAssignment.isActive && <span className="text-xs text-amber-700">Inactive</span>}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-1 text-xs text-muted-foreground">No criteria assigned to this dimension.</p>
                            )}
                          </section>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" aria-label={`Edit ${program.name}`} title="Edit program" onClick={() => { setEditingProgramId(program.id); setProgramDraft(toDraft(program)); }} className="inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted"><Pencil size={16} /></button>
                    <button type="button" aria-label={`Delete ${program.name}`} title="Delete program" onClick={() => void removeProgram(program)} className="inline-flex size-9 items-center justify-center rounded-md border border-border text-destructive hover:bg-destructive/10"><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {view === "dimensions" && (
        <CatalogManager kind="dimension" items={dimensions} onSave={saveCatalog} onDelete={removeCatalogItem} />
      )}
      {view === "criteria" && (
        <CatalogManager kind="criterion" items={criteria} onSave={saveCatalog} onDelete={removeCatalogItem} />
      )}
    </section>
  );
}

function toDraft(program: Program): ProgramDraft {
  return {
    name: program.name,
    description: program.description ?? "",
    dimensions: (program.programDimensions ?? []).map((assignment) => ({
      dimensionId: String(assignment.dimensionId),
      dimensionWeight: String(assignment.dimensionWeight ?? 0),
      newCriterionId: "",
      criteria: (assignment.criteria ?? []).map((criterion) => ({
        criterionId: String(criterion.criterionId),
        criteriaWeight: String(criterion.criteriaWeight),
        order: String(criterion.order),
        isActive: criterion.isActive,
      })),
    })),
  };
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick} className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
      {children}
    </button>
  );
}

function ProgramEditor({
  initial,
  dimensions,
  criteria,
  editingId,
  onCancel,
  onSave,
}: {
  initial: ProgramDraft;
  dimensions: Dimension[];
  criteria: Criterion[];
  editingId?: number;
  onCancel: () => void;
  onSave: (payload: ProgramInput, id?: number) => Promise<void>;
}) {
  const [draft, setDraft] = useState(initial);
  const [dimensionToAdd, setDimensionToAdd] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const updateDimension = (index: number, patch: Partial<DimensionDraft>) => {
    setDraft((current) => ({
      ...current,
      dimensions: current.dimensions.map((dimension, currentIndex) => currentIndex === index ? { ...dimension, ...patch } : dimension),
    }));
  };

  const addDimension = () => {
    if (!dimensionToAdd) return;
    setDraft((current) => ({ ...current, dimensions: [...current.dimensions, { dimensionId: dimensionToAdd, dimensionWeight: "1", criteria: [], newCriterionId: "" }] }));
    setDimensionToAdd("");
  };

  const addCriterion = (dimensionIndex: number) => {
    const dimension = draft.dimensions[dimensionIndex];
    if (!dimension.newCriterionId) return;
    updateDimension(dimensionIndex, {
      criteria: [...dimension.criteria, { criterionId: dimension.newCriterionId, criteriaWeight: "1", order: String(dimension.criteria.length), isActive: true }],
      newCriterionId: "",
    });
  };

  const updateCriterion = (dimensionIndex: number, criterionIndex: number, patch: Partial<CriterionDraft>) => {
    const dimension = draft.dimensions[dimensionIndex];
    updateDimension(dimensionIndex, {
      criteria: dimension.criteria.map((criterion, currentIndex) => currentIndex === criterionIndex ? { ...criterion, ...patch } : criterion),
    });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    const invalidWeight = draft.dimensions.some((dimension) => dimension.criteria.some((criterion) => !Number.isFinite(Number(criterion.criteriaWeight)) || Number(criterion.criteriaWeight) <= 0));
    if (invalidWeight) {
      toast.error("Each criterion weight must be greater than zero.");
      return;
    }
    const payload: ProgramInput = {
      name: draft.name.trim(),
      description: draft.description.trim(),
      programDimensions: draft.dimensions.map((dimension) => ({
        dimensionId: Number(dimension.dimensionId),
        dimensionWeight: Number(dimension.dimensionWeight) || 0,
        criteria: dimension.criteria.map((criterion) => ({
          criterionId: Number(criterion.criterionId),
          criteriaWeight: Number(criterion.criteriaWeight),
          order: Number(criterion.order) || 0,
          isActive: criterion.isActive,
        })),
      })),
    };
    setIsSaving(true);
    try {
      await onSave(payload, editingId);
    } finally {
      setIsSaving(false);
    }
  };

  const assignedDimensionIds = new Set(draft.dimensions.map((dimension) => dimension.dimensionId));

  return (
    <form onSubmit={submit} className="mb-8 border border-border bg-card p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{editingId ? "Edit program" : "New program"}</h2>
        <button type="button" aria-label="Close program form" onClick={onCancel} className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"><X size={18} /></button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">Program name
          <input required maxLength={150} value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="h-10 rounded-md border border-input bg-background px-3 font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Description
          <input value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} className="h-10 rounded-md border border-input bg-background px-3 font-normal" />
        </label>
      </div>

      <div className="mt-7 border-t border-border pt-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-semibold">Dimensions and criteria</h3>
            <p className="mt-1 text-xs text-muted-foreground">Choose criteria separately for each dimension. A criterion is linked only where you add it.</p>
          </div>
          <div className="flex w-full gap-2 sm:w-auto">
            <select aria-label="Select dimension to add" value={dimensionToAdd} onChange={(event) => setDimensionToAdd(event.target.value)} className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm sm:w-56 sm:flex-none">
              <option value="">Choose a dimension</option>
              {dimensions.filter((dimension) => !assignedDimensionIds.has(String(dimension.id))).map((dimension) => <option key={dimension.id} value={dimension.id}>{dimension.name}</option>)}
            </select>
            <button type="button" disabled={!dimensionToAdd} onClick={addDimension} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"><Plus size={15} /> Add</button>
          </div>
        </div>

        {draft.dimensions.length === 0 ? (
          <p className="border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">No dimensions assigned yet. Add a dimension from the catalog above.</p>
        ) : (
          <div className="space-y-4">
            {draft.dimensions.map((dimension, dimensionIndex) => {
              const dimensionInfo = dimensions.find((item) => String(item.id) === dimension.dimensionId);
              const assignedCriterionIds = new Set(dimension.criteria.map((item) => item.criterionId));
              return (
                <section key={dimension.dimensionId} className="border border-border p-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium">{dimensionInfo?.name ?? `Dimension ${dimension.dimensionId}`}</h4>
                      <label className="mt-3 grid max-w-48 gap-1 text-xs font-medium text-muted-foreground">Dimension weight
                        <input type="number" min="0" step="0.01" value={dimension.dimensionWeight} onChange={(event) => updateDimension(dimensionIndex, { dimensionWeight: event.target.value })} className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground" />
                      </label>
                    </div>
                    <button type="button" onClick={() => setDraft((current) => ({ ...current, dimensions: current.dimensions.filter((_, index) => index !== dimensionIndex) }))} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm text-destructive hover:bg-destructive/10"><Trash2 size={15} /> Remove dimension</button>
                  </div>

                  <div className="mt-4 border-t border-border pt-4">
                    <h5 className="mb-3 text-sm font-medium">Criteria linked to {dimensionInfo?.name ?? "this dimension"}</h5>
                    <div className="mb-3 flex gap-2">
                      <select aria-label={`Select criterion for ${dimensionInfo?.name ?? "dimension"}`} value={dimension.newCriterionId} onChange={(event) => updateDimension(dimensionIndex, { newCriterionId: event.target.value })} className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm">
                        <option value="">Choose a criterion</option>
                        {criteria.filter((criterion) => !assignedCriterionIds.has(String(criterion.id))).map((criterion) => <option key={criterion.id} value={criterion.id}>{criterion.name}</option>)}
                      </select>
                      <button type="button" disabled={!dimension.newCriterionId} onClick={() => addCriterion(dimensionIndex)} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"><Plus size={15} /> Add</button>
                    </div>
                    {dimension.criteria.length === 0 ? <p className="text-xs text-muted-foreground">No criteria assigned.</p> : (
                      <div className="divide-y divide-border">
                        {dimension.criteria.map((criterion, criterionIndex) => {
                          const info = criteria.find((item) => String(item.id) === criterion.criterionId);
                          return (
                            <div key={criterion.criterionId} className="grid items-end gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_120px_100px_auto_auto]">
                              <div className="min-w-0"><p className="truncate text-sm font-medium">{info?.name ?? `Criterion ${criterion.criterionId}`}</p><p className="truncate text-xs text-muted-foreground">{info?.description || ""}</p></div>
                              <label className="grid gap-1 text-xs text-muted-foreground">Weight<input type="number" min="0.01" step="0.01" required value={criterion.criteriaWeight} onChange={(event) => updateCriterion(dimensionIndex, criterionIndex, { criteriaWeight: event.target.value })} className="h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground" /></label>
                              <label className="grid gap-1 text-xs text-muted-foreground">Order<input type="number" min="0" step="1" value={criterion.order} onChange={(event) => updateCriterion(dimensionIndex, criterionIndex, { order: event.target.value })} className="h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground" /></label>
                              <label className="flex h-8 items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={criterion.isActive} onChange={(event) => updateCriterion(dimensionIndex, criterionIndex, { isActive: event.target.checked })} className="accent-primary" /> Active</label>
                              <button type="button" aria-label={`Remove ${info?.name ?? "criterion"}`} onClick={() => updateDimension(dimensionIndex, { criteria: dimension.criteria.filter((_, index) => index !== criterionIndex) })} className="inline-flex size-8 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"><X size={16} /></button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
      <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
        <button type="button" onClick={onCancel} className="h-9 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted">Cancel</button>
        <button type="submit" disabled={isSaving} className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/85 disabled:opacity-50"><Save size={15} /> {isSaving ? "Saving..." : "Save program"}</button>
      </div>
    </form>
  );
}

function CatalogManager({
  kind,
  items,
  onSave,
  onDelete,
}: {
  kind: "dimension" | "criterion";
  items: CatalogItem[];
  onSave: (kind: "dimension" | "criterion", id: number | null, payload: CatalogInput) => Promise<void>;
  onDelete: (kind: "dimension" | "criterion", item: CatalogItem) => Promise<void>;
}) {
  const [form, setForm] = useState<CatalogInput>(emptyCatalog);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const title = kind === "dimension" ? "Dimension" : "Criterion";

  const edit = (item: CatalogItem) => {
    setEditingId(item.id);
    setForm({ name: item.name, description: item.description ?? "", isActive: item.isActive });
  };

  const cancel = () => {
    setEditingId(null);
    setForm(emptyCatalog);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await onSave(kind, editingId, { ...form, name: form.name.trim(), description: form.description.trim() });
      cancel();
    } catch {
      return;
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(260px,360px)_minmax(0,1fr)]">
      <form onSubmit={submit} className="h-fit border border-border bg-card p-4 sm:p-5">
        <h2 className="mb-4 font-semibold">{editingId ? `Edit ${title.toLowerCase()}` : `New ${title.toLowerCase()}`}</h2>
        <label className="mb-4 grid gap-1.5 text-sm font-medium">Name
          <input required maxLength={150} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="h-10 rounded-md border border-input bg-background px-3 font-normal" />
        </label>
        <label className="mb-4 grid gap-1.5 text-sm font-medium">Description
          <textarea rows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="resize-y rounded-md border border-input bg-background px-3 py-2 font-normal" />
        </label>
        <label className="mb-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} className="accent-primary" /> Active</label>
        <div className="flex gap-2">
          <button type="submit" disabled={isSaving} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/85 disabled:opacity-50"><Check size={15} /> {isSaving ? "Saving..." : editingId ? "Save changes" : `Create ${title.toLowerCase()}`}</button>
          {editingId && <button type="button" onClick={cancel} aria-label="Cancel edit" className="inline-flex size-9 items-center justify-center rounded-md border border-border hover:bg-muted"><X size={16} /></button>}
        </div>
      </form>

      <div className="min-w-0 border-t border-border">
        <div className="flex items-center justify-between border-b border-border py-3"><h2 className="font-semibold">{title}s</h2><span className="text-xs text-muted-foreground">{items.length} total</span></div>
        {items.length === 0 ? <p className="py-8 text-sm text-muted-foreground">No {title.toLowerCase()}s created.</p> : items.map((item) => (
          <article key={item.id} className="flex items-start justify-between gap-4 border-b border-border py-4">
            <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-medium">{item.name}</h3><span className={`text-xs ${item.isActive ? "text-emerald-700" : "text-muted-foreground"}`}>{item.isActive ? "Active" : "Inactive"}</span></div><p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{item.description || "No description"}</p></div>
            <div className="flex shrink-0 gap-1">
              <button type="button" aria-label={`Edit ${item.name}`} onClick={() => edit(item)} className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><Pencil size={15} /></button>
              <button type="button" aria-label={`Delete ${item.name}`} onClick={() => void onDelete(kind, item)} className="inline-flex size-8 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"><Trash2 size={15} /></button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
