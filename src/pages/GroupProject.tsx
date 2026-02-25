import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getSubjectById } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, ArrowLeft, FolderGit2, LogOut, User, Users, AlertCircle } from 'lucide-react';

export default function GroupProject() {
  const { id: subjectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, loading, signOut } = useAuth();
  const subject = subjectId ? getSubjectById(subjectId) : null;

  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [user, loading, navigate]);
  const handleLogout = async () => { await signOut(); navigate('/auth'); };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card shadow-soft">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center"><BookOpen className="w-5 h-5 text-primary-foreground" /></div>
            <div><h1 className="font-display font-bold text-lg">PeerReview</h1><p className="text-xs text-muted-foreground capitalize">{profile?.role} Portal</p></div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm"><div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"><User className="w-4 h-4 text-muted-foreground" /></div><span className="hidden sm:inline font-medium">{profile?.full_name}</span></div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2"><LogOut className="w-4 h-4" /><span className="hidden sm:inline">Logout</span></Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate(`/subject/${subjectId}`)} className="gap-2 mb-6 hover:bg-secondary"><ArrowLeft className="w-4 h-4" />Back to {subject?.name}</Button>
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center"><FolderGit2 className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Group Project</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>
        <Card className="animate-fade-in">
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-3 text-amber-500" />
            <h3 className="text-lg font-display font-bold mb-2">No Group Yet</h3>
            <p className="text-muted-foreground mb-4">You need to join a group before you can submit group projects.</p>
            <Button onClick={() => navigate(`/subject/${subjectId}/groups`)} className="gap-2"><Users className="w-4 h-4" />Join a Group</Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
