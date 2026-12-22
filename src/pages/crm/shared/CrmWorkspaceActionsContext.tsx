import React, { createContext, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, BookOpen, Users, LayoutGrid } from 'lucide-react';

export interface CrmWorkspaceActions {
  openApprovals: () => void;
  openCashbook: () => void;
  openStaff: () => void;
  isOwnerOrAdmin: boolean;
  userEmail?: string;
}

const CrmWorkspaceActionsContext = createContext<CrmWorkspaceActions | null>(null);

export const CrmWorkspaceActionsProvider = CrmWorkspaceActionsContext.Provider;

export const CrmMobileWorkspaceTools: React.FC<{ onAction?: () => void }> = ({ onAction }) => {
  const actions = useContext(CrmWorkspaceActionsContext);
  if (!actions) return null;

  return (
    <div className="pt-3 border-t border-gray-100 space-y-2">
      <div className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
        Workspace Tools
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        <button
          type="button"
          onClick={() => {
            onAction?.();
            actions.openApprovals();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100 transition cursor-pointer text-left"
        >
          <ClipboardCheck className="h-4 w-4 shrink-0" />
          <span>Approvals</span>
        </button>

        {actions.isOwnerOrAdmin && (
          <>
            <button
              type="button"
              onClick={() => {
                onAction?.();
                actions.openCashbook();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer text-left"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Cashbook</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onAction?.();
                actions.openStaff();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl bg-[#5B21B6] px-3.5 py-2.5 text-sm font-bold text-white hover:bg-[#4C1D95] transition cursor-pointer text-left"
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>Staff Access</span>
            </button>
          </>
        )}

        <Link
          to="/profile/console"
          onClick={() => onAction?.()}
          className="flex w-full items-center gap-2.5 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF] px-3.5 py-2.5 text-sm font-bold text-[#5B21B6] hover:bg-[#F3EEFF] transition"
        >
          <LayoutGrid className="h-4 w-4 shrink-0" />
          <span>My Console</span>
        </Link>
      </div>
    </div>
  );
};
