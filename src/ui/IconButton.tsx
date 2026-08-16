import { ButtonHTMLAttributes, ReactNode } from "react";

export function IconButton({ label, active, children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean; children: ReactNode }) {
  return <button className={`icon-button ${active ? "active" : ""} ${className}`} title={label} aria-label={label} {...props}>{children}</button>;
}
