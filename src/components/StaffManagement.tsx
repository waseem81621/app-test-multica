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
  UserPlus, 
  FileText, 
  Download,
  Calendar,
  Users,
  Wallet,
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
import { addStaff, updateStaff, deleteItem } from "@/lib/firestoreService";
import { useAuth } from "@/lib/AuthContext";
import { format } from "date-fns";
import { formatOMR, formatDate } from "@/lib/utils";

export function StaffManagement() {
  const { staff } = useBusinessData();
  const { user } = useAuth();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPayslipOpen, setIsPayslipOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [payslipStaff, setPayslipStaff] = useState<any>(null);
  
  const [newStaff, setNewStaff] = useState({
    name: '',
    position: '',
    salary: '',
    joiningDate: format(new Date(), 'yyyy-MM-dd'),
    gratuityAccrued: '0'
  });

  const totalPayroll = staff.reduce((sum, s) => sum + s.salary, 0);
  const totalGratuity = staff.reduce((sum, s) => sum + (s.gratuityAccrued || 0), 0);

  const handleAdd = async () => {
    if (!user) return;
    
    if (!newStaff.name || !newStaff.position || !newStaff.salary) {
      alert("Please fill in all required fields (Name, Position, Salary).");
      return;
    }

    await addStaff({
      ...newStaff,
      salary: parseFloat(newStaff.salary),
      gratuityAccrued: parseFloat(newStaff.gratuityAccrued),
      uid: user.uid,
      documents: []
    });
    setIsAddOpen(false);
    setNewStaff({
      name: '',
      position: '',
      salary: '',
      joiningDate: format(new Date(), 'yyyy-MM-dd'),
      gratuityAccrued: '0'
    });
  };

  const handleEdit = async () => {
    if (!user || !editingStaff) return;

    if (!editingStaff.name || !editingStaff.position || !editingStaff.salary) {
      alert("Please fill in all required fields (Name, Position, Salary).");
      return;
    }

    await updateStaff(editingStaff.id, {
      ...editingStaff,
      salary: parseFloat(editingStaff.salary.toString()),
      gratuityAccrued: parseFloat(editingStaff.gratuityAccrued.toString())
    });
    setIsEditOpen(false);
    setEditingStaff(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this staff member?")) {
      await deleteItem("staff", id);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold platinum-gradient">Human Capital</h2>
          <p className="text-white/40 text-xs md:text-sm mt-1">Manage your team, salaries, and gratuity accruals.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={
            <Button className="w-full md:w-auto bg-gold hover:bg-gold/80 text-obsidian font-bold px-6 rounded-full weighted-transition">
              <UserPlus className="w-4 h-4 mr-2" />
              Add Staff
            </Button>
          } />
          <DialogContent className="bg-obsidian border-white/10 text-platinum">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold platinum-gradient">Staff Onboarding</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input 
                  value={newStaff.name} 
                  onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Position</Label>
                <Input 
                  value={newStaff.position} 
                  onChange={(e) => setNewStaff({...newStaff, position: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Monthly Salary (OMR)</Label>
                  <Input 
                    type="number" 
                    value={newStaff.salary} 
                    onChange={(e) => setNewStaff({...newStaff, salary: e.target.value})}
                    className="bg-white/5 border-white/10" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Joining Date</Label>
                  <Input 
                    type="date" 
                    value={newStaff.joiningDate} 
                    onChange={(e) => setNewStaff({...newStaff, joiningDate: e.target.value})}
                    className="bg-white/5 border-white/10" 
                  />
                </div>
              </div>
              <Button onClick={handleAdd} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                Register Staff
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="flex flex-col items-center text-center py-8">
          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">Total Monthly Payroll</p>
          <h3 className="text-3xl font-bold">{formatOMR(totalPayroll)}</h3>
        </GlassCard>
        <GlassCard className="flex flex-col items-center text-center py-8">
          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">Total Staff</p>
          <h3 className="text-3xl font-bold">{staff.length.toString().padStart(2, '0')}</h3>
        </GlassCard>
        <GlassCard className="flex flex-col items-center text-center py-8">
          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">Gratuity Provision</p>
          <h3 className="text-3xl font-bold">{formatOMR(totalGratuity)}</h3>
        </GlassCard>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Name</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Position</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Joining Date</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Salary (OMR)</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Gratuity</TableHead>
              <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staff.map((s) => (
              <TableRow key={s.id} className="border-white/5 hover:bg-white/5 transition-colors">
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-sm text-white/60">{s.position}</TableCell>
                <TableCell className="text-sm text-white/60">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3 text-gold/50" />
                    {formatDate(s.joiningDate)}
                  </div>
                </TableCell>
                <TableCell className="font-mono font-bold">{formatOMR(s.salary)}</TableCell>
                <TableCell className="text-sm text-gold/80 font-medium">{formatOMR(s.gratuityAccrued || 0)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 hover:bg-white/10 hover:text-gold"
                      onClick={() => {
                        setEditingStaff(s);
                        setIsEditOpen(true);
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 hover:bg-white/10 hover:text-red-500"
                      onClick={() => handleDelete(s.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 hover:bg-white/10 hover:text-gold"
                      onClick={() => {
                        setPayslipStaff(s);
                        setIsPayslipOpen(true);
                      }}
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {staff.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-white/20 italic">
                  No staff members registered.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </GlassCard>

    <Dialog open={isPayslipOpen} onOpenChange={setIsPayslipOpen}>
      <DialogContent className="bg-white text-obsidian max-w-2xl p-0 overflow-hidden">
        {payslipStaff && (
          <div className="p-8 space-y-8 print:p-0">
            <div className="flex justify-between items-start border-b-2 border-gold pb-6">
              <div>
                <h2 className="text-2xl font-black tracking-tighter uppercase italic">ZAM-TECH</h2>
                <p className="text-[10px] uppercase tracking-widest text-obsidian/40">Sultanate Business Suite</p>
              </div>
              <div className="text-right">
                <h3 className="text-xl font-bold uppercase tracking-tight">Salary Slip</h3>
                <p className="text-xs text-obsidian/60">{format(new Date(), 'MMMM yyyy')}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 text-sm">
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-obsidian/40">Employee Details</p>
                <p className="font-bold text-lg">{payslipStaff.name}</p>
                <p className="text-obsidian/60">{payslipStaff.position}</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-[10px] uppercase tracking-widest text-obsidian/40">Joining Date</p>
                <p className="font-medium">{formatDate(payslipStaff.joiningDate)}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-obsidian/5 p-4 rounded-lg">
                <div className="flex justify-between items-center py-2 border-b border-obsidian/10">
                  <span className="font-medium">Basic Salary</span>
                  <span className="font-mono font-bold">{formatOMR(payslipStaff.salary)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-obsidian/10">
                  <span className="font-medium text-obsidian/60">Allowances</span>
                  <span className="font-mono text-obsidian/60">{formatOMR(0)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-obsidian/10">
                  <span className="font-medium text-obsidian/60">Deductions</span>
                  <span className="font-mono text-obsidian/60">-{formatOMR(0)}</span>
                </div>
                <div className="flex justify-between items-center pt-4">
                  <span className="text-lg font-bold uppercase tracking-tight">Net Payable</span>
                  <span className="text-xl font-black text-gold">{formatOMR(payslipStaff.salary)}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 pt-12">
              <div className="border-t border-obsidian/20 pt-2">
                <p className="text-[10px] uppercase tracking-widest text-obsidian/40">Employee Signature</p>
              </div>
              <div className="border-t border-obsidian/20 pt-2 text-right">
                <p className="text-[10px] uppercase tracking-widest text-obsidian/40">Authorized Signatory</p>
              </div>
            </div>

            <div className="flex justify-end gap-4 print:hidden pt-4">
              <Button variant="outline" onClick={() => setIsPayslipOpen(false)}>Close</Button>
              <Button onClick={() => window.print()} className="bg-gold text-obsidian hover:bg-gold/90 font-bold">
                <Download className="w-4 h-4 mr-2" />
                Download / Print
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>

    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
      <DialogContent className="bg-obsidian border-white/10 text-platinum">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold platinum-gradient">Edit Staff Member</DialogTitle>
        </DialogHeader>
        {editingStaff && (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input 
                value={editingStaff.name} 
                onChange={(e) => setEditingStaff({...editingStaff, name: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="space-y-2">
              <Label>Position</Label>
              <Input 
                value={editingStaff.position} 
                onChange={(e) => setEditingStaff({...editingStaff, position: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Monthly Salary (OMR)</Label>
                <Input 
                  type="number" 
                  value={editingStaff.salary} 
                  onChange={(e) => setEditingStaff({...editingStaff, salary: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Joining Date</Label>
                <Input 
                  type="date" 
                  value={editingStaff.joiningDate} 
                  onChange={(e) => setEditingStaff({...editingStaff, joiningDate: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Gratuity Accrued (OMR)</Label>
              <Input 
                type="number" 
                value={editingStaff.gratuityAccrued} 
                onChange={(e) => setEditingStaff({...editingStaff, gratuityAccrued: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <Button onClick={handleEdit} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
              Update Staff
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  </div>
);
}

