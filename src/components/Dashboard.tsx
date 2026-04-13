import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckCircle2, Clock, AlertCircle, TrendingUp, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { format, subDays, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';

interface Report {
  id: string;
  date: string;
  activity: string;
  status: string;
  duration: number;
}

export default function Dashboard() {
  const { user, isAuthReady } = useAuth();
  const [reports, setReports] = React.useState<Report[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!isAuthReady || !user) return;

    const q = query(
      collection(db, 'reports'),
      where('uid', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[];
      setReports(reportsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
    });

    return () => unsubscribe();
  }, [user, isAuthReady]);

  // Calculate stats
  const totalReports = reports.length;
  const totalDuration = reports.reduce((acc, r) => acc + r.duration, 0);
  const pendingReports = reports.filter(r => r.status === 'Pending').length;
  const verifiedReports = reports.filter(r => r.status === 'Terverifikasi').length;
  
  const avgDuration = totalReports > 0 ? (totalDuration / 60 / totalReports).toFixed(1) : 0;
  const performanceScore = totalReports > 0 ? ((verifiedReports / totalReports) * 100).toFixed(1) : 0;

  // Chart data for last 5 days
  const chartData = [4, 3, 2, 1, 0].map(daysAgo => {
    const d = subDays(new Date(), daysAgo);
    const dayName = format(d, 'EEE');
    const dayTotal = reports.filter(r => isSameDay(new Date(r.date), d)).length;
    return { name: dayName, total: dayTotal };
  });

  if (loading) {
    return (
      <div className="h-[400px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Kinerja</h2>
        <p className="text-muted-foreground">Ringkasan capaian kinerja Anda minggu ini.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Laporan</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReports}</div>
            <p className="text-xs text-muted-foreground">Laporan terkirim</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jam Kerja Efektif</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalDuration / 60).toFixed(1)}j</div>
            <p className="text-xs text-muted-foreground">Rata-rata {avgDuration}j/laporan</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status Verifikasi</CardTitle>
            <AlertCircle className={pendingReports > 0 ? "h-4 w-4 text-yellow-500" : "h-4 w-4 text-muted-foreground"} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReports} Pending</div>
            <p className="text-xs text-muted-foreground">Menunggu verifikasi atasan</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Skor Kinerja</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceScore}%</div>
            <p className="text-xs text-muted-foreground">
              {Number(performanceScore) > 80 ? 'Sangat Baik' : 'Perlu Peningkatan'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Aktivitas Harian</CardTitle>
            <CardDescription>Jumlah tugas yang diselesaikan per hari (5 hari terakhir).</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Tugas Terakhir</CardTitle>
            <CardDescription>Aktivitas terbaru yang Anda laporkan.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reports.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    item.status === 'Terverifikasi' ? "bg-green-500" : "bg-yellow-500"
                  )} />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none truncate max-w-[180px]">{item.activity}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(item.date), 'dd MMM yyyy')}</p>
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">{item.status}</div>
                </div>
              ))}
              {reports.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">Belum ada aktivitas.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

