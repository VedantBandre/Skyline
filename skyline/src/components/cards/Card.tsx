import clsx from "clsx";
import { type ReactNode } from "react";

type Props = {
    children: ReactNode;
    title: string;
    className?: string;
    childrenClassName?: string;
};

export default function Card({ children, title, className, childrenClassName }: Props) {
    return (
        <div className={clsx(
            "flex min-w-0 flex-col gap-3 rounded-lg border bg-white p-4 text-zinc-900 shadow-md",
            "dark:border-transparent dark:bg-gradient-to-br dark:from-zinc-800 dark:to-zinc-900 dark:text-white",
            className,
        )}>
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <div className={clsx(
                "min-w-0 text-gray-600 motion-safe:animate-[fade-in_0.6s_ease-out_forwards] dark:text-gray-200",
                childrenClassName,
            )}>
                {children}
            </div>
        </div>
    );
}
