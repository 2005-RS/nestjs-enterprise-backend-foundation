export type FilterOperator = 'eq' | 'like' | 'in';

export interface FilterRule<
  TField extends string = string,
  TValue = unknown,
> {
  field: TField;
  operator: FilterOperator;
  value: TValue;
}
