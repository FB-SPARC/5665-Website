"use client";

import { useState, useCallback } from "react";
import ConfirmModal from "@/components/admin/ConfirmModal";

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
}

export function useConfirm() {
  const [pending, setPending] = useState<{
    opts: ConfirmOptions;
    resolve: (ok: boolean) => void;
  } | null>(null);

  const confirm = useCallback((opts: ConfirmOptions | string): Promise<boolean> => {
    const resolved: ConfirmOptions =
      typeof opts === "string" ? { message: opts } : opts;
    return new Promise((resolve) => {
      setPending({ opts: resolved, resolve });
    });
  }, []);

  const handleConfirm = () => {
    pending?.resolve(true);
    setPending(null);
  };

  const handleCancel = () => {
    pending?.resolve(false);
    setPending(null);
  };

  const modal = (
    <ConfirmModal
      open={!!pending}
      title={pending?.opts.title ?? "Are you sure?"}
      message={pending?.opts.message ?? ""}
      confirmLabel={pending?.opts.confirmLabel}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );

  return { confirm, modal };
}
