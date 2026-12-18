export const requestStatuses = {
  new: "Новая",
  reviewing: "На рассмотрении",
  closed: "Закрыта",
} as const;

export type RequestStatus = keyof typeof requestStatuses;
export type RequestFields = { lamp_id: string; name: string; comment: string };
export type LampOption = { id: string; name: string };
export type RequestRow = RequestFields & { id: string; status: RequestStatus; created_at: string };

export function getRequestFields(form: FormData): RequestFields {
  return {
    lamp_id: String(form.get("lamp_id") ?? ""),
    name: String(form.get("name") ?? "").trim(),
    comment: String(form.get("comment") ?? ""),
  };
}

export function validateRequest(fields: RequestFields, lamps: LampOption[]): string | null {
  if (!lamps.some((lamp) => lamp.id === fields.lamp_id)) return "Выберите светильник.";
  if (!fields.name.trim() || fields.name.length > 100) return "Укажите имя длиной до 100 символов.";
  if (fields.comment.length > 1000) return "Сократите комментарий до 1000 символов.";
  return null;
}
