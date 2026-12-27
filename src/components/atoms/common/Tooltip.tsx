import React, { type FC } from "react";

type TooltipPropType = {
  children: React.ReactNode;
  text: string;
  className?: string;
  /** Where the label appears. */
  side?: "top" | "left";
};

const Tooltip: FC<TooltipPropType> = ({
  children,
  text,
  className = "",
  side = "top",
}) => {
  return (
    <div className={`group relative ${className}`}>
      <p
        className={`bg-secondary-background pointer-events-none absolute rounded-lg border-1 px-2 text-nowrap opacity-0 transition-all duration-500 group-hover:opacity-100 ${
          side === "left"
            ? "top-1/2 right-full mr-3 translate-x-3 -translate-y-1/2 group-hover:translate-x-0"
            : "-top-10 translate-y-3 group-hover:-translate-y-1"
        }`}
      >
        {text}
      </p>
      {children}
    </div>
  );
};

export default Tooltip;
