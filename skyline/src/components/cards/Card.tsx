import clsx from "clsx";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  title: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export default function Card({ children, title, actions, className }: Props) {
  return (
    <section className={clsx("weather-card", className)}>
      <div className="card-heading">
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
