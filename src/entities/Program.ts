export interface Criterion {
  id: number;
  name: string;
  description?: string | null;
  isActive: boolean;
}

export interface Dimension {
  id: number;
  name: string;
  description?: string | null;
  isActive: boolean;
}

export interface ProgramCriterionAssignment {
  criterionId: number;
  criteriaWeight: number;
  order: number;
  isActive: boolean;
  criterion: Criterion;
}

export interface ProgramDimensionAssignment {
  programId: number;
  dimensionId: number;
  dimensionWeight: number;
  dimension: Dimension;
  criteria: ProgramCriterionAssignment[];
}

export interface Program {
  id: number;
  name: string;
  description?: string | null;
  programDimensions: ProgramDimensionAssignment[];
}

export interface ProgramCriterionInput {
  criterionId: number;
  criteriaWeight: number;
  order: number;
  isActive: boolean;
}

export interface ProgramDimensionInput {
  dimensionId: number;
  dimensionWeight: number;
  criteria: ProgramCriterionInput[];
}

export interface ProgramInput {
  name: string;
  description: string;
  programDimensions: ProgramDimensionInput[];
}

export interface CatalogInput {
  name: string;
  description: string;
  isActive: boolean;
}
