import React from "react";

type ButtonVariant = "primary" | "brown" | "mint" | "outline" | "danger";

interface KoaButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-koa-green text-white hover:bg-koa-green-dark active:scale-[0.99] shadow-sm",
  brown:
    "bg-koa-wood-active text-white hover:bg-koa-wood active:scale-[0.99]",
  mint:
    "bg-koa-honey text-koa-green-dark hover:brightness-95 active:scale-[0.99]",
  outline:
    "bg-white text-koa-text border border-koa-border hover:bg-koa-canvas",
  danger:
    "bg-koa-error-bg text-koa-error-text border border-koa-error-text/60 hover:bg-koa-error-text hover:text-white",
};

export function KoaButton({
  variant = "primary",
  isLoading = false,
  loadingText = "Memproses...",
  fullWidth = false,
  disabled,
  className = "",
  children,
  ...props
}: KoaButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-bold transition-all duration-150 cursor-pointer",
        fullWidth ? "w-full" : "",
        isDisabled
          ? "bg-koa-border text-koa-muted cursor-not-allowed pointer-events-none"
          : variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {isLoading ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-koa-muted border-t-transparent"
          />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
