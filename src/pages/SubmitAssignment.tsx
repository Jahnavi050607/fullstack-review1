import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getSubjectById } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { validateUrl, getSafeUrl } from '@/lib/validation';
import { BookOpen, ArrowLeft, Upload, LogOut, User, Link, FileText, Send, CheckCircle } from 'lucide-react';

interface Submission {
  id: string;
  title: string;
  description: string;
  link_url: string | null;
  created_at: string;
  grade: number | null;
  teacher_feedback: string | null;
}

export default function SubmitAssignment() {
  const { id: subjectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile, loading, signOut } = useAuth();
  const { toast } = useToast();
  const subject = subjectId ? getSubjectById(subjectId) : null;
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { if (!loading && !user) navigate('/auth'); }, [user, loading, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { toast({ variant: 'destructive', title: 'Error', description: 'Please enter a title.' }); return; }
    if (linkUrl.trim() && !validateUrl(linkUrl.trim())) { toast({ variant: 'destructive', title: 'Invalid URL', description: 'Please enter a valid HTTP or HTTPS URL.' }); return; }
    setIsSubmitting(true);
    const newSubmission: Submission = { id: crypto.randomUUID(), title: title.trim(), description: description.trim(), link_url: linkUrl.trim() || null, created_at: new Date().toISOString(), grade: null, teacher_feedback: null };
    setSubmissions(prev => [newSubmission, ...prev]);
    toast({ title: 'Submitted!', description: 'Your assignment has been submitted successfully.' });
    setTitle(''); setDescription(''); setLinkUrl('');
    setIsSubmitting(false);
  };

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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center"><Upload className="w-6 h-6 text-white" /></div>
            <div><h2 className="text-3xl font-display font-bold">Submit Assignment</h2><p className="text-muted-foreground">{subject?.name}</p></div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="animate-fade-in">
            <CardHeader><CardTitle className="font-display flex items-center gap-2"><Send className="w-5 h-5" />New Submission</CardTitle><CardDescription>Submit your assignment with a link and description</CardDescription></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="title">Title *</Label><Input id="title" placeholder="Assignment title" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
                <div className="space-y-2"><Label htmlFor="link">Link (GitHub, Drive, etc.)</Label><div className="relative"><Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input id="link" placeholder="https://..." value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="pl-10" /></div></div>
                <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" placeholder="Describe your submission..." value={description} onChange={(e) => setDescription(e.target.value)} rows={5} /></div>
                <Button type="submit" className="w-full gradient-primary gap-2" disabled={isSubmitting}><Send className="w-4 h-4" />{isSubmitting ? 'Submitting...' : 'Submit Assignment'}</Button>
              </form>
            </CardContent>
          </Card>
          <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            <h3 className="text-xl font-display font-bold mb-4 flex items-center gap-2"><FileText className="w-5 h-5" />Your Submissions</h3>
            {submissions.length > 0 ? (
              <div className="space-y-4">
                {submissions.map(submission => (
                  <Card key={submission.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-accent/20"><CheckCircle className="w-4 h-4 text-accent" /></div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{submission.title}</h4>
                          {submission.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{submission.description}</p>}
                          {getSafeUrl(submission.link_url) && <a href={getSafeUrl(submission.link_url)!} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1 mt-2"><Link className="w-3 h-3" />View Link</a>}
                          <p className="text-xs text-muted-foreground mt-2">Submitted {new Date(submission.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card><CardContent className="py-8 text-center text-muted-foreground"><FileText className="w-12 h-12 mx-auto mb-3 opacity-50" /><p>No submissions yet</p><p className="text-sm">Submit your first assignment above</p></CardContent></Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
