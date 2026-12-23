'use client';

import { ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { BottomPanel } from "./components/bottomPanel";
import { AnimatedResizableHandle } from "@/components/ui/animatedResizableHandle";
import { BrowseStateProvider } from "./browseStateProvider";
import { FileTreePanel } from "./components/fileTreePanel";
import { useBrowseParams } from "./hooks/useBrowseParams";
import { FileSearchCommandDialog } from "./components/fileSearchCommandDialog";
import { SearchBar } from "../components/searchBar";
import escapeStringRegexp from "escape-string-regexp";
import { Separator } from "@/components/ui/separator";

interface LayoutProps {
    children: React.ReactNode;
}

export function LayoutClient({
    children,
}: LayoutProps) {
    const { repoName, revisionName, pathType } = useBrowseParams();
    return (
        <BrowseStateProvider>
            <div className="flex flex-col h-full">
                <div className='sticky top-0 left-0 right-0 z-10'>
                    <div className="py-1.5 px-3">
                        <SearchBar
                            size="sm"
                            defaults={{
                                query: `repo:^${escapeStringRegexp(repoName)}$${revisionName ? ` rev:${revisionName}` : ''} `,
                            }}
                            className="w-full"
                        />
                    </div>
                    <Separator />
                </div>
                <ResizablePanelGroup
                    orientation="horizontal"
                >
                    <FileTreePanel />

                    <AnimatedResizableHandle />

                    <ResizablePanel
                        minSize="10%"
                        defaultSize="80%"
                        id="code-preview-panel-container"
                    >
                        <ResizablePanelGroup
                            orientation="vertical"
                        >
                            <ResizablePanel
                                id="code-preview-panel"
                            >
                                {children}
                            </ResizablePanel>
                            {(pathType === 'blob' || pathType === 'tree') && (
                                <>
                                    <AnimatedResizableHandle />
                                    <BottomPanel />
                                </>
                            )}
                        </ResizablePanelGroup>
                    </ResizablePanel>
                </ResizablePanelGroup>
            </div>
            <FileSearchCommandDialog />
        </BrowseStateProvider>
    );
}
