import { ArrowRight } from "lucide-react";
import { CyberButton } from "@/components/ui/cyber-button";

export default function CyberButtonDemo() {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background p-10 text-foreground">
      <CyberButton>
        Continue
        <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
      </CyberButton>
    </div>
  );
}
