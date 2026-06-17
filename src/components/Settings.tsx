import { useState, useEffect } from "react";
import { GlassCard } from "./ui/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Building2, 
  ShieldCheck, 
  LayoutDashboard, 
  EyeOff, 
  Sparkles,
  Save,
  Globe,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Download
} from "lucide-react";
import { useBusinessData } from "@/lib/useBusinessData";
import { updateProfile, updatePreferences } from "@/lib/firestoreService";
import { useAuth } from "@/lib/AuthContext";

export function Settings() {
  const { profile, preferences, transactions, staff, suppliers, documents } = useBusinessData();
  const { user } = useAuth();
  
  const [localProfile, setLocalProfile] = useState({
    name: '',
    crNumber: '',
    vatNumber: '',
    address: '',
    bankName: '',
    accountNumber: '',
    iban: '',
    website: '',
    contactEmail: '',
    contactPhone: ''
  });

  const [localPrefs, setLocalPrefs] = useState({
    hiddenModules: [] as string[],
    enabledFeatures: [] as string[]
  });

  useEffect(() => {
    if (profile) {
      setLocalProfile({
        name: profile.name || '',
        crNumber: profile.crNumber || '',
        vatNumber: profile.vatNumber || '',
        address: profile.address || '',
        bankName: profile.bankName || '',
        accountNumber: profile.accountNumber || '',
        iban: profile.iban || '',
        website: profile.website || '',
        contactEmail: profile.contactEmail || '',
        contactPhone: profile.contactPhone || ''
      });
    }
    if (preferences) {
      setLocalPrefs({
        hiddenModules: preferences.hiddenModules || [],
        enabledFeatures: preferences.enabledFeatures || []
      });
    }
  }, [profile, preferences]);

  const handleSaveProfile = async () => {
    if (!user) return;
    await updateProfile(user.uid, localProfile);
  };

  const toggleModule = async (moduleId: string) => {
    if (!user) return;
    const newHidden = localPrefs.hiddenModules.includes(moduleId)
      ? localPrefs.hiddenModules.filter(id => id !== moduleId)
      : [...localPrefs.hiddenModules, moduleId];
    
    setLocalPrefs({ ...localPrefs, hiddenModules: newHidden });
    await updatePreferences(user.uid, { hiddenModules: newHidden });
  };

  const toggleFeature = async (featureId: string) => {
    if (!user) return;
    const newEnabled = localPrefs.enabledFeatures.includes(featureId)
      ? localPrefs.enabledFeatures.filter(id => id !== featureId)
      : [...localPrefs.enabledFeatures, featureId];
    
    setLocalPrefs({ ...localPrefs, enabledFeatures: newEnabled });
    await updatePreferences(user.uid, { enabledFeatures: newEnabled });
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map(obj => 
      Object.values(obj).map(val => `"${val}"`).join(",")
    ).join("\n");
    
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFullExport = () => {
    exportToCSV(transactions, "zam_tech_transactions");
    exportToCSV(staff, "zam_tech_staff");
    exportToCSV(suppliers, "zam_tech_suppliers");
    exportToCSV(documents, "zam_tech_documents");
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold platinum-gradient">Workspace Settings</h2>
          <p className="text-white/40 text-sm mt-1">Configure your ZAM-TECH environment and company profile.</p>
        </div>
        <Button 
          onClick={handleFullExport}
          variant="outline" 
          className="border-gold/20 text-gold hover:bg-gold/10 rounded-full text-xs font-bold uppercase tracking-widest"
        >
          <Download className="w-4 h-4 mr-2" />
          Export All Data
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {/* Company Profile */}
        <GlassCard>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-medium flex items-center gap-2">
              <Building2 className="w-5 h-5 text-gold" />
              Company Profile
            </h3>
            <Button onClick={handleSaveProfile} className="bg-gold text-obsidian hover:bg-gold/90 font-bold px-6 rounded-full">
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40">Legal Entity Name</Label>
              <Input 
                value={localProfile.name} 
                onChange={(e) => setLocalProfile({...localProfile, name: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest text-white/40">CR Number</Label>
                <Input 
                  value={localProfile.crNumber} 
                  onChange={(e) => setLocalProfile({...localProfile, crNumber: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-widest text-white/40">VAT Number</Label>
                <Input 
                  value={localProfile.vatNumber} 
                  onChange={(e) => setLocalProfile({...localProfile, vatNumber: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Registered Address
              </Label>
              <Input 
                value={localProfile.address} 
                onChange={(e) => setLocalProfile({...localProfile, address: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40 flex items-center gap-1">
                <CreditCard className="w-3 h-3" /> Bank Name
              </Label>
              <Input 
                value={localProfile.bankName} 
                onChange={(e) => setLocalProfile({...localProfile, bankName: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40">Account Number</Label>
              <Input 
                value={localProfile.accountNumber} 
                onChange={(e) => setLocalProfile({...localProfile, accountNumber: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40">IBAN</Label>
              <Input 
                value={localProfile.iban} 
                onChange={(e) => setLocalProfile({...localProfile, iban: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40 flex items-center gap-1">
                <Globe className="w-3 h-3" /> Website
              </Label>
              <Input 
                value={localProfile.website} 
                onChange={(e) => setLocalProfile({...localProfile, website: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-widest text-white/40 flex items-center gap-1">
                <Phone className="w-3 h-3" /> Contact Phone
              </Label>
              <Input 
                value={localProfile.contactPhone} 
                onChange={(e) => setLocalProfile({...localProfile, contactPhone: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
          </div>
        </GlassCard>

        {/* Module Visibility */}
        <GlassCard>
          <h3 className="text-xl font-medium flex items-center gap-2 mb-6">
            <LayoutDashboard className="w-5 h-5 text-gold" />
            Module Management
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: 'ledger', name: 'Financial Ledger', desc: 'Income and expense tracking' },
              { id: 'staff', name: 'Human Capital', desc: 'Staff and payroll management' },
              { id: 'vault', name: 'Document Vault', desc: 'Compliance and expiry tracking' },
              { id: 'financials', name: 'Capital & Liabilities', desc: 'Supplier and investment tracking' },
              { id: 'invoice', name: 'Invoice Architect', desc: 'Invoices and quotations' },
            ].map((mod) => (
              <div key={mod.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                <div>
                  <p className="text-sm font-medium">{mod.name}</p>
                  <p className="text-[10px] text-white/40">{mod.desc}</p>
                </div>
                <Switch 
                  checked={!localPrefs.hiddenModules.includes(mod.id)} 
                  onCheckedChange={() => toggleModule(mod.id)}
                />
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Rich Features */}
        <GlassCard>
          <h3 className="text-xl font-medium flex items-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-gold" />
            Enterprise Features (Preview)
          </h3>
          <p className="text-xs text-white/40 mb-6">
            Enable these high-fidelity features to see the future vision of ZAM-TECH for growing enterprises.
          </p>
          <div className="space-y-4">
            {[
              { id: 'ai_insights', name: 'AI Business Oracle', desc: 'Gemini-powered financial forecasting and document OCR.' },
              { id: 'vat_automation', name: 'VAT Return Automation', desc: 'One-click quarterly tax filing summaries for the Sultanate.' },
              { id: 'wps_payroll', name: 'WPS Portal Export', desc: 'Generate bank-ready salary files for Omani portals.' },
              { id: 'multi_currency', name: 'Global Trade Engine', desc: 'Real-time OMR conversion for international transactions.' },
            ].map((feat) => (
              <div key={feat.id} className="flex items-center justify-between p-4 rounded-xl bg-gold/5 border border-gold/10">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-gold/10 rounded-lg mt-0.5">
                    <ShieldCheck className="w-4 h-4 text-gold" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gold/90">{feat.name}</p>
                    <p className="text-[10px] text-white/40">{feat.desc}</p>
                  </div>
                </div>
                <Switch 
                  checked={localPrefs.enabledFeatures.includes(feat.id)} 
                  onCheckedChange={() => toggleFeature(feat.id)}
                />
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
