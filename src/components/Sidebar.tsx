import { 
  LayoutDashboard, 
  Receipt, 
  Users, 
  FileText, 
  Settings, 
  TrendingUp,
  CreditCard,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  hiddenModules?: string[];
}

export function SidebarContent({ activeTab, setActiveTab, hiddenModules = [] }: SidebarProps) {
  const navItems = [
    { icon: LayoutDashboard, label: "Overview", id: "overview" },
    { icon: Receipt, label: "Ledger", id: "ledger" },
    { icon: CreditCard, label: "Invoice Architect", id: "invoice" },
    { icon: Users, label: "Human Capital", id: "staff" },
    { icon: FileText, label: "Document Vault", id: "vault" },
    { icon: TrendingUp, label: "Capital & Liabilities", id: "financials" },
    { icon: Settings, label: "Settings", id: "settings" },
  ].filter(item => !hiddenModules.includes(item.id));

  return (
    <div className="h-full flex flex-col p-6 bg-obsidian">
      <div className="mb-12">
        <h1 className="text-2xl font-bold platinum-gradient">ZAM-TECH</h1>
        <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">Sultanate Business Suite</p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300",
              activeTab === item.id 
                ? "bg-white/10 text-white" 
                : "text-white/40 hover:text-white/80 hover:bg-white/5"
            )}
          >
            <item.icon className={cn("w-4 h-4", activeTab === item.id ? "text-gold" : "")} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="pt-6 border-t border-white/10">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center border border-gold/30">
            <span className="text-xs font-bold text-gold">WA</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium">Waseem AI</span>
            <span className="text-[10px] text-white/40">Platinum Tier</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ activeTab, setActiveTab, hiddenModules = [] }: SidebarProps) {
  return (
    <div className="hidden lg:flex w-64 h-screen border-r border-white/10 flex-col bg-obsidian shrink-0 no-print">
      <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} hiddenModules={hiddenModules} />
    </div>
  );
}
