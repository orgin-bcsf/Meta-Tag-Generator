import { useState, useCallback } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  value: string;
  className?: string;
  variant?: "outline" | "ghost" | "default" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}

export function CopyButton({ value, className, variant = "ghost", size = "icon" }: CopyButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);

  const onCopy = useCallback(() => {
    navigator.clipboard.writeText(value);
    setHasCopied(true);
    setTimeout(() => {
      setHasCopied(false);
    }, 2000);
  }, [value]);

  return (
    <Button
      variant={variant}
      size={size}
      className={cn(
        "relative transition-all duration-300",
        hasCopied && "text-green-500",
        className
      )}
      onClick={onCopy}
      data-testid="button-copy"
    >
      <span className={cn("transition-all duration-300", hasCopied ? "scale-0 opacity-0" : "scale-100 opacity-100")}>
        <Copy className="w-4 h-4" />
      </span>
      <span className={cn("absolute inset-0 flex items-center justify-center transition-all duration-300", hasCopied ? "scale-100 opacity-100" : "scale-0 opacity-0")}>
        <Check className="w-4 h-4" />
      </span>
    </Button>
  );
}
