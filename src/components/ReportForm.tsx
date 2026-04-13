import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Send, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function ReportForm() {
  const { user } = useAuth();
  const [date, setDate] = React.useState<Date>(new Date());
  const [loading, setLoading] = React.useState(false);
  const [formData, setFormData] = React.useState({
    category: 'utama',
    activity: '',
    description: '',
    output: '',
    duration: '',
    evidence: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      const reportData = {
        uid: user.uid,
        date: date.toISOString(),
        category: formData.category,
        activity: formData.activity,
        description: formData.description,
        output: formData.output,
        duration: Number(formData.duration),
        evidence: formData.evidence,
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'reports'), reportData);
      
      // Reset form
      setFormData({
        category: 'utama',
        activity: '',
        description: '',
        output: '',
        duration: '',
        evidence: ''
      });
      alert('Laporan berhasil dikirim!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reports');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Lapor Kinerja</h2>
        <p className="text-muted-foreground">Input kegiatan harian Anda di sini.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Form Laporan Harian</CardTitle>
            <CardDescription>Pastikan data yang Anda masukkan sudah sesuai dengan tugas dan fungsi.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Tanggal Kegiatan</Label>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !date && "text-muted-foreground"
                        )}
                      />
                    }
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pilih tanggal</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(d) => d && setDate(d)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="category">Kategori Tugas</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(v) => setFormData({...formData, category: v})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="utama">Tugas Utama (Mengajar/Mendidik)</SelectItem>
                    <SelectItem value="tambahan">Tugas Tambahan (Wali Kelas/Kepala Lab)</SelectItem>
                    <SelectItem value="pengembangan">Pengembangan Diri</SelectItem>
                    <SelectItem value="penunjang">Tugas Penunjang</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="activity">Uraian Kegiatan</Label>
              <Input 
                id="activity" 
                placeholder="Contoh: Melaksanakan pembelajaran Matematika Kelas IX-A" 
                required
                value={formData.activity}
                onChange={(e) => setFormData({...formData, activity: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Detail Kegiatan</Label>
              <Textarea 
                id="description" 
                placeholder="Jelaskan secara detail apa yang dilakukan..." 
                className="min-h-[100px]"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="output">Hasil/Output</Label>
                <Input 
                  id="output" 
                  placeholder="Contoh: Laporan Nilai, RPP, atau Daftar Hadir" 
                  value={formData.output}
                  onChange={(e) => setFormData({...formData, output: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Durasi (Menit)</Label>
                <Input 
                  id="duration" 
                  type="number" 
                  placeholder="Contoh: 120" 
                  required
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="evidence">Link Bukti Dukung (Opsional)</Label>
              <Input 
                id="evidence" 
                placeholder="https://drive.google.com/..." 
                value={formData.evidence}
                onChange={(e) => setFormData({...formData, evidence: e.target.value})}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setFormData({
              category: 'utama',
              activity: '',
              description: '',
              output: '',
              duration: '',
              evidence: ''
            })}>Reset</Button>
            <Button className="gap-2" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Kirim Laporan
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

