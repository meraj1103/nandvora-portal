import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb?: Array<{ label: string; href?: string }>;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-5 border-b border-borderbrown pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav className="mb-2.5 flex flex-wrap items-center gap-1.5 text-xs text-cream-dim">
            {breadcrumb.map((b, i) => (
              <React.Fragment key={b.label}>
                {i > 0 && <ChevronRight className="h-3 w-3 text-cream-dim/70" />}
                {b.href ? (
                  <Link href={b.href} className="hover:text-caramel-light transition-colors">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-cream-muted">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && (
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-caramel-light">
            {eyebrow}
          </div>
        )}
        <h1 className="font-serif text-3xl sm:text-[34px] font-medium tracking-tight text-cream leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[15px] text-cream-muted leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
