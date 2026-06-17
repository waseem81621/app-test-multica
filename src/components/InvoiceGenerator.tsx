import { useState } from "react";
import { GlassCard } from "./ui/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Trash2, 
  Download, 
  Send,
  FileText,
  Printer,
  Building2,
  Phone,
  Mail,
  Globe,
  MapPin,
  History,
  Search,
  AlertCircle
} from "lucide-react";
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { useBusinessData } from "@/lib/useBusinessData";
import { formatOMR, formatDate } from "@/lib/utils";
import { addInvoice, addTransaction, deleteItem } from "@/lib/firestoreService";
import { useAuth } from "@/lib/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function InvoiceGenerator() {
  const { profile, invoices } = useBusinessData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("create");
  const [isQuotation, setIsQuotation] = useState(false);
  const [items, setItems] = useState([{ desc: "", qty: 1, price: 0 }]);
  const [client, setClient] = useState({ name: "", cr: "", address: "", number: "" });
  const [paymentTerms, setPaymentTerms] = useState("Payment is due within 15 days. Please include the invoice number in your bank transfer reference.");

  // Cache-busting version key
  const UI_VERSION = "2.1.0-PLATINUM";

  const addItem = () => setItems([...items, { desc: "", qty: 1, price: 0 }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const subtotal = items.reduce((acc, item) => acc + (item.qty * item.price), 0);
  const vat = subtotal * 0.05;
  const total = subtotal + vat;

  const handlePrint = () => {
    try {
      console.log("Attempting to print...");
      // Ensure the window has focus before printing
      window.focus();
      window.print();
    } catch (error) {
      console.error("Print failed:", error);
      alert("Print failed. Please try the 'Download PDF' option instead, or check your browser's popup/print settings.");
    }
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('invoice-print-area');
    if (!element) {
      alert("Could not find invoice preview area.");
      return;
    }

    try {
      console.log("Generating PDF via html2canvas...");
      // Add a class to handle PDF-specific styling (e.g., avoiding text-clip gradients)
      element.classList.add('pdf-generating');
      
      // Hide buttons temporarily
      const buttons = element.querySelectorAll('.no-print');
      buttons.forEach(b => (b as HTMLElement).style.display = 'none');

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1200,
        onclone: (clonedDoc) => {
          // 1. Aggressively replace oklab/oklch in all style tags
          const styleTags = clonedDoc.getElementsByTagName('style');
          for (let i = 0; i < styleTags.length; i++) {
            try {
              let css = styleTags[i].innerHTML;
              if (css.includes('oklch') || css.includes('oklab')) {
                // Replace with a neutral gray or black to avoid parsing errors
                css = css.replace(/oklch\([^)]+\)/g, '#737373');
                css = css.replace(/oklab\([^)]+\)/g, '#737373');
                styleTags[i].innerHTML = css;
              }
            } catch (e) {
              console.warn("Failed to process style tag", e);
            }
          }

          // 2. Force all oklch/oklab variables to hex in the cloned document
          const style = clonedDoc.createElement('style');
          style.innerHTML = `
            :root, .dark {
              --background: #0a0a0a !important;
              --foreground: #fafafa !important;
              --card: #171717 !important;
              --card-foreground: #fafafa !important;
              --popover: #171717 !important;
              --popover-foreground: #fafafa !important;
              --primary: #fafafa !important;
              --primary-foreground: #171717 !important;
              --secondary: #262626 !important;
              --secondary-foreground: #fafafa !important;
              --muted: #262626 !important;
              --muted-foreground: #a3a3a3 !important;
              --accent: #262626 !important;
              --accent-foreground: #fafafa !important;
              --destructive: #ef4444 !important;
              --border: rgba(255, 255, 255, 0.1) !important;
              --input: rgba(255, 255, 255, 0.15) !important;
              --ring: #d4d4d4 !important;
              
              /* Override common Tailwind variables that might use oklch */
              --tw-ring-color: rgba(255, 255, 255, 0.1) !important;
              --tw-ring-offset-color: #000000 !important;
              --tw-shadow-color: rgba(0, 0, 0, 0.5) !important;
            }
            * {
              color-scheme: light !important;
              /* Force reset any oklab/oklch that might be inherited */
              outline-color: #737373 !important;
            }
            .platinum-gradient {
              background: #ffffff !important;
              -webkit-background-clip: initial !important;
              -webkit-text-fill-color: initial !important;
              color: #ffffff !important;
            }
            .bg-white .platinum-gradient {
              color: #000000 !important;
            }
          `;
          clonedDoc.head.appendChild(style);

          // 3. Deep scan and replace oklab/oklch in all elements' inline styles and computed styles
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            
            // Check inline styles
            if (el.style) {
              const styleStr = el.getAttribute('style') || '';
              if (styleStr.includes('oklch') || styleStr.includes('oklab')) {
                let newStyle = styleStr.replace(/oklch\([^)]+\)/g, '#737373');
                newStyle = newStyle.replace(/oklab\([^)]+\)/g, '#737373');
                el.setAttribute('style', newStyle);
              }
            }

            // Check computed styles and override if necessary
            const computedStyle = window.getComputedStyle(el);
            const colorProps = ['color', 'backgroundColor', 'borderColor', 'outlineColor', 'boxShadow', 'backgroundImage'];
            colorProps.forEach(prop => {
              try {
                const val = computedStyle.getPropertyValue(prop);
                if (val && (val.includes('oklch') || val.includes('oklab'))) {
                  // If it's a background image (gradient), it's harder to replace perfectly, 
                  // so we just set a solid color as fallback
                  if (prop === 'backgroundImage') {
                    el.style.backgroundImage = 'none';
                    el.style.backgroundColor = '#737373';
                  } else {
                    el.style.setProperty(prop, '#737373', 'important');
                  }
                }
              } catch (e) {
                // Ignore errors for specific properties
              }
            });
          }
        }
      });

      // Restore state
      element.classList.remove('pdf-generating');
      buttons.forEach(b => (b as HTMLElement).style.display = '');

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${client.number || 'invoice'}.pdf`);
      console.log("PDF download triggered.");
    } catch (error) {
      console.error("PDF generation failed:", error);
      element.classList.remove('pdf-generating');
      alert("PDF generation failed. Please try using the 'Print' button and selecting 'Save as PDF' as the destination.");
    }
  };

  const handleIssue = async () => {
    if (!user) return;
    
    // Simple validation
    if (!client.name) {
      alert("Please enter a client name.");
      return;
    }
    if (items.some(item => !item.desc || item.price <= 0)) {
      alert("Please ensure all items have a description and a valid price.");
      return;
    }
    
    const invoiceData = {
      number: client.number || (isQuotation ? `QT-${Date.now()}` : `INV-${Date.now()}`),
      clientName: client.name || "Valued Client",
      clientCr: client.cr,
      clientAddress: client.address,
      items,
      subtotal,
      vat,
      total,
      date: new Date().toISOString(),
      isQuotation,
      paymentTerms,
      uid: user.uid
    };

    await addInvoice(invoiceData);

    if (!isQuotation) {
      // Record in ledger as well
      await addTransaction({
        type: 'IN',
        category: 'Sales',
        amount: total,
        description: `Invoice ${invoiceData.number} - ${invoiceData.clientName}`,
        date: new Date().toISOString(),
        uid: user.uid,
        reference: invoiceData.number
      });
    }

    alert(`${isQuotation ? 'Quotation' : 'Invoice'} issued successfully and recorded.`);
  };

  const loadInvoice = (inv: any) => {
    setIsQuotation(inv.isQuotation);
    setClient({
      name: inv.clientName,
      cr: inv.clientCr || "",
      address: inv.clientAddress || "",
      number: inv.number
    });
    setItems(inv.items);
    setPaymentTerms(inv.paymentTerms || "");
    setActiveTab("create");
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      await deleteItem("invoices", id);
    }
  };

  return (
    <div className="space-y-8">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 no-print">
          <TabsList className="bg-white/5 border border-white/10 p-1">
            <TabsTrigger value="create" className="gap-2 px-4 py-2 data-active:bg-gold data-active:text-obsidian transition-all">
              <Plus className="w-4 h-4" />
              Architect
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2 px-4 py-2 data-active:bg-gold data-active:text-obsidian transition-all">
              <History className="w-4 h-4" />
              History
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="create">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print mb-8">
            <div>
              <h2 className="text-3xl font-bold platinum-gradient">
                {isQuotation ? "Quotation Architect" : "Invoice Architect"}
              </h2>
              <p className="text-white/40 text-sm mt-1">
                {isQuotation 
                  ? "Draft professional sales quotations for your prospects." 
                  : "Generate professional, high-fidelity invoices for your clients."}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 mr-4">
                <Label className="text-[10px] uppercase tracking-widest text-white/40">Invoice</Label>
                <Switch checked={isQuotation} onCheckedChange={setIsQuotation} />
                <Label className="text-[10px] uppercase tracking-widest text-white/40">Quotation</Label>
              </div>
              
              <div className="flex items-center gap-2 bg-white/5 p-1 rounded-full border border-white/10">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-9 px-4 text-xs hover:bg-white/10 text-white/60 hover:text-white rounded-full"
                  onClick={handlePrint}
                >
                  <Printer className="w-3.5 h-3.5 mr-2" />
                  Print
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-9 px-4 text-xs hover:bg-white/10 text-white/60 hover:text-white rounded-full"
                  onClick={handleDownloadPDF}
                >
                  <Download className="w-3.5 h-3.5 mr-2" />
                  Download PDF
                </Button>
              </div>

              <Button 
                className="bg-gold hover:bg-gold/80 text-obsidian font-bold h-11 px-8 rounded-full weighted-transition shadow-lg shadow-gold/10"
                onClick={handleIssue}
              >
                <Send className="w-4 h-4 mr-2" />
                {isQuotation ? "Send Quote" : "Issue Invoice"}
              </Button>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Editor */}
            <div className="lg:col-span-5 space-y-6 no-print">
              <GlassCard>
                <h3 className="text-lg font-medium mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gold" />
                  {isQuotation ? "Quotation Details" : "Client Details"}
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest text-white/40">
                      {isQuotation ? "Quotation Number" : "Invoice Number"}
                    </Label>
                    <Input 
                      placeholder={isQuotation ? "QT-2026-001" : "INV-2026-001"} 
                      className="bg-white/5 border-white/10"
                      value={client.number}
                      onChange={(e) => setClient({...client, number: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase tracking-widest text-white/40">Client Name</Label>
                    <Input 
                      placeholder="e.g. Al-Futtaim Group" 
                      className="bg-white/5 border-white/10"
                      value={client.name}
                      onChange={(e) => setClient({...client, name: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-white/40">Tax ID / CR</Label>
                      <Input 
                        placeholder="e.g. 1234567" 
                        className="bg-white/5 border-white/10"
                        value={client.cr}
                        onChange={(e) => setClient({...client, cr: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase tracking-widest text-white/40">Address</Label>
                      <Input 
                        placeholder="e.g. Muscat, Oman" 
                        className="bg-white/5 border-white/10"
                        value={client.address}
                        onChange={(e) => setClient({...client, address: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard>
                <h3 className="text-lg font-medium mb-6">Line Items</h3>
                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="flex gap-4 items-end">
                      <div className="flex-1 space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest text-white/40">Description</Label>
                        <Input 
                          placeholder="Service or Product" 
                          className="bg-white/5 border-white/10"
                          value={item.desc}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].desc = e.target.value;
                            setItems(newItems);
                          }}
                        />
                      </div>
                      <div className="w-20 space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest text-white/40">Qty</Label>
                        <Input 
                          type="number" 
                          className="bg-white/5 border-white/10"
                          value={item.qty}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].qty = Number(e.target.value);
                            setItems(newItems);
                          }}
                        />
                      </div>
                      <div className="w-28 space-y-2">
                        <Label className="text-[10px] uppercase tracking-widest text-white/40">Price</Label>
                        <Input 
                          type="number" 
                          className="bg-white/5 border-white/10"
                          value={item.price}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].price = Number(e.target.value);
                            setItems(newItems);
                          }}
                        />
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeItem(index)}
                        className="mb-0.5 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  <Button 
                    variant="outline" 
                    onClick={addItem}
                    className="w-full border-dashed border-white/10 hover:bg-white/5 mt-4"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </Button>
                </div>
              </GlassCard>

              <GlassCard>
                <h3 className="text-sm font-medium mb-4">Payment Terms</h3>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60 ring-offset-background placeholder:text-white/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/50 transition-all resize-none leading-relaxed"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  placeholder="Payment is due within 15 days..."
                />
              </GlassCard>
            </div>

            {/* Live Preview - High Fidelity */}
            <div className="lg:col-span-7">
              <div id="invoice-print-area" className="bg-white text-obsidian rounded-2xl shadow-2xl overflow-hidden min-h-[800px] flex flex-col">
                {/* Invoice Header */}
                <div className="p-12 bg-obsidian text-white flex justify-between items-start relative">
                  <div className="absolute top-4 right-4 no-print flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 bg-white/10 hover:bg-white/20 text-white rounded-full"
                      onClick={handlePrint}
                      title="Print Invoice"
                    >
                      <Printer className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 bg-white/10 hover:bg-white/20 text-white rounded-full"
                      onClick={handleDownloadPDF}
                      title="Download PDF"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold platinum-gradient mb-2">ZAM-TECH</h1>
                    <p className="text-xs uppercase tracking-[0.3em] text-white/40">Premium Business Solutions</p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold uppercase tracking-widest text-gold mb-1">
                      {isQuotation ? "Quotation" : "Tax Invoice"}
                    </h2>
                    <p className="text-sm font-mono text-white/60">{client.number || (isQuotation ? "QT-XXXX" : "INV-XXXX")}</p>
                    <p className="text-xs text-white/40 mt-2">{formatDate(new Date().toISOString())}</p>
                  </div>
                </div>

                <div className="p-12 flex-1 flex flex-col">
                  {/* Addresses */}
                  <div className="grid grid-cols-2 gap-12 mb-12">
                    <div>
                      <h4 className="text-[10px] uppercase tracking-widest text-obsidian/40 mb-4 font-bold">From</h4>
                      <div className="space-y-1">
                        <p className="font-bold text-lg">{profile?.name || "ZAM-TECH S.A.O.C"}</p>
                        <div className="flex items-center gap-2 text-xs text-obsidian/60">
                          <MapPin className="w-3 h-3" />
                          <span>{profile?.address || "Muscat, Sultanate of Oman"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-obsidian/60">
                          <Building2 className="w-3 h-3" />
                          <span>CR: {profile?.crNumber || "1234567"} | VAT: {profile?.vatNumber || "OM123456789"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-obsidian/60 pt-2">
                          <Globe className="w-3 h-3" />
                          <span>{profile?.website || "www.zam-tech.om"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <h4 className="text-[10px] uppercase tracking-widest text-obsidian/40 mb-4 font-bold">Bill To</h4>
                      <div className="space-y-1">
                        <p className="font-bold text-lg">{client.name || "Valued Client"}</p>
                        <p className="text-xs text-obsidian/60">{client.address || "Client Address"}</p>
                        <p className="text-xs text-obsidian/60">Tax ID: {client.cr || "N/A"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Table */}
                  <div className="flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b-2 border-obsidian/5">
                          <th className="py-4 text-[10px] uppercase tracking-widest text-obsidian/40 font-bold">Description</th>
                          <th className="py-4 text-[10px] uppercase tracking-widest text-obsidian/40 font-bold text-center">Qty</th>
                          <th className="py-4 text-[10px] uppercase tracking-widest text-obsidian/40 font-bold text-right">Unit Price</th>
                          <th className="py-4 text-[10px] uppercase tracking-widest text-obsidian/40 font-bold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item, i) => (
                          <tr key={i} className="border-b border-obsidian/5">
                            <td className="py-6 text-sm font-medium">{item.desc || "Service description"}</td>
                            <td className="py-6 text-sm text-center">{item.qty}</td>
                            <td className="py-6 text-sm text-right font-mono">{formatOMR(item.price)}</td>
                            <td className="py-6 text-sm text-right font-bold font-mono">{formatOMR(item.qty * item.price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="mt-12 flex justify-end">
                    <div className="w-64 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-obsidian/40">Subtotal</span>
                        <span className="font-mono">{formatOMR(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-obsidian/40">VAT (5%)</span>
                        <span className="font-mono">{formatOMR(vat)}</span>
                      </div>
                      <div className="pt-4 border-t-2 border-obsidian flex justify-between items-end">
                        <span className="text-xs font-bold uppercase tracking-widest">Total OMR</span>
                        <span className="text-2xl font-bold font-mono">{formatOMR(total)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-auto pt-12 border-t border-obsidian/5 grid grid-cols-2 gap-12">
                    <div>
                      <h4 className="text-[10px] uppercase tracking-widest text-obsidian/40 mb-2 font-bold">Payment Instructions</h4>
                      <p className="text-[10px] leading-relaxed text-obsidian/60 italic">
                        {paymentTerms}
                      </p>
                      {profile?.bankName && (
                        <div className="mt-4 p-4 bg-obsidian/5 rounded-lg space-y-1">
                          <p className="text-[10px] font-bold">{profile.bankName}</p>
                          <p className="text-[10px]">Acc: {profile.accountNumber}</p>
                          <p className="text-[10px]">IBAN: {profile.iban}</p>
                        </div>
                      )}
                    </div>
                    <div className="text-right flex flex-col justify-end">
                      <div className="mb-8">
                        <div className="w-32 h-12 border-b border-obsidian/20 ml-auto" />
                        <p className="text-[10px] uppercase tracking-widest text-obsidian/40 mt-2">Authorized Signatory</p>
                      </div>
                      <p className="text-[10px] text-obsidian/40 italic">Generated by ZAM-TECH Sultanate Suite</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <GlassCard className="p-0 overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold platinum-gradient">Issuance History</h3>
                <p className="text-white/40 text-xs mt-1">Archive of all generated invoices and quotations.</p>
              </div>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                <Input placeholder="Search records..." className="pl-10 bg-white/5 border-white/10" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Type</TableHead>
                    <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Number</TableHead>
                    <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Client</TableHead>
                    <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Date</TableHead>
                    <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Total</TableHead>
                    <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((inv) => (
                    <TableRow key={inv.id} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell>
                        <span className={cn(
                          "px-2 py-1 rounded-full text-[10px] font-bold border",
                          inv.isQuotation 
                            ? "bg-blue-500/10 text-blue-500 border-blue-500/20" 
                            : "bg-gold/10 text-gold border-gold/20"
                        )}>
                          {inv.isQuotation ? "QUOTE" : "INVOICE"}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{inv.number}</TableCell>
                      <TableCell className="font-medium">{inv.clientName}</TableCell>
                      <TableCell className="text-sm text-white/40">{formatDate(inv.date)}</TableCell>
                      <TableCell className="text-right font-mono font-bold">{formatOMR(inv.total)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-xs hover:bg-white/10 hover:text-gold"
                            onClick={() => loadInvoice(inv)}
                          >
                            Load
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-white/10 hover:text-gold"
                            onClick={() => {
                              loadInvoice(inv);
                              // Increased timeout to 1000ms to ensure DOM is fully ready and tab transition finished
                              setTimeout(() => {
                                handleDownloadPDF();
                              }, 1000);
                            }}
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-white/10 hover:text-red-500"
                            onClick={() => handleDelete(inv.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {invoices.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-white/20 italic">
                        No issuance history found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
