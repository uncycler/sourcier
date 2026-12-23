"use client"

import { useCallback, useRef } from "react"
import { GripVertical } from "lucide-react"
import * as ResizablePrimitive from "react-resizable-panels"

import { cn } from "@/lib/utils"

// Note: `Group` sets `display: flex` and `flex-direction` inline from its
// `orientation` prop, so no orientation-specific classes are needed here.
const ResizablePanelGroup = ({
  className,
  ...props
}: ResizablePrimitive.GroupProps) => (
  <ResizablePrimitive.Group
    data-slot="resizable-panel-group"
    className={cn("flex h-full w-full", className)}
    {...props}
  />
)

type ResizablePanelProps = ResizablePrimitive.PanelProps & {
  /**
   * Called when the panel becomes collapsed (including on mount, if it
   * starts collapsed). Replaces the `onCollapse` prop removed in
   * react-resizable-panels v4.
   */
  onCollapse?: () => void
  /**
   * Called when the panel becomes expanded (including on mount, if it
   * starts expanded). Replaces the `onExpand` prop removed in
   * react-resizable-panels v4.
   */
  onExpand?: () => void
}

const ResizablePanel = ({
  panelRef,
  onResize,
  onCollapse,
  onExpand,
  style,
  ...props
}: ResizablePanelProps) => {
  const internalPanelRef = useRef<ResizablePrimitive.PanelImperativeHandle | null>(null)
  const wasCollapsedRef = useRef<boolean | undefined>(undefined)

  // Keep our own handle to the panel's imperative API (to read its collapsed
  // state) while still forwarding it to the caller's `panelRef`.
  const setPanelRef = useCallback((handle: ResizablePrimitive.PanelImperativeHandle | null) => {
    internalPanelRef.current = handle
    if (typeof panelRef === "function") {
      panelRef(handle)
    } else if (panelRef) {
      panelRef.current = handle
    }
  }, [panelRef])

  const handleResize: ResizablePrimitive.PanelProps["onResize"] = (panelSize, id, prevPanelSize) => {
    onResize?.(panelSize, id, prevPanelSize)

    if (!props.collapsible || (!onCollapse && !onExpand)) {
      return
    }

    let isCollapsed: boolean
    try {
      isCollapsed = internalPanelRef.current?.isCollapsed() ?? false
    } catch {
      // The group has not computed a layout for this panel yet.
      return
    }

    if (wasCollapsedRef.current === isCollapsed) {
      return
    }
    wasCollapsedRef.current = isCollapsed

    if (isCollapsed) {
      onCollapse?.()
    } else {
      onExpand?.()
    }
  }

  // The panel only observes its size when an `onResize` handler is provided.
  const needsResizeHandler = !!onResize || (!!props.collapsible && (!!onCollapse || !!onExpand))

  return (
    <ResizablePrimitive.Panel
      data-slot="resizable-panel"
      panelRef={setPanelRef}
      onResize={needsResizeHandler ? handleResize : undefined}
      // v4 makes panel content scrollable (`overflow: auto`) by default;
      // keep clipping overflowing content like v2 did.
      style={{ overflow: "hidden", ...style }}
      {...props}
    />
  )
}

// A Separator's `aria-orientation` is perpendicular to its group: separators
// in a vertical group have `aria-orientation="horizontal"`.
const ResizableHandle = ({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) => (
  <ResizablePrimitive.Separator
    data-slot="resizable-handle"
    className={cn(
      "relative flex w-px items-center justify-center bg-border",
      "after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2",
      "focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1",
      "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:-translate-y-1/2 aria-[orientation=horizontal]:after:translate-x-0 [&[aria-orientation=horizontal]>div]:rotate-90",
      className
    )}
    {...props}
  >
    {withHandle && (
      <div className="z-10 flex h-4 w-3 items-center justify-center rounded-sm border bg-border">
        <GripVertical className="h-2.5 w-2.5" />
      </div>
    )}
  </ResizablePrimitive.Separator>
)

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
