export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

export interface SortRule<TField extends string = string> {
  field: TField;
  direction: SortDirection;
}
