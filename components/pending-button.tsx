"use client";

import { useFormStatus } from "react-dom";

type PendingButtonProps = {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
};

export function PendingButton({
  children,
  pendingLabel = "Working...",
  className = "button"
}: PendingButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button className={className} type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
