import { FieldConfig } from "@/components/form/types";

export const TaskFormFields: FieldConfig[] = [
  {
    name: "title",
    label: "Task Title",
    type: "text",
    placeholder: "Enter task title",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Write task description",
  },
  {
    name: "assignedTo",
    label: "Assigned To",
    type: "select",
    // placeholder: "Staff name / user",
  },
  {
    name: "buildingId",
    label: "Building",
    type: "select",
  },
  {
    name: "taskStatusId",
    label: "Status",
    type: "select",
    // placeholder: "Select status",
  },
  {
    name: "priority",
    label: "Priority",
    type: "select",
    options: [
      { value: "HIGH", label: "High" },
      { value: "MEDIUM", label: "Medium" },
      { value: "LOW", label: "Low" },
    ],
  },
  {
    name: "file",
    label: "Attachments",
    type: "file",
    multiple: true,
  },
  // {
  //   name: "comment",
  //   label: "Comments",
  //   type: "textarea",
  //   placeholder: "Write a comment...",
  // },
];

export const TaskBoardFilterFields: FieldConfig[] = [
  {
    name: "search",
    label: "Search",
    type: "search",
    placeholder: "Search by task title or task description...",
    className: "sm:col-span-2",
  },
  {
    name: "assignedTo",
    label: "Assigned To",
    type: "select",
    // placeholder: "Select user",
  },
  {
    name: "buildingId",
    label: "Building",
    type: "select",
    // placeholder: "Select building",
  },
];
