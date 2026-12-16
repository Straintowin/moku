"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function InquiryForm() {
  const [checked, setChecked] = useState(false);

  return (
    <form
      className="inquiry-form"
      onChange={() => setChecked(false)}
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
      }}
    >
      <label>
        Имя
        <input autoComplete="name" required maxLength={100} pattern={String.raw`\s*\S.*`} />
      </label>
      <label>
        Электронная почта
        <input type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        Комментарий <span>(необязательно)</span>
        <textarea rows={3} maxLength={1000} placeholder="Какой светильник вас заинтересовал?" />
      </label>
      <Button type="submit" size="lg">Проверить заявку</Button>
      <p role="status">
        {checked ? "Поля заполнены корректно. Заявка не отправлена." : ""}
      </p>
    </form>
  );
}
