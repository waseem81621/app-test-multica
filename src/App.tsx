import { useState } from "react";
import { Sidebar, SidebarContent } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { TransactionList } from "./components/TransactionList";
import { StaffManagement } from "./components/StaffManagement";
import { DocumentTracking } from "./components/DocumentTracking";
import { InvoiceGenerator } from "./components/InvoiceGenerator";
import { Financials } from "./components/Financials";
import { Settings } from "./components/Settings";
import { Landing } from "./components/Landing";
import { motion, AnimatePresence } from "framer-motion";
import { LUXURY_EASING } from "./lib/constants";
import { useAuth } from "./lib/AuthContext";
import { useBusinessData } from "./lib/useBusinessData";
import { Sheet, SheetContent, SheetTrigger } from "./components/ui/sheet";
import { Menu, LogOut, Plus } from "lucide-react";
import { Button } from "./components/ui/button";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function App() {
  const { user, loading, login, logout, signingIn } = useAuth();
  const { preferences } = useBusinessData();
  const [activeTab, setActiveTab] = useState("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <motion.div 
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-gold font-display tracking-[0.5em] text-xs uppercase"
        >
          Initializing ZAM-TECH Suite...
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <Landing onLogin={login} signingIn={signingIn} />;
  }

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-obsidian text-platinum overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        hiddenModules={preferences?.hiddenModules} 
      />
      
      <main className="flex-1 h-screen overflow-y-auto p-6 md:p-12 custom-scrollbar relative">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between mb-8 no-print">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger render={
              <Button variant="ghost" size="icon" className="text-gold">
                <Menu className="w-6 h-6" />
              </Button>
            } />
            <SheetContent side="left" className="p-0 w-64 bg-obsidian border-r border-white/10">
              <SidebarContent 
                activeTab={activeTab} 
                setActiveTab={handleTabChange} 
                hiddenModules={preferences?.hiddenModules}
              />
            </SheetContent>
          </Sheet>
          
          <h1 className="text-xl font-bold platinum-gradient">ZAM-TECH</h1>
          
          <Button variant="ghost" size="icon" onClick={logout} className="text-white/40">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, ease: LUXURY_EASING }}
          >
            {activeTab === "overview" && <Dashboard />}
            {activeTab === "ledger" && <TransactionList />}
            {activeTab === "invoice" && <InvoiceGenerator />}
            {activeTab === "staff" && <StaffManagement />}
            {activeTab === "vault" && <DocumentTracking />}
            {activeTab === "financials" && <Financials />}
            {activeTab === "settings" && <Settings />}
          </motion.div>
        </AnimatePresence>

        {/* Floating Quick-Add for Single Owners */}
        <div className="fixed bottom-8 right-8 z-50 no-print">
          <Dialog>
            <DialogTrigger render={
              <Button className="w-14 h-14 rounded-full bg-gold text-obsidian shadow-2xl shadow-gold/20 hover:scale-110 transition-transform flex items-center justify-center">
                <Plus className="w-6 h-6" />
              </Button>
            } />
            <DialogContent className="bg-obsidian border-white/10 text-platinum">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold platinum-gradient">Quick Record</DialogTitle>
              </DialogHeader>
              <div className="py-4">
                <p className="text-sm text-white/40 mb-6">Instantly record a transaction or document from anywhere.</p>
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-24 flex flex-col gap-2 border-white/10 hover:bg-white/5 text-platinum" onClick={() => setActiveTab('ledger')}>
                    <Plus className="w-6 h-6 text-gold" />
                    <span>New Entry</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2 border-white/10 hover:bg-white/5 text-platinum" onClick={() => setActiveTab('invoice')}>
                    <Plus className="w-6 h-6 text-gold" />
                    <span>New Invoice</span>
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </div>
  );
}








