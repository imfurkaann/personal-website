import type { ReactNode } from "react";

type Props = {
  id: string;
  children: ReactNode;
  action?: ReactNode;
};

export function SectionHeading({ id, children, action }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <h2 id={id} className="text-title">
        {children}
      </h2>
      {action}
    </div>
  );
}
