"use client";

import { Widget, TablePayload, MarkdownPayload } from "@/types";
import { MarkdownWidget } from './widgets/MarkdownWidget';
import { TableWidget } from "./widgets/DataTableWidget";
import { useMemo, useState } from "react";
import { CopilotKit } from "@copilotkit/react-core";
import { ThreadContext, useThreadManager } from "@/contexts/ThreadProvider";
import { ChatThread } from "@/types";

import React from 'react';
import { WidgetCard } from './WidgetCard';

export function MainContent({ widgets }: { widgets: Widget[] }) {
  return (
    <div
      className="h-screen w-full flex flex-col items-center overflow-y-auto pt-8 pb-8 space-y-6"
      style={{ zIndex: 1 }}
    >
      {widgets.length === 0 ? (
        <div className="flex-grow flex justify-center items-center text-gray-500">
          <p className="text-xl p-6 bg-white/60 rounded-lg shadow-md">
            Agent output will appear here...
          </p>
        </div>
      ) : (
        widgets.map((widget) => {
          let content: React.ReactNode = null;

          switch (widget.type) {
            case 'table':
              content = (
                <TableWidget
                  tableTitle={widget.metadata?.title || ''}
                  data={widget.payload as any}
                />
              );
              break;

            case 'markdown':
              content = (
                <MarkdownWidget
                    data={widget.payload as any}
                />
              );
              break;

            default:
              content = null;
          }

          if (!content) return null;

          return (
            <WidgetCard
              key={widget.id}
              // 如果你想显示卡片标题，用下面这一行；若内部组件已有标题可删掉
              // title={widget.metadata?.title}
            >
              {content}
            </WidgetCard>
          );
        })
      )}
    </div>
  );
}

function AppWithThreads({ children }: { children: React.ReactNode }) {
    const { threads, updateThreadTitle, ...threadManager } = useThreadManager();

    const contextValue = useMemo(() => ({
        ...threadManager,
        threads,
        updateThreadTitle,
    }), [threadManager, threads, updateThreadTitle]);

    return (
        <ThreadContext.Provider value={contextValue}>
            {children}
        </ThreadContext.Provider>
    );
}
const THREAD_LIST_KEY = 'chatThreadIdList';
const CURRENT_THREAD_ID_KEY = 'currentChatThreadId';

function getInitialThreadId(): string | undefined {
    if (typeof window === "undefined") {
        return undefined;
    }
    const storedList: ChatThread[] = JSON.parse(localStorage.getItem(THREAD_LIST_KEY) || '[]');
    const lastActiveId = localStorage.getItem(CURRENT_THREAD_ID_KEY);

    if (lastActiveId && storedList.some(thread => thread.id === lastActiveId)) {
        return lastActiveId;
    }
    if (storedList.length > 0) {
        return storedList[0].id;
    }
    return undefined;
}

export function Providers({ children }: { children: React.ReactNode }) {
    const [activeThreadId, setActiveThreadId] = useState<string | undefined>(getInitialThreadId);

    const initialThreadContextValue = useMemo(() => ({
        activeThreadId,
        setActiveThreadId,
        threads: [],
        isLoading: true,
        updateThreadTitle: () => { },
    }), [activeThreadId]);

    return (
        <CopilotKit
            runtimeUrl="/api/copilotkit"
            showDevConsole={true}
            agent="sample_agent"
            threadId={activeThreadId}
        >
            <ThreadContext.Provider value={initialThreadContextValue}>
                <AppWithThreads>
                    {children}
                </AppWithThreads>
            </ThreadContext.Provider>
        </CopilotKit>
    );
}
