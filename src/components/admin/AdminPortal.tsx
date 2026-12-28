import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { checkIsStaffAdmin } from '../../lib/quotesService';
import { AdminAuthScreens, AuthScreenView } from './AdminAuthScreens';
import { AdminDashboard, AdminSection } from './AdminDashboard';

interface AdminPortalProps {
  pathname: string;
  navigate: (path: string) => void;
}

function parseAdminRoute(pathname: string): {
  authView: AuthScreenView | null;
  section: AdminSection;
  leadId: string | null;
} {
  if (pathname === '/admin/forgot-password') {
    return { authView: 'forgot', section: 'overview', leadId: null };
  }
  if (pathname === '/admin/reset-password') {
    return { authView: 'reset', section: 'overview', leadId: null };
  }
  if (pathname === '/admin/two-factor') {
    return { authView: 'two-factor', section: 'overview', leadId: null };
  }
  if (pathname === '/admin/leads') {
    return { authView: null, section: 'leads', leadId: null };
  }
  if (pathname.startsWith('/admin/leads/')) {
    const id = decodeURIComponent(pathname.replace('/admin/leads/', ''));
    return { authView: null, section: 'detail', leadId: id || null };
  }
  if (pathname === '/admin/security') {
    return { authView: null, section: 'security', leadId: null };
  }
  return { authView: null, section: 'overview', leadId: null };
}

export function AdminPortal({ pathname, navigate }: AdminPortalProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(true);

  const route = parseAdminRoute(pathname);
  const [localAuthView, setLocalAuthView] = useState<AuthScreenView>(
    route.authView ?? 'signin'
  );

  useEffect(() => {
    if (route.authView) {
      setLocalAuthView(route.authView);
    }
  }, [route.authView]);

  const verifyAdmin = useCallback(async (u: User | null) => {
    setAdminCheckLoading(true);
    try {
      const ok = await checkIsStaffAdmin(u);
      setIsAdmin(ok);
    } finally {
      setAdminCheckLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthChecked(true);
      void verifyAdmin(nextUser);
    });
    return () => unsub();
  }, [verifyAdmin]);

  const handleChangeAuthView = useCallback(
    (view: AuthScreenView) => {
      setLocalAuthView(view);
      if (view === 'forgot') navigate('/admin/forgot-password');
      else if (view === 'reset') navigate('/admin/reset-password');
      else if (view === 'two-factor') navigate('/admin/two-factor');
      else navigate('/admin');
    },
    [navigate]
  );

  const handleNavigateSection = useCallback(
    (section: AdminSection, leadId?: string) => {
      if (section === 'overview') navigate('/admin');
      else if (section === 'leads') navigate('/admin/leads');
      else if (section === 'detail' && leadId) navigate(`/admin/leads/${encodeURIComponent(leadId)}`);
      else if (section === 'security') navigate('/admin/security');
    },
    [navigate]
  );

  if (!authChecked || (user && adminCheckLoading)) {
    return (
      <div className="min-h-screen bg-[#FFFBEB] flex items-center justify-center p-6 text-[#1C1712]">
        <div className="inline-flex items-center gap-3 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-[#9A5A08]" aria-hidden="true" />
          <span>Checking staff session...</span>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <AdminAuthScreens
        view={localAuthView}
        onChangeView={handleChangeAuthView}
        onBackToSite={() => navigate('/')}
        currentUser={user}
        authChecked={authChecked}
        isAdmin={isAdmin}
        adminCheckLoading={adminCheckLoading}
        onRefreshAdminStatus={() => verifyAdmin(auth.currentUser)}
      />
    );
  }

  return (
    <AdminDashboard
      user={user}
      section={route.section}
      selectedLeadId={route.leadId}
      onNavigateSection={handleNavigateSection}
      onBackToSite={() => navigate('/')}
    />
  );
}
