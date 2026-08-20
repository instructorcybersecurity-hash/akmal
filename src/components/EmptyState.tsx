import React from "react";
import { FolderOpen, Plus } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ElementType;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  title = "No Data Available",
  description = "There are no records matching your current filter criteria or setup.",
  icon: Icon = FolderOpen,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-[#EFEBE4] bg-white/50 my-6">
      <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-[#EFEBE4] flex items-center justify-center text-[#DF9B28] mb-4 shadow-sm">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-sm font-display font-extrabold text-[#2D1F13]">{title}</h4>
      <p className="text-xs text-gray-500 max-w-sm mt-1 font-medium">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#3E230D] text-white text-xs font-bold transition-all shadow cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#DF9B28]" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
