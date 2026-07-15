import { HeaderBar } from "@/components/header";
import { ChatPanel } from "@/components/chat-panel";
import { GateStatusPanel } from "@/components/gate-status-panel";
import { StaffAlertsPanel } from "@/components/staff-alerts-panel";

export default function Dashboard() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground overflow-hidden">
      <HeaderBar />
      
      <main className="flex-1 overflow-hidden">
        <div className="h-full flex flex-col lg:flex-row">
          {/* Left Column: Chat Interaction */}
          <section className="flex-1 lg:w-2/3 h-[50vh] lg:h-full relative" aria-label="Concierge Chat">
            <ChatPanel />
          </section>

          {/* Right Column: Status & Alerts */}
          <section className="lg:w-1/3 flex flex-col h-[50vh] lg:h-full border-l border-border bg-card/20" aria-label="Live Operations">
            <div className="flex-1 overflow-hidden relative">
              <GateStatusPanel />
            </div>
            <div className="flex-1 overflow-hidden relative border-t border-border">
              <StaffAlertsPanel />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
