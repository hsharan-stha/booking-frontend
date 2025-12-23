import { FileField } from "../fields/FileField";
import { RadioField } from "../fields/RadioField";
import { SelectField } from "../fields/SelectField";
import { SwitchField } from "../fields/SwitchField";
import { TextInputField } from "../fields/TextInputField";
import { FieldConfig } from "../types";
import { MultiSelectField } from "../fields/MultiSelectField";
import { TextareaField } from "../fields/TextareaField";
import { SearchField } from "../fields/SearchField";

export function renderField(config: FieldConfig, field: any, form: any) {
  switch (config.type) {
    case "file":
      return <FileField config={config} field={field} form={form} />;
    case "select":
      return <SelectField config={config} field={field} form={form} />;
    case "multiselect":
      return <MultiSelectField config={config} field={field} form={form} />;
    case "radio":
      return <RadioField config={config} field={field} />;
    case "switch":
      return <SwitchField config={config} field={field} />;
    case "textarea":
      return <TextareaField config={config} field={field} />;
    case "search": 
      return <SearchField config={config} field={field} />;
    default:
      return <TextInputField config={config} field={field} />;
  }
}
