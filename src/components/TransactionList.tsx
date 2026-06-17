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
  Plus, 
  Search, 
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Pencil,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBusinessData } from "@/lib/useBusinessData";
import { addTransaction, updateTransaction, deleteItem } from "@/lib/firestoreService";
import { useAuth } from "@/lib/AuthContext";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import { format } from "date-fns";
import { cn, formatOMR, formatDate } from "@/lib/utils";

export function TransactionList() {
  const { transactions } = useBusinessData();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<any>(null);
  
  const [newTx, setNewTx] = useState({
    type: 'OUT' as 'IN' | 'OUT',
    category: '',
    amount: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const filteredTransactions = transactions.filter(t => 
    t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = async () => {
    if (!user) return;
    
    if (!newTx.amount || parseFloat(newTx.amount) <= 0) {
      alert("Please enter a valid amount greater than zero.");
      return;
    }
    if (!newTx.category) {
      alert("Please select a category.");
      return;
    }
    if (!newTx.description) {
      alert("Please enter a description.");
      return;
    }

    await addTransaction({
      ...newTx,
      amount: parseFloat(newTx.amount),
      uid: user.uid,
      date: newTx.date
    });
    setIsAddOpen(false);
    setNewTx({
      type: 'OUT',
      category: '',
      amount: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd')
    });
  };

  const handleEdit = async () => {
    if (!user || !editingTx) return;

    if (!editingTx.amount || parseFloat(editingTx.amount.toString()) <= 0) {
      alert("Please enter a valid amount greater than zero.");
      return;
    }

    await updateTransaction(editingTx.id, {
      ...editingTx,
      amount: parseFloat(editingTx.amount.toString())
    });
    setIsEditOpen(false);
    setEditingTx(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      await deleteItem("transactions", id);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold platinum-gradient">Ledger</h2>
          <p className="text-white/40 text-xs md:text-sm mt-1">Detailed record of every OMR in and out.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={
            <Button className="w-full md:w-auto bg-gold hover:bg-gold/80 text-obsidian font-bold px-6 rounded-full weighted-transition">
              <Plus className="w-4 h-4 mr-2" />
              New Entry
            </Button>
          } />
          <DialogContent className="bg-obsidian border-white/10 text-platinum">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold platinum-gradient">Record Transaction</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={newTx.type} onValueChange={(v: any) => setNewTx({...newTx, type: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-obsidian border-white/10">
                      <SelectItem value="IN">Money In</SelectItem>
                      <SelectItem value="OUT">Money Out</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Amount (OMR)</Label>
                  <Input 
                    type="number" 
                    value={newTx.amount} 
                    onChange={(e) => setNewTx({...newTx, amount: e.target.value})}
                    className="bg-white/5 border-white/10" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={newTx.category} onValueChange={(v) => setNewTx({...newTx, category: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-obsidian border-white/10">
                    {(newTx.type === 'IN' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input 
                  value={newTx.description} 
                  onChange={(e) => setNewTx({...newTx, description: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date" 
                  value={newTx.date} 
                  onChange={(e) => setNewTx({...newTx, date: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <Button onClick={handleAdd} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                Authorize Entry
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      <GlassCard className="p-0 overflow-hidden">
        <div className="p-4 border-b border-white/10 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <Input 
              placeholder="Search transactions..." 
              className="pl-10 bg-white/5 border-white/10 focus:border-gold/50 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="border-white/10 hover:bg-white/5 w-full md:w-auto">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>

        <div className="overflow-x-auto">
          <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Type</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Date</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Description</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Category</TableHead>
              <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Amount</TableHead>
              <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.map((t) => (
              <TableRow key={t.id} className="border-white/5 hover:bg-white/5 transition-colors">
                <TableCell>
                  {t.type === 'IN' ? (
                    <div className="flex items-center gap-2 text-green-500">
                      <ArrowUpRight className="w-3 h-3" />
                      <span className="text-xs font-bold">IN</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-500">
                      <ArrowDownRight className="w-3 h-3" />
                      <span className="text-xs font-bold">OUT</span>
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-sm text-white/60">{formatDate(t.date)}</TableCell>
                <TableCell className="text-sm font-medium">{t.description}</TableCell>
                <TableCell>
                  <span className="px-2 py-1 rounded-full bg-white/5 text-[10px] font-medium text-white/40 border border-white/10">
                    {t.category}
                  </span>
                </TableCell>
                <TableCell className={cn(
                  "text-right font-mono font-bold",
                  t.type === 'IN' ? "text-green-500" : "text-platinum"
                )}>
                  {t.type === 'IN' ? '+' : '-'} {formatOMR(t.amount)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="w-8 h-8 text-white/20 hover:text-gold hover:bg-white/5"
                      onClick={() => {
                        setEditingTx(t);
                        setIsEditOpen(true);
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="w-8 h-8 text-white/20 hover:text-red-500 hover:bg-white/5"
                      onClick={() => handleDelete(t.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filteredTransactions.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-white/20 italic">
                  No transactions found in the ledger.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </GlassCard>

    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
      <DialogContent className="bg-obsidian border-white/10 text-platinum">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold platinum-gradient">Edit Transaction</DialogTitle>
        </DialogHeader>
        {editingTx && (
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={editingTx.type} onValueChange={(v: any) => setEditingTx({...editingTx, type: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-obsidian border-white/10">
                    <SelectItem value="IN">Money In</SelectItem>
                    <SelectItem value="OUT">Money Out</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount (OMR)</Label>
                <Input 
                  type="number" 
                  value={editingTx.amount} 
                  onChange={(e) => setEditingTx({...editingTx, amount: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={editingTx.category} onValueChange={(v) => setEditingTx({...editingTx, category: v})}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-obsidian border-white/10">
                  {(editingTx.type === 'IN' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input 
                value={editingTx.description} 
                onChange={(e) => setEditingTx({...editingTx, description: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input 
                type="date" 
                value={editingTx.date} 
                onChange={(e) => setEditingTx({...editingTx, date: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <Button onClick={handleEdit} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
              Update Entry
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  </div>
);
}




