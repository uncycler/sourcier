'use client';

import { cn } from "@/lib/utils";
import { ResizableHandle } from "./resizable";

interface AnimatedResizableHandleProps {
    className?: string;
}

export const AnimatedResizableHandle = ({ className }: AnimatedResizableHandleProps) => {
    return (
        <ResizableHandle
            // v2 separators did not reset panel sizes on double-click.
            disableDoubleClick
            className={cn("w-px bg-accent transition-colors delay-50 data-[separator=active]:bg-accent-foreground data-[separator=hover]:bg-accent-foreground", className)}
        />
    )
}