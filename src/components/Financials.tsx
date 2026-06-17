import { useState } from "react";
import { GlassCard } from "./ui/GlassCard";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  TrendingUp, 
  Users, 
  HandCoins,
  History,
  Plus,
  Pencil,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useBusinessData } from "@/lib/useBusinessData";
import { addSupplier, addTransaction, updateSupplier, updateTransaction, deleteItem } from "@/lib/firestoreService";
import { useAuth } from "@/lib/AuthContext";
import { format } from "date-fns";
import { formatOMR, formatDate } from "@/lib/utils";

export function Financials() {
  const { suppliers, transactions } = useBusinessData();
  const { user } = useAuth();
  const [isSupplierOpen, setIsSupplierOpen] = useState(false);
  const [isInvestmentOpen, setIsInvestmentOpen] = useState(false);
  const [isEditSupplierOpen, setIsEditSupplierOpen] = useState(false);
  const [isEditInvestmentOpen, setIsEditInvestmentOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<any>(null);
  const [editingInvestment, setEditingInvestment] = useState<any>(null);
  const [payingSupplier, setPayingSupplier] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    balance: '',
    lastPaymentDate: format(new Date(), 'yyyy-MM-dd')
  });

  const [newInvestment, setNewInvestment] = useState({
    amount: '',
    description: 'Capital Injection',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const totalDebt = suppliers.reduce((sum, s) => sum + s.balance, 0);
  const totalInvestment = transactions
    .filter(t => t.category === 'Investment')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleAddSupplier = async () => {
    if (!user) return;
    await addSupplier({
      ...newSupplier,
      balance: parseFloat(newSupplier.balance),
      uid: user.uid
    });
    setIsSupplierOpen(false);
    setNewSupplier({ name: '', balance: '', lastPaymentDate: format(new Date(), 'yyyy-MM-dd') });
  };

  const handleAddInvestment = async () => {
    if (!user) return;
    await addTransaction({
      type: 'IN',
      category: 'Investment',
      amount: parseFloat(newInvestment.amount),
      description: newInvestment.description,
      date: newInvestment.date,
      uid: user.uid
    });
    setIsInvestmentOpen(false);
    setNewInvestment({ amount: '', description: 'Capital Injection', date: format(new Date(), 'yyyy-MM-dd') });
  };

  const handleEditSupplier = async () => {
    if (!user || !editingSupplier) return;
    await updateSupplier(editingSupplier.id, {
      ...editingSupplier,
      balance: parseFloat(editingSupplier.balance.toString())
    });
    setIsEditSupplierOpen(false);
    setEditingSupplier(null);
  };

  const handleEditInvestment = async () => {
    if (!user || !editingInvestment) return;
    await updateTransaction(editingInvestment.id, {
      ...editingInvestment,
      amount: parseFloat(editingInvestment.amount.toString())
    });
    setIsEditInvestmentOpen(false);
    setEditingInvestment(null);
  };

  const handlePay = async () => {
    if (!user || !payingSupplier || !paymentAmount) return;
    
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    // 1. Record Transaction
    await addTransaction({
      type: 'OUT',
      category: 'Supplier Payment',
      amount: amount,
      description: `Payment to ${payingSupplier.name}`,
      date: format(new Date(), 'yyyy-MM-dd'),
      uid: user.uid,
      reference: payingSupplier.id
    });

    // 2. Update Supplier Balance
    await updateSupplier(payingSupplier.id, {
      ...payingSupplier,
      balance: payingSupplier.balance - amount,
      lastPaymentDate: format(new Date(), 'yyyy-MM-dd')
    });

    setIsPayOpen(false);
    setPayingSupplier(null);
    setPaymentAmount("");
  };

  const handleDelete = async (collection: string, id: string) => {
    if (confirm(`Are you sure you want to delete this ${collection === 'suppliers' ? 'supplier' : 'investment'}?`)) {
      await deleteItem(collection, id);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold platinum-gradient">Capital & Liabilities</h2>
          <p className="text-white/40 text-xs md:text-sm mt-1">Track your investments and supplier obligations.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Supplier Payments */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-medium flex items-center gap-2">
              <Users className="w-5 h-5 text-gold" />
              Supplier Balances
            </h3>
            
            <Dialog open={isSupplierOpen} onOpenChange={setIsSupplierOpen}>
              <DialogTrigger render={
                <Button variant="ghost" size="sm" className="text-[10px] uppercase tracking-widest text-white/40">
                  <Plus className="w-3 h-3 mr-1" />
                  Add Supplier
                </Button>
              } />
              <DialogContent className="bg-obsidian border-white/10 text-platinum">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold platinum-gradient">New Supplier Account</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Supplier Name</Label>
                    <Input 
                      value={newSupplier.name} 
                      onChange={(e) => setNewSupplier({...newSupplier, name: e.target.value})}
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Opening Balance (OMR)</Label>
                    <Input 
                      type="number" 
                      value={newSupplier.balance} 
                      onChange={(e) => setNewSupplier({...newSupplier, balance: e.target.value})}
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <Button onClick={handleAddSupplier} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                    Create Account
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          
          <GlassCard className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Supplier</TableHead>
                  <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Owed (OMR)</TableHead>
                  <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliers.map((s) => (
                  <TableRow key={s.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="font-mono font-bold text-red-500/80">{formatOMR(s.balance)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-white/10 hover:text-gold"
                          onClick={() => {
                            setEditingSupplier(s);
                            setIsEditSupplierOpen(true);
                          }}
                        >
                          <Pencil className="w-3 h-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-white/10 hover:text-red-500"
                          onClick={() => handleDelete("suppliers", s.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs hover:bg-white/10 hover:text-gold"
                          onClick={() => {
                            setPayingSupplier(s);
                            setIsPayOpen(true);
                          }}
                        >
                          Pay
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {suppliers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-12 text-white/20 italic">
                      No supplier balances.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </GlassCard>
      </div>

        {/* Own Investments */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-medium flex items-center gap-2">
              <HandCoins className="w-5 h-5 text-gold" />
              Capital Investment
            </h3>
            
            <Dialog open={isInvestmentOpen} onOpenChange={setIsInvestmentOpen}>
              <DialogTrigger render={
                <Button variant="ghost" size="sm" className="text-[10px] uppercase tracking-widest text-white/40">
                  <Plus className="w-3 h-3 mr-1" />
                  Add Capital
                </Button>
              } />
              <DialogContent className="bg-obsidian border-white/10 text-platinum">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold platinum-gradient">Capital Injection</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Amount (OMR)</Label>
                    <Input 
                      type="number" 
                      value={newInvestment.amount} 
                      onChange={(e) => setNewInvestment({...newInvestment, amount: e.target.value})}
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Input 
                      value={newInvestment.description} 
                      onChange={(e) => setNewInvestment({...newInvestment, description: e.target.value})}
                      className="bg-white/5 border-white/10" 
                    />
                  </div>
                  <Button onClick={handleAddInvestment} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                    Authorize Injection
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <GlassCard className="flex items-center justify-between py-6">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/40">Total Personal Investment</p>
                <h3 className="text-3xl font-bold mt-1">{formatOMR(totalInvestment)}</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-gold opacity-20" />
            </GlassCard>

            <GlassCard className="space-y-4">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <History className="w-4 h-4 text-white/40" />
                Recent Injections
              </h4>
              {transactions
                .filter(t => t.category === 'Investment')
                .slice(0, 3)
                .map((t) => (
                  <div key={t.id} className="group flex justify-between items-center p-3 rounded-lg bg-white/5 border border-white/5 hover:border-gold/20 transition-all">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{t.description}</p>
                      <p className="text-[10px] text-white/40">{formatDate(t.date)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono font-bold text-green-500">+{formatOMR(t.amount)}</span>
                      <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 text-white/20 hover:text-gold"
                          onClick={() => {
                            setEditingInvestment(t);
                            setIsEditInvestmentOpen(true);
                          }}
                        >
                          <Pencil className="w-3 h-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 text-white/20 hover:text-red-500"
                          onClick={() => handleDelete("transactions", t.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              {transactions.filter(t => t.category === 'Investment').length === 0 && (
                <div className="text-center py-8 text-white/20 italic border border-dashed border-white/10 rounded-xl">
                  No capital injections recorded.
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      </div>

      <Dialog open={isPayOpen} onOpenChange={setIsPayOpen}>
        <DialogContent className="bg-obsidian border-white/10 text-platinum">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold platinum-gradient">Settle Balance</DialogTitle>
          </DialogHeader>
          {payingSupplier && (
            <div className="space-y-4 py-4">
              <div>
                <p className="text-sm text-white/40">Paying to</p>
                <p className="text-lg font-bold">{payingSupplier.name}</p>
                <p className="text-xs text-white/20 mt-1">Current Balance: {formatOMR(payingSupplier.balance)}</p>
              </div>
              <div className="space-y-2">
                <Label>Payment Amount (OMR)</Label>
                <Input 
                  type="number" 
                  value={paymentAmount} 
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="0.000"
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <Button onClick={handlePay} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                Authorize Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditSupplierOpen} onOpenChange={setIsEditSupplierOpen}>
        <DialogContent className="bg-obsidian border-white/10 text-platinum">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold platinum-gradient">Edit Supplier Account</DialogTitle>
          </DialogHeader>
          {editingSupplier && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Supplier Name</Label>
                <Input 
                  value={editingSupplier.name} 
                  onChange={(e) => setEditingSupplier({...editingSupplier, name: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Balance (OMR)</Label>
                <Input 
                  type="number" 
                  value={editingSupplier.balance} 
                  onChange={(e) => setEditingSupplier({...editingSupplier, balance: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <Button onClick={handleEditSupplier} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                Update Account
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditInvestmentOpen} onOpenChange={setIsEditInvestmentOpen}>
        <DialogContent className="bg-obsidian border-white/10 text-platinum">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold platinum-gradient">Edit Capital Injection</DialogTitle>
          </DialogHeader>
          {editingInvestment && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Amount (OMR)</Label>
                <Input 
                  type="number" 
                  value={editingInvestment.amount} 
                  onChange={(e) => setEditingInvestment({...editingInvestment, amount: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input 
                  value={editingInvestment.description} 
                  onChange={(e) => setEditingInvestment({...editingInvestment, description: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date" 
                  value={editingInvestment.date} 
                  onChange={(e) => setEditingInvestment({...editingInvestment, date: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <Button onClick={handleEditInvestment} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                Update Injection
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

