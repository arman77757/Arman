import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Printer, Download, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';

interface Report {
  id: string;
  date: string;
  activity: string;
  category: string;
  duration: number;
  status: string;
  output: string;
}

export default function PrintReport() {
  const { user, profile } = useAuth();
  const [month, setMonth] = React.useState(new Date().getMonth().toString());
  const [year, setYear] = React.useState(new Date().getFullYear().toString());
  const [reports, setReports] = React.useState<Report[]>([]);
  const [loading, setLoading] = React.useState(false);

  const months = [
    { value: '0', label: 'Januari' },
    { value: '1', label: 'Februari' },
    { value: '2', label: 'Maret' },
    { value: '3', label: 'April' },
    { value: '4', label: 'Mei' },
    { value: '5', label: 'Juni' },
    { value: '6', label: 'Juli' },
    { value: '7', label: 'Agustus' },
    { value: '8', label: 'September' },
    { value: '9', label: 'Oktober' },
    { value: '10', label: 'November' },
    { value: '11', label: 'Desember' },
  ];

  const years = Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() - i).toString());

  React.useEffect(() => {
    if (!user) return;
    
    setLoading(true);
    const startDate = startOfMonth(new Date(parseInt(year), parseInt(month)));
    const endDate = endOfMonth(new Date(parseInt(year), parseInt(month)));

    const q = query(
      collection(db, 'reports'),
      where('uid', '==', user.uid),
      where('date', '>=', startDate.toISOString()),
      where('date', '<=', endDate.toISOString()),
      orderBy('date', 'asc')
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
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, month, year]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Cetak Laporan</h2>
          <p className="text-muted-foreground">Pilih bulan dan tahun untuk mencetak laporan kinerja.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handlePrint} disabled={reports.length === 0}>
            <Printer className="w-4 h-4 mr-2" />
            Cetak
          </Button>
        </div>
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Filter Periode</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <div className="space-y-2 flex-1 min-w-[200px]">
            <label className="text-sm font-medium">Bulan</label>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Bulan" />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 flex-1 min-w-[200px]">
            <label className="text-sm font-medium">Tahun</label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih Tahun" />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={y}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Printable Area */}
      <div className="bg-white text-black p-8 rounded-lg border shadow-sm print:shadow-none print:border-none print:p-0 print-area">
        <div className="text-center space-y-2 mb-8">
          <h3 className="text-xl font-bold uppercase">Laporan Capaian Kinerja Harian</h3>
          <p className="text-sm font-medium uppercase">Periode: {months[parseInt(month)].label} {year}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8 text-sm">
          <div className="space-y-1">
            <p><span className="font-semibold w-32 inline-block">Nama</span>: {user?.displayName}</p>
            <p><span className="font-semibold w-32 inline-block">NIP</span>: {profile?.nip || '-'}</p>
            <p><span className="font-semibold w-32 inline-block">Jabatan</span>: {profile?.jabatan || '-'}</p>
          </div>
          <div className="space-y-1">
            <p><span className="font-semibold w-32 inline-block">Pangkat/Gol</span>: {profile?.pangkat || '-'}</p>
            <p><span className="font-semibold w-32 inline-block">Unit Kerja</span>: {profile?.unitKerja || '-'}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            Tidak ada data laporan untuk periode ini.
          </div>
        ) : (
          <table className="w-full border-collapse border border-black text-xs">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-2 w-10">No</th>
                <th className="border border-black p-2 w-24">Tanggal</th>
                <th className="border border-black p-2">Uraian Kegiatan</th>
                <th className="border border-black p-2 w-32">Hasil/Output</th>
                <th className="border border-black p-2 w-20">Durasi</th>
                <th className="border border-black p-2 w-24">Status</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report, index) => (
                <tr key={report.id}>
                  <td className="border border-black p-2 text-center">{index + 1}</td>
                  <td className="border border-black p-2 text-center">{format(new Date(report.date), 'dd/MM/yyyy')}</td>
                  <td className="border border-black p-2">{report.activity}</td>
                  <td className="border border-black p-2">{report.output || '-'}</td>
                  <td className="border border-black p-2 text-center">{report.duration}m</td>
                  <td className="border border-black p-2 text-center">{report.status}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold">
                <td colSpan={4} className="border border-black p-2 text-right">Total Jam Kerja Efektif</td>
                <td className="border border-black p-2 text-center">{(reports.reduce((acc, r) => acc + r.duration, 0) / 60).toFixed(1)}j</td>
                <td className="border border-black p-2"></td>
              </tr>
            </tfoot>
          </table>
        )}

        <div className="mt-12 grid grid-cols-2 gap-8 text-sm text-center">
          <div className="space-y-16">
            <p>Mengetahui,<br/>Atasan Langsung</p>
            <p className="font-bold underline">( ............................................ )</p>
          </div>
          <div className="space-y-16">
            <p>Jakarta, {format(new Date(), 'dd MMMM yyyy', { locale: id })}<br/>Pegawai yang bersangkutan</p>
            <p className="font-bold underline">( {user?.displayName} )</p>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            size: A4;
            margin: 2cm;
          }
        }
      `}} />
    </div>
  );
}
