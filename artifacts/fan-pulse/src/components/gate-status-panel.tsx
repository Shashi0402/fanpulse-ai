import { useGetCrowdStatus, getGetCrowdStatusQueryKey } from "@workspace/api-client-react";
import { RefreshCw, Users } from "lucide-react";
import { format } from "date-fns";

export function GateStatusPanel() {
  const { data: gates, isLoading, isError, dataUpdatedAt } = useGetCrowdStatus({
    query: {
      refetchInterval: 15000,
      queryKey: getGetCrowdStatusQueryKey()
    }
  });

  return (
    <div className="flex flex-col h-full bg-card/40 border-b lg:border-b-0 lg:border-r border-border overflow-hidden">
      <div className="p-5 border-b border-border flex items-center justify-between bg-card/80 backdrop-blur">
        <div>
          <h2 className="text-2xl font-display text-foreground flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Live Gate Status
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {dataUpdatedAt ? `Updated at ${format(dataUpdatedAt, 'HH:mm:ss')}` : 'Waiting for data...'}
          </p>
        </div>
        <div className="bg-muted p-2 rounded-full" role="status" aria-label="Auto-refresh active">
          <RefreshCw className={`w-4 h-4 text-primary ${isLoading ? 'animate-spin' : 'animate-[spin_4s_linear_infinite]'}`} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isLoading && !gates ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-muted/30 border border-border rounded-xl p-4 animate-pulse">
              <div className="h-5 bg-muted rounded w-1/3 mb-4"></div>
              <div className="h-8 bg-muted rounded w-1/4 mb-2"></div>
              <div className="h-2 bg-muted rounded w-full"></div>
            </div>
          ))
        ) : isError ? (
          <div className="text-center p-6 text-muted-foreground">
            Failed to load gate status.
          </div>
        ) : gates?.length === 0 ? (
          <div className="text-center p-6 text-muted-foreground">
            No gate data available.
          </div>
        ) : (
          gates?.map((gate) => {
            const isCritical = gate.status === 'critical';
            const isBusy = gate.status === 'busy';
            
            const colorClass = isCritical 
              ? 'bg-destructive shadow-[0_0_15px_rgba(239,68,68,0.5)]' 
              : isBusy 
                ? 'bg-secondary' 
                : 'bg-primary';
            
            const textColorClass = isCritical 
              ? 'text-destructive' 
              : isBusy 
                ? 'text-secondary' 
                : 'text-primary';

            return (
              <div 
                key={gate.gateId}
                className={`relative bg-background border rounded-xl p-4 overflow-hidden transition-all ${
                  isCritical ? 'border-destructive/50' : 'border-border'
                }`}
              >
                {/* Critical Glow Background */}
                {isCritical && (
                  <div className="absolute inset-0 bg-destructive/5 animate-pulse pointer-events-none" />
                )}

                <div className="flex justify-between items-start mb-2 relative z-10">
                  <h3 className="text-lg font-bold text-foreground">
                    {gate.gateName}
                  </h3>
                  <div className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-sm border ${
                    isCritical 
                      ? 'border-destructive/30 text-destructive bg-destructive/10' 
                      : isBusy 
                        ? 'border-secondary/30 text-secondary bg-secondary/10' 
                        : 'border-primary/30 text-primary bg-primary/10'
                  }`}>
                    {gate.status}
                  </div>
                </div>

                <div className="flex items-baseline gap-2 mb-3 relative z-10">
                  <span className={`text-4xl font-display tracking-tight ${textColorClass}`}>
                    {gate.occupancyPct}%
                  </span>
                  <span className="text-xs text-muted-foreground uppercase font-semibold">
                    Occupancy
                  </span>
                </div>

                <div className="h-2 bg-muted rounded-full overflow-hidden relative z-10">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${colorClass}`}
                    style={{ width: `${gate.occupancyPct}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
