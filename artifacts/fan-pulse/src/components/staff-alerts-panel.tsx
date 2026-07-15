import { useGetStaffAlerts, getGetStaffAlertsQueryKey } from "@workspace/api-client-react";
import { Radio, ShieldCheck, AlertTriangle, Info, ShieldAlert } from "lucide-react";
import { format } from "date-fns";

export function StaffAlertsPanel() {
  const { data, isLoading, isError } = useGetStaffAlerts({
    query: {
      refetchInterval: 15000,
      queryKey: getGetStaffAlertsQueryKey()
    }
  });

  const alerts = data?.alerts || [];

  return (
    <div className="flex flex-col h-full bg-card/60 overflow-hidden">
      <div className="p-5 border-b border-border flex items-center justify-between bg-card/80 backdrop-blur">
        <div>
          <h2 className="text-2xl font-display text-foreground flex items-center gap-2">
            <Radio className="w-5 h-5 text-secondary" />
            Staff Radio Alerts
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Dispatch Broadcast Channel
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading && !data ? (
          <div className="space-y-3">
            <div className="h-20 bg-muted/30 border border-border rounded-xl animate-pulse" />
            <div className="h-20 bg-muted/30 border border-border rounded-xl animate-pulse" />
          </div>
        ) : isError ? (
          <div className="text-center p-6 text-muted-foreground">
            Failed to load alerts.
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 opacity-70">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground">All Clear</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-[200px]">
              No active alerts. Stadium operations normal.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert, i) => {
              const isCritical = alert.level === 'critical';
              const isWarning = alert.level === 'warning';
              
              const borderClass = isCritical 
                ? 'border-destructive' 
                : isWarning 
                  ? 'border-secondary' 
                  : 'border-primary';
              
              const bgClass = isCritical 
                ? 'bg-destructive/10' 
                : isWarning 
                  ? 'bg-secondary/10' 
                  : 'bg-primary/10';

              const Icon = isCritical ? ShieldAlert : isWarning ? AlertTriangle : Info;
              const iconColor = isCritical ? 'text-destructive' : isWarning ? 'text-secondary' : 'text-primary';

              return (
                <div 
                  key={`${alert.gateId}-${i}`}
                  className={`border-l-4 rounded-r-xl p-4 bg-background shadow-sm flex gap-3 items-start ${borderClass}`}
                >
                  <div className={`p-2 rounded-full shrink-0 ${bgClass} ${iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${bgClass} ${iconColor}`}>
                        {alert.level}
                      </span>
                      <span className="text-xs text-muted-foreground font-semibold">
                        {alert.gateName}
                      </span>
                    </div>
                    <p className="text-sm font-mono text-foreground leading-snug">
                      {alert.message}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {data?.generatedAt && (
        <div className="p-3 text-[10px] text-center text-muted-foreground border-t border-border uppercase tracking-widest bg-muted/20">
          Last Broadcast: {format(new Date(data.generatedAt), 'HH:mm:ss')}
        </div>
      )}
    </div>
  );
}
