// design-reason: caps-labels: the product prints shipping labels, so section labels borrow their caps
import { cn } from "@/lib/utils";
import clsx from "clsx";

// Class lists built with helpers and template literals, as most React projects write them.
export function Hero({ active }: { active: boolean }) {
  const size = active ? "text-[17px]" : "text-[11px]";
  return (
    <section className={cn("bg-gradient-to-r from-purple-500 to-blue-500 p-8", size)}>
      <p className={clsx("uppercase tracking-widest text-xs", { "opacity-70": active })}>Plans</p>
      <h2 className={`uppercase tracking-wide ${active ? "font-bold" : ""}`}>Pricing</h2>
      <span className={cn("md:uppercase text-sm", active && "text-red-600")}>New</span>
      <h1 className={`text-[12vw] ${active ? "font-black" : ""}`}>Ship faster</h1>
    </section>
  );
}
