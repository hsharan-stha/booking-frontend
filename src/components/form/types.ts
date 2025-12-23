export type FieldType =
  | "text"
  | "textarea"
  | "search"
  | "email"
  | "password"
  | "number"
  | "select"
  | "multiselect"
  | "radio"
  | "switch"
  | "file";

export type BaseOption = {
  label: string;
  value: string | number;
};

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  options?: BaseOption[];
  className?: string;
  disabled?: boolean;
  onChange?: (val: any, form?: any) => void;
  placeholder?: string;
  hide?: (form: any) => boolean;
  required?: boolean;
  previewUrl?: string | null;
  multiple?: boolean;
};

export type FormFieldProps = {
  field: any;
  config: FieldConfig;
  form?: any;
};
