import { type LampOption, type RequestFields } from "@/lib/requests";

export function RequestFieldsInput({ lamps, defaults, showName }: {
  lamps: LampOption[];
  defaults?: RequestFields;
  showName: boolean;
}) {
  return (
    <>
      <label>
        Светильник
        <select name="lamp_id" required defaultValue={defaults?.lamp_id ?? ""}>
          <option value="" disabled>Выберите светильник</option>
          {lamps.map((lamp) => <option key={lamp.id} value={lamp.id}>{lamp.name}</option>)}
        </select>
      </label>
      {showName && <label>
        Имя
        <input name="name" autoComplete="name" required maxLength={100} defaultValue={defaults?.name} />
      </label>}
      <label>
        Комментарий <span>(необязательно)</span>
        <textarea name="comment" rows={3} maxLength={1000} defaultValue={defaults?.comment} />
      </label>
    </>
  );
}
