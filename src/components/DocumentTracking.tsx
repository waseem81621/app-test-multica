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
  FileUp, 
  AlertCircle, 
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  ShieldAlert,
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
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBusinessData } from "@/lib/useBusinessData";
import { addDocument, updateDocument, deleteItem } from "@/lib/firestoreService";
import { useAuth } from "@/lib/AuthContext";
import { format } from "date-fns";
import { cn, formatDate } from "@/lib/utils";

export function DocumentTracking() {
  const { documents } = useBusinessData();
  const { user } = useAuth();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isRenewOpen, setIsRenewOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<any>(null);
  const [renewingDoc, setRenewingDoc] = useState<any>(null);
  const [newExpiryDate, setNewExpiryDate] = useState("");
  
  const [newDoc, setNewDoc] = useState({
    title: '',
    type: 'CR' as 'CR' | 'MUNICIPAL' | 'CHAMBER' | 'VISA' | 'OTHER',
    expiryDate: format(new Date(), 'yyyy-MM-dd'),
    status: 'ACTIVE' as 'ACTIVE' | 'EXPIRING' | 'EXPIRED'
  });

  const expiringCount = documents.filter(d => d.status === 'EXPIRING').length;
  const expiredCount = documents.filter(d => d.status === 'EXPIRED').length;

  const handleAdd = async () => {
    if (!user) return;
    await addDocument({
      ...newDoc,
      uid: user.uid
    });
    setIsAddOpen(false);
    setNewDoc({
      title: '',
      type: 'CR',
      expiryDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'ACTIVE'
    });
  };

  const handleEdit = async () => {
    if (!user || !editingDoc) return;
    await updateDocument(editingDoc.id, editingDoc);
    setIsEditOpen(false);
    setEditingDoc(null);
  };

  const handleRenew = async () => {
    if (!user || !renewingDoc || !newExpiryDate) return;
    
    await updateDocument(renewingDoc.id, {
      ...renewingDoc,
      expiryDate: newExpiryDate,
      status: 'ACTIVE'
    });
    
    setIsRenewOpen(false);
    setRenewingDoc(null);
    setNewExpiryDate("");
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this document?")) {
      await deleteItem("documents", id);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold platinum-gradient">Vault</h2>
          <p className="text-white/40 text-xs md:text-sm mt-1">Track vital company documents and their compliance status.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={
            <Button className="w-full md:w-auto bg-gold hover:bg-gold/80 text-obsidian font-bold px-6 rounded-full weighted-transition">
              <FileUp className="w-4 h-4 mr-2" />
              Upload Document
            </Button>
          } />
          <DialogContent className="bg-obsidian border-white/10 text-platinum">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold platinum-gradient">Document Registration</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Document Title</Label>
                <Input 
                  value={newDoc.title} 
                  onChange={(e) => setNewDoc({...newDoc, title: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
              <div className="space-y-2">
                <Label>Upload File</Label>
                <div className="flex items-center gap-4">
                  <Input 
                    type="file" 
                    className="hidden" 
                    id="file-upload"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setNewDoc({...newDoc, title: file.name});
                    }}
                  />
                  <Button 
                    variant="outline" 
                    className="w-full border-dashed border-white/10 hover:bg-white/5 text-platinum"
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    <FileUp className="w-4 h-4 mr-2" />
                    {newDoc.title ? "Change File" : "Select from Device"}
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={newDoc.type} onValueChange={(v: any) => setNewDoc({...newDoc, type: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-obsidian border-white/10">
                      <SelectItem value="CR">Commercial Reg.</SelectItem>
                      <SelectItem value="MUNICIPAL">Municipal License</SelectItem>
                      <SelectItem value="CHAMBER">Chamber of Commerce</SelectItem>
                      <SelectItem value="VISA">Staff Visa</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Expiry Date</Label>
                  <Input 
                    type="date" 
                    value={newDoc.expiryDate} 
                    onChange={(e) => setNewDoc({...newDoc, expiryDate: e.target.value})}
                    className="bg-white/5 border-white/10" 
                  />
                </div>
              </div>
              <Button onClick={handleAdd} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
                Secure Document
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Total Docs", value: documents.length.toString().padStart(2, '0'), icon: FileUp, color: "text-platinum" },
          { label: "Active", value: documents.filter(d => d.status === 'ACTIVE').length.toString().padStart(2, '0'), icon: CheckCircle2, color: "text-green-500" },
          { label: "Expiring Soon", value: expiringCount.toString().padStart(2, '0'), icon: Clock, color: "text-gold" },
          { label: "Expired", value: expiredCount.toString().padStart(2, '0'), icon: AlertCircle, color: "text-red-500" },
        ].map((stat, i) => (
          <GlassCard key={i} className="py-4 px-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/40">{stat.label}</p>
              <h3 className={cn("text-2xl font-bold mt-1", stat.color)}>{stat.value}</h3>
            </div>
            <stat.icon className={cn("w-5 h-5 opacity-20", stat.color)} />
          </GlassCard>
        ))}
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Document Title</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Type</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Expiry Date</TableHead>
              <TableHead className="text-white/40 uppercase text-[10px] tracking-widest">Status</TableHead>
              <TableHead className="text-right text-white/40 uppercase text-[10px] tracking-widest">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documents.map((doc) => (
              <TableRow key={doc.id} className="border-white/5 hover:bg-white/5 transition-colors">
                <TableCell className="font-medium">{doc.title}</TableCell>
                <TableCell className="text-sm text-white/40">{doc.type}</TableCell>
                <TableCell className="text-sm text-white/60">{formatDate(doc.expiryDate)}</TableCell>
                <TableCell>
                  <div className={cn(
                    "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold border",
                    doc.status === 'ACTIVE' ? "bg-green-500/10 text-green-500 border-green-500/20" :
                    doc.status === 'EXPIRING' ? "bg-gold/10 text-gold border-gold/20" :
                    "bg-red-500/10 text-red-500 border-red-500/20"
                  )}>
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      doc.status === 'ACTIVE' ? "bg-green-500" :
                      doc.status === 'EXPIRING' ? "bg-gold" :
                      "bg-red-500"
                    )} />
                    {doc.status}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 hover:bg-white/10 hover:text-gold"
                      onClick={() => {
                        setEditingDoc(doc);
                        setIsEditOpen(true);
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 hover:bg-white/10 hover:text-red-500"
                      onClick={() => handleDelete(doc.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs hover:bg-white/10 hover:text-gold"
                      onClick={() => {
                        setRenewingDoc(doc);
                        setNewExpiryDate(doc.expiryDate);
                        setIsRenewOpen(true);
                      }}
                    >
                      Renew
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {documents.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-white/20 italic">
                  No documents registered in the vault.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </GlassCard>

    <Dialog open={isRenewOpen} onOpenChange={setIsRenewOpen}>
      <DialogContent className="bg-obsidian border-white/10 text-platinum">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold platinum-gradient">Renew Document</DialogTitle>
        </DialogHeader>
        {renewingDoc && (
          <div className="space-y-4 py-4">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/40">Renewing</p>
              <p className="text-lg font-bold">{renewingDoc.title}</p>
              <p className="text-xs text-white/20 mt-1">Current Expiry: {formatDate(renewingDoc.expiryDate)}</p>
            </div>
            <div className="space-y-2">
              <Label>New Expiry Date</Label>
              <Input 
                type="date" 
                value={newExpiryDate} 
                onChange={(e) => setNewExpiryDate(e.target.value)}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <Button onClick={handleRenew} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
              Confirm Renewal
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>

    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
      <DialogContent className="bg-obsidian border-white/10 text-platinum">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold platinum-gradient">Edit Document</DialogTitle>
        </DialogHeader>
        {editingDoc && (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Document Title</Label>
              <Input 
                value={editingDoc.title} 
                onChange={(e) => setEditingDoc({...editingDoc, title: e.target.value})}
                className="bg-white/5 border-white/10" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={editingDoc.type} onValueChange={(v: any) => setEditingDoc({...editingDoc, type: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-obsidian border-white/10">
                    <SelectItem value="CR">Commercial Reg.</SelectItem>
                    <SelectItem value="MUNICIPAL">Municipal License</SelectItem>
                    <SelectItem value="CHAMBER">Chamber of Commerce</SelectItem>
                    <SelectItem value="VISA">Staff Visa</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expiry Date</Label>
                <Input 
                  type="date" 
                  value={editingDoc.expiryDate} 
                  onChange={(e) => setEditingDoc({...editingDoc, expiryDate: e.target.value})}
                  className="bg-white/5 border-white/10" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editingDoc.status} onValueChange={(v: any) => setEditingDoc({...editingDoc, status: v})}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-obsidian border-white/10">
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="EXPIRING">Expiring</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleEdit} className="w-full bg-gold text-obsidian hover:bg-gold/90 font-bold mt-4">
              Update Document
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  </div>
);
}


