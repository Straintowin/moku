"use client";

import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { Button } from "@/components/ui/button";

const InquiryCommentContext = createContext<{
  comment: string;
  setComment: Dispatch<SetStateAction<string>>;
} | null>(null);

export function InquiryCommentProvider({ children, initialComment = "" }: {
  children: ReactNode;
  initialComment?: string;
}) {
  const [comment, setComment] = useState(initialComment);

  return (
    <InquiryCommentContext.Provider value={{ comment, setComment }}>
      {children}
    </InquiryCommentContext.Provider>
  );
}

export function useInquiryComment() {
  const context = useContext(InquiryCommentContext);
  if (!context) {
    throw new Error("InquiryCommentProvider is required");
  }
  return context;
}

export function InquiryLink({ lampName }: { lampName: string }) {
  const { setComment } = useInquiryComment();

  return (
    <Button asChild>
      <a
        href="#inquiry"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          setComment((current) => current === "" ? lampName : current);
        }}
      >
        Оставить заявку <span aria-hidden="true">↗</span>
      </a>
    </Button>
  );
}
