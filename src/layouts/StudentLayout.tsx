import React, { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase/client';

type StudentProfile = {
  id: string;
  name: string | null;
  email: string | null;
  role: string | null;
};

type AccessState = 'loading' | 'qualified' | 'unavailable' | 'error';

export const StudentLayout: React.FC = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [access, setAccess] = useState<AccessState>('loading');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    const checkAccess = async () => {
      if (!supabase) {
        if (mounted) setAccess('error');
        return;
      }

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        if (mounted) navigate('/login', { replace: true });
        return;
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, name, email, role')
        .eq('id', user.id)
        .single();

      if (profileError || !profileData || profileData.role !== 'student') {
        if (mounted) setAccess('error');
        return;
      }

      if (mounted) setProfile(profileData as StudentProfile);

      // Fail closed: access is granted only when the server-side RPC returns true.
      const { data: isQualified, error: qualificationError } = await supabase.rpc(
        'student_is_grand_finale_qualified'
      );

      if (!mounted) return;
      if (qualificationError) {
        console.error('Grand Finale qualification check failed:', qualificationError);
        setAccess('error');
      } else {
        setAccess(isQualified === true ? 'qualified' : 'unavailable');
      }
    };

    void checkAccess();
    return () => { mounted = false; };
  }, [navigate]);

  const handleLogout = async () => {
    if (!window.confirm('Are you sure you want to log out?')) return;
    if (supabase) await supabase.auth.signOut();
    navigate('/', { replace: true });
  };

  if (access === 'loading') {
    return <div className="min-h-screen bg-[#07090D] text-[#F5F7FA] flex items-center justify-center font-mono text-sm">VERIFYING GRAND FINALE ACCESS...</div>;
  }

  if (access === 'error') {
    return (
      <div className="min-h-screen bg-[#07090D] text-[#F5F7FA] flex items-center justify-center p-6">
        <div className="max-w-lg text-center space-y-4">
          <h1 className="text-2xl font-black">ACCESS CHECK UNAVAILABLE</h1>
          <p className="text-sm text-[#8B96A5]">We couldn't verify your Grand Finale qualification. Please contact the NIErnaya organizing committee. Access is blocked until verification succeeds.</p>
          <button onClick={handleLogout} className="px-5 py-2 rounded-lg bg-[#FF7A30] text-black font-bold">SIGN OUT</button>
        </div>
      </div>
    );
  }

  if (access === 'unavailable') {
    return (
      <div className="min-h-screen bg-[#07090D] text-[#F5F7FA] flex flex-col">
        <header className="h-16 border-b border-white/10 bg-[#0D1219] px-5 sm:px-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xs font-mono text-[#8B96A5] hover:text-white"><ArrowLeft className="w-4 h-4" /> PUBLIC SITE</Link>
          <button onClick={handleLogout} className="flex items-center gap-2 text-xs font-mono text-[#8B96A5] hover:text-red-400"><LogOut className="w-4 h-4" /> SIGN OUT</button>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-xl text-center space-y-4">
            <p className="text-xs tracking-[0.25em] font-mono text-[#FF7A30]">NIERNAYA 2026 · GRAND FINALE</p>
            <h1 className="text-3xl sm:text-4xl font-black">DASHBOARD NOT AVAILABLE</h1>
            <p className="text-sm leading-7 text-[#8B96A5]">This dashboard is available only to teams selected for the Grand Finale. If you believe this is an error, please contact the NIErnaya organizing committee.</p>
          </div>
        </main>
      </div>
    );
  }

  if (location.pathname !== '/student/dashboard') {
    return <Navigate to="/student/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#07090D] text-[#F5F7FA] flex flex-col">
      <header className="h-16 border-b border-white/10 bg-[#0D1219]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-xs font-mono text-[#8B96A5] hover:text-white"><ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">PUBLIC SITE</span></Link>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2"><span className="font-black text-base text-white">NIErnaya</span><span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FF7A30]/20 text-[#FF7A30] border border-[#FF7A30]/30 font-bold">GRAND FINALE</span></div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block"><div className="text-xs font-bold text-white font-mono">{profile?.name || profile?.email || 'Student'}</div><div className="text-[10px] text-[#8B96A5] font-mono">Read-only finalist access</div></div>
          <button onClick={handleLogout} title="Sign Out" className="p-2 rounded-lg bg-[#121A23] border border-white/10 hover:border-red-500/50 hover:text-red-400"><LogOut className="w-4 h-4" /></button>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">
        {/* Finalists may view the existing dashboard only. Team editing and submission routes are blocked. */}
        <Outlet />
      </main>
    </div>
  );
};

export default StudentLayout;
