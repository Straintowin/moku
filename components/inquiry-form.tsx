"use client";

import { useState } from "react";
import { useInquiryComment } from "@/components/inquiry-comment";
import { Button } from "@/components/ui/button";

export function InquiryForm({ example }: { example?: "error" | "success" }) {
  const [showExample, setShowExample] = useState(Boolean(example));
  const { comment, setComment } = useInquiryComment();
  const [checkedComment, setCheckedComment] = useState<string | null>(null);

  return (
    <form
      className="inquiry-form"
      onChange={() => {
        setShowExample(false);
        setCheckedComment(null);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        setShowExample(false);
        setCheckedComment(comment);
      }}
    >
      {showExample && (
        <p className="inquiry-example" role={example === "error" ? "alert" : "status"}>
          {example === "error" ? (
            <>Демо ошибки отправки. Проверьте имя и почту или <a href="/#inquiry">начните заново</a>.</>
          ) : "Демо успешной отправки. Заявка не отправлена."}
        </p>
      )}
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
        <textarea
          rows={3}
          maxLength={1000}
          placeholder="Какой светильник вас заинтересовал?"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>
      <Button type="submit" size="lg">Проверить данные</Button>
      <p role={showExample ? undefined : "status"}>
        {checkedComment === comment ? "Поля заполнены корректно. Заявка не отправлена." : ""}
      </p>
    </form>
  );
}
