import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-[12px] border border-[#E5E7EB] bg-white ${className}`}>
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "soft";
}) {
  const styles =
    variant === "primary"
      ? "bg-[#F3F8A6] border-[#D1D5DB] hover:bg-[#eef392]"
      : variant === "soft"
        ? "bg-[#FAFCE0] border-[#E5E7EB] hover:bg-[#F3F8A6]"
        : "bg-white border-[#E5E7EB] hover:bg-[#F4F5F6]";
  return (
    <button
      className={`inline-flex items-center justify-center rounded-[10px] border px-3.5 py-2 text-[13px] font-normal text-[#111111] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = "plain",
}: {
  children: ReactNode;
  tone?: "plain" | "lemon" | "soft";
}) {
  const styles =
    tone === "lemon"
      ? "bg-[#F3F8A6] border-[#D1D5DB]"
      : tone === "soft"
        ? "bg-[#FAFCE0] border-[#E5E7EB]"
        : "bg-white border-[#E5E7EB]";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-normal text-[#111111] ${styles}`}
    >
      {children}
    </span>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-normal text-[#6B7280]">{label}</span>
      {children}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-11 w-full rounded-[10px] border border-[#E5E7EB] bg-white px-3 text-[14px] font-light text-[#111111] outline-none transition-colors focus:border-[#111111] ${props.className ?? ""}`}
    />
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-[10px] border border-[#E5E7EB] bg-white px-3 py-2.5 text-[14px] font-light leading-6 text-[#111111] outline-none transition-colors focus:border-[#111111] ${props.className ?? ""}`}
    />
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-[28px] font-light tracking-[-0.03em] text-[#111111]">{title}</h1>
        {subtitle ? (
          <p className="mt-1 text-[14px] font-normal text-[#6B7280]">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="h-2 overflow-hidden rounded-full border border-[#E5E7EB] bg-[#F4F5F6]">
      <div className="progress-fill h-full bg-[#F3F8A6]" style={{ width: `${width}%` }} />
    </div>
  );
}
