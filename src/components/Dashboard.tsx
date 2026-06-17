import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  Calendar as CalendarIcon,
  Clock,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { GlassCard } from "./ui/GlassCard";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useBusinessData } from "@/lib/useBusinessData";
import { format } from "date-fns";
import { formatOMR, formatDate } from "@/lib/utils";

export function Dashboard() {
  const { moneyIn, moneyOut, netProfit, transactions, documents } = useBusinessData();

  // Prepare chart data from real transactions
  const last6Months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const monthName = format(d, 'MMM');
    const monthYear = format(d, 'yyyy-MM');
    
    const monthlyIn = transactions
      .filter(t => t.type === 'IN' && t.date.startsWith(monthYear))
      .reduce((sum, t) => sum + t.amount, 0);
      
    const monthlyOut = transactions
      .filter(t => t.type === 'OUT' && t.date.startsWith(monthYear))
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      name: monthName,
      income: monthlyIn,
      expense: monthlyOut
    };
  });

  const upcomingDeadlines = documents
    .filter(d => d.status !== 'ACTIVE')
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold platinum-gradient">Executive Overview</h2>
          <p className="text-white/40 text-xs md:text-sm mt-1">Real-time financial performance of your Sultanate enterprise.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <GlassCard className="py-2 px-4 flex items-center gap-2 w-full md:w-auto justify-center">
            <CalendarIcon className="w-4 h-4 text-gold" />
            <span className="text-xs font-medium">{formatDate(new Date().toISOString())}</span>
          </GlassCard>
        </div>
      </header>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard delay={0.1}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <ArrowUpRight className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-white/40">Money In</span>
          </div>
          <h3 className="text-2xl font-bold">{formatOMR(moneyIn)}</h3>
          <p className="text-xs text-green-500 mt-1">Real-time revenue</p>
        </GlassCard>

        <GlassCard delay={0.2}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-red-500/10 rounded-lg">
              <ArrowDownRight className="w-5 h-5 text-red-500" />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-white/40">Money Out</span>
          </div>
          <h3 className="text-2xl font-bold">{formatOMR(moneyOut)}</h3>
          <p className="text-xs text-red-500 mt-1">Operational overhead</p>
        </GlassCard>

        <GlassCard delay={0.3}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-gold/10 rounded-lg">
              <Wallet className="w-5 h-5 text-gold" />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-white/40">Net Profit</span>
          </div>
          <h3 className="text-2xl font-bold">{formatOMR(netProfit)}</h3>
          <p className="text-xs text-gold mt-1">Monthly performance</p>
        </GlassCard>
      </div>

      {/* Chart & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-2" delay={0.4}>
          <h3 className="text-lg font-medium mb-6">Profit Performance</h3>
          <div className="h-[200px] md:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last6Months}>
                <defs>
                  <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#ffffff40" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `OMR ${value}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#151515', 
                    border: '1px solid #ffffff10',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#D4AF37" 
                  fillOpacity={1} 
                  fill="url(#colorIn)" 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="expense" 
                  stroke="rgba(255,255,255,0.2)" 
                  fill="transparent" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard delay={0.5}>
          <h3 className="text-lg font-medium mb-6">Upcoming Deadlines</h3>
          <div className="space-y-4">
            {upcomingDeadlines.length > 0 ? upcomingDeadlines.map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                <div className={`p-2 rounded-full ${item.status === 'EXPIRED' ? 'bg-red-500/10' : 'bg-gold/10'}`}>
                  <Clock className={`w-4 h-4 ${item.status === 'EXPIRED' ? 'text-red-500' : 'text-gold'}`} />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-[10px] text-white/40">{formatDate(item.expiryDate)}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-12">
                <p className="text-white/20 text-xs italic">No urgent deadlines detected.</p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
