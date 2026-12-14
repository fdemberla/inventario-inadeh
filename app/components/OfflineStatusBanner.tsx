"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AlertTriangle, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/app/components/ui";
import {
  isOnline,
  subscribeToOnlineStatus,
  syncPendingScans,
  isSyncInProgress,
  getSyncStats,
  getBlockingStatus,
  getUnresolvedConflicts,
  dismissAllConflicts,
  SyncStats,
  BlockingStatus,
  SyncConflict,
} from "@/lib/sync-service";

interface OfflineStatusBannerProps {
  onSyncComplete?: () => void;
  className?: string;
}

export default function OfflineStatusBanner({
  onSyncComplete,
  className = "",
}: OfflineStatusBannerProps) {
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [stats, setStats] = useState<SyncStats | null>(null);
  const [blockingStatus, setBlockingStatus] = useState<BlockingStatus | null>(
    null,
  );
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);
  const [rejected, setRejected] = useState<SyncConflict[]>([]);

  const refreshStats = useCallback(async () => {
    try {
      const [newStats, newBlockingStatus, conflicts] = await Promise.all([
        getSyncStats(),
        getBlockingStatus(),
        getUnresolvedConflicts(),
      ]);
      setStats(newStats);
      setBlockingStatus(newBlockingStatus);
      setRejected(conflicts);
    } catch (error) {
      console.error("Error refreshing stats:", error);
    }
  }, []);

  useEffect(() => {
    // Initialize online status
    setOnline(isOnline());

    // Subscribe to online/offline changes
    const unsubscribe = subscribeToOnlineStatus((isNowOnline) => {
      setOnline(isNowOnline);
      if (isNowOnline) {
        refreshStats();
      }
    });

    // Initial stats load
    refreshStats();

    // Refresh stats periodically
    const interval = setInterval(refreshStats, 10000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [refreshStats]);

  const handleManualSync = async () => {
    if (syncing || isSyncInProgress()) return;

    setSyncing(true);
    setLastSyncMessage(null);

    try {
      const result = await syncPendingScans();

      if (result.success) {
        setLastSyncMessage(
          result.synced > 0
            ? `${result.synced} escaneo(s) sincronizado(s)`
            : "Todo está sincronizado",
        );
      } else {
        const errorMsg =
          result.conflicts > 0
            ? `${result.synced} sincronizado(s), ${result.conflicts} rechazado(s) por el servidor`
            : result.errors.length > 0
              ? result.errors[0]
              : `${result.failed} error(es)`;
        setLastSyncMessage(errorMsg);
      }

      onSyncComplete?.();
      refreshStats();
    } catch (error) {
      setLastSyncMessage("Error al sincronizar");
      console.error("Sync error:", error);
    } finally {
      setSyncing(false);
    }

    // Clear message after 5 seconds
    setTimeout(() => setLastSyncMessage(null), 5000);
  };

  const handleDismissRejected = async () => {
    await dismissAllConflicts("usuario");
    await refreshStats();
  };

  // Tone by status (semantic tokens; text/background ≥ 4.5:1 in both themes)
  const tone = !online
    ? "warning"
    : blockingStatus?.shouldBlock
      ? "danger"
      : blockingStatus?.warningLevel === "high"
        ? "warning"
        : stats && stats.pendingCount > 0
          ? "info"
          : "success";
  const toneClasses: Record<string, string> = {
    // Neutral text; status colour on the left bar and the icon (brand:
    // Verde/Naranja are not text colours)
    warning: "border-l-warning [&_svg]:text-warning",
    danger: "border-l-danger [&_svg]:text-danger-fg",
    info: "border-l-info [&_svg]:text-info",
    success: "border-l-success [&_svg]:text-success",
  };

  // Don't show banner if online and no pending scans
  if (
    online &&
    stats?.pendingCount === 0 &&
    rejected.length === 0 &&
    !blockingStatus?.shouldBlock &&
    !lastSyncMessage
  ) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`border-line bg-surface text-fg rounded-xl border border-l-4 p-3 ${toneClasses[tone]} ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            {online ? (
              <Wifi className="h-5 w-5" aria-hidden="true" />
            ) : (
              <WifiOff className="h-5 w-5" aria-hidden="true" />
            )}
            {online ? "En línea" : "Sin conexión"}
          </span>

          {stats && stats.pendingCount > 0 && (
            <span className="bg-surface text-fg rounded-full px-2 py-0.5 text-xs font-semibold">
              {stats.pendingCount} pendiente{stats.pendingCount !== 1 ? "s" : ""}
            </span>
          )}

          {blockingStatus?.reason && <span className="text-sm">{blockingStatus.reason}</span>}

          {lastSyncMessage && <span className="text-sm font-medium">{lastSyncMessage}</span>}
        </div>

        {online && stats && stats.pendingCount > 0 && (
          <Button
            onClick={handleManualSync}
            disabled={syncing}
            isLoading={syncing}
            variant="outline"
            size="sm"
            leftIcon={syncing ? undefined : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            {syncing ? "Sincronizando..." : "Sincronizar"}
          </Button>
        )}
      </div>

      {rejected.length > 0 && (
        <div className="border-line mt-3 border-t pt-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <AlertTriangle className="text-danger-fg h-4 w-4" aria-hidden="true" />
            {rejected.length === 1
              ? "1 escaneo no se aplicó"
              : `${rejected.length} escaneos no se aplicaron`}
          </p>
          <p className="text-fg-muted mt-0.5 text-xs">
            El servidor los rechazó y no cambiaron el inventario. Revise cada caso y,
            si corresponde, vuelva a registrarlo.
          </p>
          <ul className="mt-2 max-h-48 space-y-1.5 overflow-y-auto text-sm">
            {rejected.map((c) => (
              <li key={c.id} className="bg-surface-muted rounded-lg px-3 py-2">
                <span className="font-medium">
                  {c.operation === "entrada" ? "Entrada" : "Salida"} de {c.quantity} ·{" "}
                  <span className="font-mono">{c.barcode}</span>
                </span>
                <span className="text-fg-muted block text-xs">
                  {c.serverMessage} · {new Date(c.localTimestamp).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
          <Button onClick={handleDismissRejected} variant="ghost" size="sm" className="mt-2">
            Entendido, ocultar
          </Button>
        </div>
      )}

      {stats?.lastSuccessfulSync && (
        <p className="text-fg-muted mt-1 text-xs">
          Última sincronización: {new Date(stats.lastSuccessfulSync).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
