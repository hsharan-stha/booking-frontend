import { FieldConfig } from "@/components/form/types";

export const TaskStatusFormFields: FieldConfig[] = [
  {
    name: "name",
    label: "Status Name",
    type: "text",
    placeholder: "Enter status name",
  },
  {
    name: "categoryId",
    label: "Category",
    type: "select",
    placeholder: "Select category",
  },
  {
    name: "sortingNumber",
    label: "Order",
    type: "number",
    placeholder: "Enter order",
  },
];

