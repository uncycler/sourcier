'use client';

import { KeyboardShortcutHint } from "@/app/components/keyboardShortcutHint";
import { Button } from "@/components/ui/button";
import { ResizablePanel } from "@/components/ui/resizable";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList } from "@/components/ui/tabs";
import { LowProfileTabsTrigger } from "@/components/ui/tab-switcher";
import { useCallback, useEffect, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { FaChevronDown } from "react-icons/fa";
import { usePanelRef } from "react-resizable-panels";
import { useBrowseState } from "../hooks/useBrowseState";
import { useBrowseParams } from "../hooks/useBrowseParams";
import { getBrowsePath } from "../hooks/utils";
import Link from "next/link";
import { History } from "lucide-react";
import type { BrowseState } from "../browseStateProvider";
import { HistoryPanel } from "./historyPanel";
import { LatestCommitInfo } from "./latestCommitInfo";

// Sizes are percentages of the parent panel group.
export const BOTTOM_PANEL_MIN_SIZE = 35;
export const BOTTOM_PANEL_MAX_SIZE = 65;

type BottomPanelTab = BrowseState["activeBottomPanelTab"];

export const BottomPanel = () => {
    const panelRef = usePanelRef();

    const {
        state: { isBottomPanelCollapsed, bottomPanelSize, activeBottomPanelTab },
        updateBrowseState,
    } = useBrowseState();

    // The default size only applies when the panel mounts. Changing it later
    // would make react-resizable-panels re-register the panel on every resize.
    const [defaultSize] = useState(() => `${isBottomPanelCollapsed ? 0 : bottomPanelSize}%`);

    const { repoName, revisionName, path } = useBrowseParams();
    const fullHistoryHref = getBrowsePath({
        repoName,
        revisionName,
        path,
        pathType: 'commits',
    });

    useEffect(() => {
        if (isBottomPanelCollapsed) {
            panelRef.current?.collapse();
        } else {
            panelRef.current?.expand();
        }
    }, [isBottomPanelCollapsed, panelRef]);

    const onTabClick = useCallback((tab: BottomPanelTab) => {
        if (isBottomPanelCollapsed) {
            updateBrowseState({ isBottomPanelCollapsed: false, activeBottomPanelTab: tab });
            return;
        }
        if (activeBottomPanelTab === tab) {
            updateBrowseState({ isBottomPanelCollapsed: true });
            return;
        }
        updateBrowseState({ activeBottomPanelTab: tab });
    }, [isBottomPanelCollapsed, activeBottomPanelTab, updateBrowseState]);

    useHotkeys("shift+mod+h", (event) => {
        event.preventDefault();
        onTabClick("history");
    }, {
        enableOnFormTags: true,
        enableOnContentEditable: true,
        description: "Open History Panel",
    });

    // Empty value when collapsed so neither tab shows the active underline.
    const tabsValue = isBottomPanelCollapsed ? "" : activeBottomPanelTab;

    return (
        <>
            <div className="w-full flex flex-row justify-between pt-1 pr-1">
                <Tabs value={tabsValue}>
                    <TabsList className="h-auto p-0 bg-transparent">
                        <LowProfileTabsTrigger
                            value="history"
                            onClick={() => onTabClick("history")}
                            className="text-foreground"
                        >
                            <span className="flex flex-row items-center gap-2">
                                <History className="w-4 h-4" />
                                History
                                <KeyboardShortcutHint shortcut="shift+mod+h" />
                            </span>
                        </LowProfileTabsTrigger>
                    </TabsList>
                </Tabs>

                {isBottomPanelCollapsed ? (
                    <div className="flex flex-row items-center min-w-0 px-2 self-center">
                        <LatestCommitInfo />
                    </div>
                ) : (
                    <div className="flex flex-row items-center gap-1 self-center">
                        {activeBottomPanelTab === "history" && (
                            <Button asChild variant="ghost" size="sm">
                                <Link
                                    href={fullHistoryHref}
                                >
                                    <History className="w-4 h-4" />
                                    View full history
                                </Link>
                            </Button>
                        )}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                updateBrowseState({ isBottomPanelCollapsed: true })
                            }}
                        >
                            <FaChevronDown className="w-4 h-4" />
                            Hide
                        </Button>
                    </div>
                )}
            </div>
            {!isBottomPanelCollapsed && <Separator />}
            <ResizablePanel
                minSize={`${BOTTOM_PANEL_MIN_SIZE}%`}
                maxSize={`${BOTTOM_PANEL_MAX_SIZE}%`}
                collapsible={true}
                panelRef={panelRef}
                defaultSize={defaultSize}
                onCollapse={() => updateBrowseState({ isBottomPanelCollapsed: true })}
                onExpand={() => updateBrowseState({ isBottomPanelCollapsed: false })}
                onResize={({ asPercentage }) => {
                    // v4 also reports pixel-only changes (e.g. window resizes),
                    // so skip updates that leave the percentage unchanged.
                    if (!isBottomPanelCollapsed && asPercentage !== bottomPanelSize) {
                        updateBrowseState({ bottomPanelSize: asPercentage });
                    }
                }}
                id={"bottom-panel"}
            >
                <HistoryPanel />
            </ResizablePanel>
        </>
    )
}
