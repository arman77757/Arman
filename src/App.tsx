/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Layout from '@/components/Layout';
import Dashboard from '@/components/Dashboard';
import ReportForm from '@/components/ReportForm';
import ReportList from '@/components/ReportList';
import PrintReport from '@/components/PrintReport';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { loginWithGoogle, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { LogIn, Loader2, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { doc, updateDoc } from 'firebase/firestore';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [isEditing, setIsEditing] = React.useState(false);
  const [editLoading, setEditLoading] = React.useState(false);
  const [profileForm, setProfileForm] = React.useState({
    nip: '',
    jabatan: '',
    pangkat: '',
    unitKerja: '',
    tugasTambahan: ''
  });

  React.useEffect(() => {
    if (profile) {
      setProfileForm({
        nip: profile.nip || '',
        jabatan: profile.jabatan || '',
        pangkat: profile.pangkat || '',
        unitKerja: profile.unitKerja || '',
        tugasTambahan: profile.tugasTambahan || ''
      });
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="space-y-2">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground font-bold text-3xl mx-auto shadow-lg">
              E
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">E-Kinerja GTK</h1>
            <p className="text-muted-foreground">Laporan Capaian Kinerja Harian Pegawai</p>
          </div>
          
          <div className="bg-card border rounded-xl p-8 shadow-sm space-y-6">
            <p className="text-sm text-muted-foreground">
              Silakan masuk menggunakan akun Google Anda untuk mulai melaporkan kinerja harian.
            </p>
            <Button onClick={loginWithGoogle} className="w-full h-12 gap-3 text-lg" size="lg">
              <LogIn className="w-5 h-5" />
              Masuk dengan Google
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground">
            Khusus Guru dan Tenaga Kependidikan (GTK)
          </p>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async () => {
    setEditLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), profileForm);
      setIsEditing(false);
      alert('Profil berhasil diperbarui!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setEditLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'report':
        return <ReportForm />;
      case 'history':
        return <ReportList />;
      case 'print':
        return <PrintReport />;
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold tracking-tight">Profil Pegawai</h2>
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)}>Edit Profil</Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Batal</Button>
                  <Button onClick={handleUpdateProfile} disabled={editLoading}>
                    {editLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Simpan
                  </Button>
                </div>
              )}
            </div>
            <div className="bg-card border rounded-lg p-6 flex flex-col items-center text-center space-y-4">
              <div className="w-24 h-24 rounded-full bg-accent flex items-center justify-center text-3xl font-bold overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  user.displayName?.charAt(0) || 'U'
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold">{user.displayName}</h3>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl text-left pt-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">NIP</Label>
                  {isEditing ? (
                    <Input value={profileForm.nip} onChange={e => setProfileForm({...profileForm, nip: e.target.value})} placeholder="Masukkan NIP" />
                  ) : (
                    <p className="text-sm font-medium">{profile?.nip || '-'}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">Jabatan</Label>
                  {isEditing ? (
                    <Input value={profileForm.jabatan} onChange={e => setProfileForm({...profileForm, jabatan: e.target.value})} placeholder="Contoh: Guru Madya" />
                  ) : (
                    <p className="text-sm font-medium">{profile?.jabatan || '-'}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">Pangkat/Golongan</Label>
                  {isEditing ? (
                    <Input value={profileForm.pangkat} onChange={e => setProfileForm({...profileForm, pangkat: e.target.value})} placeholder="Contoh: Pembina / IV-a" />
                  ) : (
                    <p className="text-sm font-medium">{profile?.pangkat || '-'}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">Unit Kerja</Label>
                  {isEditing ? (
                    <Input value={profileForm.unitKerja} onChange={e => setProfileForm({...profileForm, unitKerja: e.target.value})} placeholder="Nama Sekolah" />
                  ) : (
                    <p className="text-sm font-medium">{profile?.unitKerja || '-'}</p>
                  )}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-xs text-muted-foreground uppercase font-semibold">Tugas Tambahan</Label>
                  {isEditing ? (
                    <Input value={profileForm.tugasTambahan} onChange={e => setProfileForm({...profileForm, tugasTambahan: e.target.value})} placeholder="Contoh: Wali Kelas, Kepala Lab" />
                  ) : (
                    <p className="text-sm font-medium">{profile?.tugasTambahan || '-'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}


export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}


