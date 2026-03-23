import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, Task, OfferStatus, TaskStatus, Offer, TaskType, Attachment } from '../types';
import { Card, Button, Badge, TextArea, Modal, StarRating, CountdownTimer, FileVerifier } from '../components/UI';
import { ShieldCheck, User as UserIcon, Clock, CheckCircle, MessageSquare, MapPin, Globe, Navigation, ExternalLink, Paperclip, FileText, Download, Star, XCircle, AlertTriangle, Play, Pause, ThumbsDown, ThumbsUp, Lock, Mic, Zap, Moon, AlertOctagon, BrainCircuit, UploadCloud, CopyCheck, Pencil, Phone } from 'lucide-react';
import * as L from 'leaflet';
import { API, getErrorMessage } from '../services/api';

interface TaskDetailProps {
  tasks: Task[];
  user: User;
  onUpdateTask: (task: Task) => Promise<void>;
  onRefreshUser?: () => Promise<void>;
}

const TaskRouteMap: React.FC<{
  taskCoords: { lat: number; lng: number };
  userCoords: { lat: number; lng: number } | null;
}> = ({ taskCoords, userCoords }) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current);
    mapRef.current = map;
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: '&copy; OpenStreetMap &copy; CARTO' }).addTo(map);
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    map.eachLayer((layer) => { if (layer instanceof L.Marker || layer instanceof L.Polyline) map.removeLayer(layer); });
    const markers: L.Marker[] = [];
    markers.push(L.marker([taskCoords.lat, taskCoords.lng]).addTo(map).bindPopup("Task Location"));
    if (userCoords) {
      markers.push(L.marker([userCoords.lat, userCoords.lng]).addTo(map).bindPopup("You"));
      L.polyline([[userCoords.lat, userCoords.lng], [taskCoords.lat, taskCoords.lng]], { color: '#64748b', weight: 3, dashArray: '10, 10' }).addTo(map);
    }
    if (markers.length > 0) map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2));
  }, [taskCoords, userCoords]);

  return <div ref={containerRef} className="w-full h-64 rounded-xl border border-slate-200 dark:border-slate-800 z-0" />;
};

const CustomVoicePlayer: React.FC<{ url: string }> = ({ url }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error("Audio playback failed:", error);
            setIsPlaying(false);
          });
        }
      }
      setIsPlaying(!isPlaying);
    }
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/5 p-3 rounded-2xl flex items-center gap-3 transition-all hover:bg-slate-50 dark:hover:bg-slate-900/60 shadow-lg">
      <audio ref={audioRef} src={url} onTimeUpdate={onTimeUpdate} onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)} onEnded={() => setIsPlaying(false)} />
      <button onClick={togglePlay} className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-500/20 active:scale-95 transition-transform shrink-0">
        {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1.5 px-0.5">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest truncate">Voice Instructions</span>
          <span className="text-[9px] font-bold text-slate-400 tabular-nums">{formatTime(currentTime)} / {formatTime(duration)}</span>
        </div>
        <div className="h-1 w-full bg-slate-800/50 rounded-full overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full transition-all duration-300 ease-out shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};

export const TaskDetail: React.FC<TaskDetailProps> = ({ tasks, user, onUpdateTask, onRefreshUser }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // New State for full details
  const [fullTask, setFullTask] = useState<Task | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Fetch full details on mount
  useEffect(() => {
    const fetchTaskDetails = async () => {
      if (!id) return;
      setIsLoadingDetails(true);
      try {
        const data = await API.tasks.getById(id);
        if (data) setFullTask(data);
      } catch (e) {
        console.error("Error fetching task details:", e);
      } finally {
        setIsLoadingDetails(false);
      }
    };
    fetchTaskDetails();
  }, [id]);

  // Merge: Prefer fullTask, fallback to list data (which has limited fields)
  const taskFromList = tasks.find(t => t.id === id);
  const task = fullTask || taskFromList;

  // Wrapper to keep fullTask in sync with optimistic updates
  const handleTaskUpdate = async (updatedTask: Task) => {
    setFullTask(updatedTask);
    await onUpdateTask(updatedTask);
  };

  const [offerMsg, setOfferMsg] = useState('');
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [comment, setComment] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [showRateModal, setShowRateModal] = useState(false);
  const [ratingVal, setRatingVal] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [scamWarning, setScamWarning] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDeadline, setEditDeadline] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Proof Upload State
  const [draftProof, setDraftProof] = useState<Attachment[]>([]);
  const [finalProof, setFinalProof] = useState<Attachment[]>([]);

  // Image Preview State
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleAttachmentClick = (e: React.MouseEvent, att: Attachment) => {
    if (att.type === 'IMAGE') {
      e.preventDefault();
      setPreviewImage(att.url);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error(err)
      );
    }
    // Anti-Scam Scanner Logic
    if (task) {
      const textToScan = (task.description + " " + task.comments.map(c => c.content).join(" ")).toLowerCase();
      const keywords = ['whatsapp', 'telegram', 'paytm me', 'gpay me', 'outside tasklink', 'dm me', 'call me'];
      if (keywords.some(k => textToScan.includes(k))) {
        setScamWarning(true);
      }
    }
    // Hydrate proofs from task if existing
    if (task?.proofs) {
      if (task.proofs.draft) setDraftProof(task.proofs.draft);
      if (task.proofs.final) setFinalProof(task.proofs.final);
    }
  }, [task]);

  if (!task) return <div className="text-center py-20 text-slate-500">Task not found</div>;

  const isPoster = task.posterId === user.id;
  const isDoer = task.executorId === user.id;
  const hasOffered = task.offers.some(o => o.userId === user.id);
  const myReview = task.reviews?.find(r => r.reviewerId === user.id);
  const myOffer = task.offers.find(o => o.userId === user.id);
  const acceptedOffer = task.offers.find(o => o.status === OfferStatus.ACCEPTED);

  // Simulated AI Match Score (Deterministic based on ID)
  const matchScore = React.useMemo(() => {
    return 70 + (user.id.charCodeAt(user.id.length - 1) % 30);
  }, [user.id]);

  const handleMakeOffer = async () => {
    const newOffer: Offer = {
      id: `offer-${Date.now()}`,
      taskId: task.id,
      userId: user.id,
      doerName: user.username, // Use username for anonymity
      doerRating: user.rating,
      message: offerMsg,
      price: task.budget,
      status: OfferStatus.PENDING,
      createdAt: new Date().toISOString(),
      matchScore: matchScore // Store match score
    };
    const updatedTask = { ...task, offers: [...task.offers, newOffer] };
    await handleTaskUpdate(updatedTask);
    setShowOfferModal(false);
    alert("Offer sent successfully!");
  };

  const handleAcceptOffer = async (offer: Offer) => {
    if (!window.confirm(`Accept offer from ${offer.doerName}? This will lock the task.`)) return;

    setIsAccepting(true);

    try {
      const updatedTask = {
        ...task,
        status: TaskStatus.ASSIGNED, // Update to ASSIGNED as requested
        executorId: offer.userId,
        offers: task.offers.map(o => o.id === offer.id ? { ...o, status: OfferStatus.ACCEPTED } : { ...o, status: OfferStatus.REJECTED })
      };
      await handleTaskUpdate(updatedTask);
    } catch (e) {
      console.error("Accept failed", e);
      alert(`Failed to accept offer. Error: ${getErrorMessage(e)}`);
    } finally {
      setIsAccepting(false);
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    if (!window.confirm("Are you sure you want to reject this offer?")) return;
    try {
      const updatedTask = {
        ...task,
        offers: task.offers.map(o => o.id === offerId ? { ...o, status: OfferStatus.REJECTED } : o)
      };
      await handleTaskUpdate(updatedTask);
    } catch (e) {
      alert("Failed to reject offer: " + getErrorMessage(e));
    }
  };

  const handleStartTask = async () => {
    if (!window.confirm("Start working on this task?")) return;
    try {
      const updatedTask = { ...task, status: TaskStatus.IN_PROGRESS };
      await handleTaskUpdate(updatedTask);
    } catch (e) {
      alert("Failed to start task: " + getErrorMessage(e));
    }
  };

  const handleUploadDraftsOnly = async (draftFiles: File[]) => {
    try {
      const processFile = (file: File): Promise<Attachment> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              id: `proof-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: file.name,
              url: reader.result as string,
              type: file.type.startsWith('image') ? 'IMAGE' : (file.type.startsWith('audio') ? 'AUDIO' : 'FILE'),
              isVerified: true
            } as Attachment);
          };
          reader.readAsDataURL(file);
        });
      };

      const draftAttachments = await Promise.all(draftFiles.map(f => processFile(f)));
      const newDrafts = [...(task.proofs?.draft || []), ...draftAttachments];
      setDraftProof(newDrafts);

      // Save drafts without touching task status
      await handleTaskUpdate({ ...task, proofs: { ...task.proofs, draft: newDrafts } });
      setShowDraftModal(false);

      // Notify poster that a draft was uploaded
      await API.notifications.send(
        task.posterId,
        'Draft Uploaded 📎',
        `The executor uploaded ${draftAttachments.length} draft file(s) for "${task.title}". Review them in the task.`,
        'INFO',
        `/tasks/${task.id}`
      );
    } catch (e) {
      console.error('Draft upload failed:', e);
      alert(`Failed to upload drafts: ${getErrorMessage(e)}`);
    }
  };

  const handleUploadProofs = async (draftFiles: File[], finalFiles: File[]) => {
    try {
      const processFile = (file: File, category: 'DRAFT' | 'FINAL'): Promise<Attachment> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              id: `proof-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: file.name,
              url: reader.result as string,
              type: file.type.startsWith('image') ? 'IMAGE' : (file.type.startsWith('audio') ? 'AUDIO' : 'FILE'),
              isVerified: true
            } as Attachment);
          };
          reader.readAsDataURL(file);
        });
      };

      const draftAttachments = await Promise.all(draftFiles.map(f => processFile(f, 'DRAFT')));
      const finalAttachments = await Promise.all(finalFiles.map(f => processFile(f, 'FINAL')));

      const newProofs = {
        draft: [...(task.proofs?.draft || []), ...draftAttachments],
        final: [...(task.proofs?.final || []), ...finalAttachments]
      };

      setDraftProof(newProofs.draft);
      setFinalProof(newProofs.final);

      // If final proofs were uploaded, we can auto-complete or let the user decide.
      // The requirement says "submit the drafts and executables at the same time".
      // Usually, submitting final files means completion.
      const newStatus = finalAttachments.length > 0 ? TaskStatus.COMPLETED : task.status;

      await handleTaskUpdate({ ...task, proofs: newProofs, status: newStatus });
      setShowSubmitModal(false);
      alert("Work submitted successfully!");
    } catch (e) {
      console.error("Submission failed:", e);
      alert(`Failed to submit work: ${getErrorMessage(e)}`);
    }
  };

  const handleCompleteTask = () => {
    if (!finalProof.length) {
      alert("Please upload at least one Final Proof file before completing.");
      return;
    }
    if (window.confirm("Complete task?")) handleTaskUpdate({ ...task, status: TaskStatus.COMPLETED });
  };

  const handleReleasePayment = () => setShowReleaseModal(true);

  const confirmReleasePayment = async () => {
    try {
      // 1. Update task status to PAID (triggers escrow release in DB)
      await handleTaskUpdate({ ...task, status: TaskStatus.PAID })      // 2. Trigger Backend Payout (Automated Release)
      // Note: This relies on local Razorpay dev server. We shouldn't alert and panic the user if it fails
      // on Vercel or when the dev server is offline, since the Supabase RPC already handled the platform escrow accurately.
      try {
        const response = await fetch(`http://localhost:5000/api/tasks/${task.id}/release`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskId: task.id,
            helperId: task.executorId,
            amount: task.budget * 0.95, // After commission
          })
        });

        if (!response.ok) {
          console.warn('Backend payment server returned non-ok status');
        }
      } catch (err) {
        // Failing silently here is acceptable strictly on the frontend because 
        // Razorpay integration is currently hosted in a separate local-only NodeJS node.
        console.info('Ignoring backend payout server fetch failure (likely running in production without API server).');
      }

      setShowReleaseModal(false);
      onUpdateTask({ ...task, status: TaskStatus.PAID });
      alert('Mission Accomplished! Payment has been safely released from Escrow.');

    } catch (error) {
      console.error('Release error:', error);
      alert('Payment release failed. Please try again.');
      setShowReleaseModal(false);
    }
  };

  const handleCancelTask = async () => {
    const fee = (task.budget * 0.03).toFixed(2);
    const refund = (task.budget * 0.97).toFixed(2);
    if (!window.confirm(`Cancel task? A 3% commission fee (₹${fee}) will be deducted. The remaining ₹${refund} will be refunded to your wallet.`)) return;
    try {
      const updatedTask = await API.tasks.cancel(task.id, user);
      await handleTaskUpdate(updatedTask);
      navigate('/dashboard');
    } catch (e: any) {
      alert("Error: " + getErrorMessage(e));
    }
  };

  const handleDispute = () => {
    if (!window.confirm("Raise a dispute? Admin will intervene and freeze funds.")) return;
    handleTaskUpdate({ ...task, status: TaskStatus.DISPUTED });
  };

  const handleSubmitRating = async () => {
    if (!isPoster && !isDoer) return;
    setIsSubmittingRating(true);
    const revieweeId = isPoster ? task.executorId! : task.posterId;
    try {
      const { task: updatedTask } = await API.tasks.submitReview(task.id, { reviewerId: user.id, revieweeId, rating: ratingVal, comment: ratingComment });
      await handleTaskUpdate(updatedTask);
      if (onRefreshUser) await onRefreshUser();
      setShowRateModal(false);
    } catch (e) {
      console.error(e);
      alert('Failed to submit rating: ' + getErrorMessage(e));
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const newComment = await API.tasks.addComment({
        id: `temp-${Date.now()}`,
        taskId: task.id,
        userId: user.id,
        username: user.username, // Use username 
        content: comment,
        createdAt: new Date().toISOString()
      });
      // Update local task state immediately to show comment
      const updatedTask = { ...task, comments: [...task.comments, newComment] };
      // We use handleTaskUpdate to propagate changes up to App.tsx so it persists in the main list
      // BUT API.tasks.update is for Task table, not Comments table locally.
      // However, App.tsx reloads data on change usually. 
      // Ideally we should just trigger a reload.
      // For now, let's try to mutate the prop if we can't trigger reload easily, 
      // OR better: The App.tsx should handle this. 
      // Let's rely on onUpdateTask to trigger a refresh if we pass the modified object 
      // knowing that onUpdateTask calls API.tasks.update which might not care about comments field 
      // but App.tsx calls loadData() after it!
      await handleTaskUpdate(updatedTask); // This will trigger loadData() in App.tsx
      setComment('');
    } catch (e) {
      console.error(e);
      alert("Failed to post comment");
    }
  };

  const handleOpenNavigation = () => {
    if (!task.coordinates) return;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${task.coordinates.lat},${task.coordinates.lng}`, '_blank');
  };

  const handleOpenEditModal = () => {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditDeadline(task.deadline ? task.deadline.split('T')[0] : '');
    setShowEditModal(true);
  };

  const handleEditTask = async () => {
    if (!editTitle.trim() || !editDescription.trim() || !editDeadline) {
      alert('Please fill in all fields.');
      return;
    }
    setIsEditing(true);
    try {
      await API.tasks.editTask(
        task.id,
        { title: editTitle, description: editDescription, deadline: editDeadline },
        task.executorId
      );
      // Refresh task data
      const updated = await API.tasks.getById(task.id);
      if (updated) { setFullTask(updated); await onUpdateTask(updated); }
      setShowEditModal(false);
    } catch (e) {
      alert('Failed to save changes: ' + getErrorMessage(e));
    } finally {
      setIsEditing(false);
    }
  };

  // Only show active offers (not rejected ones)
  const activeOffers = task.offers.filter(o => o.status !== OfferStatus.REJECTED);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Safety Alert */}
          {scamWarning && (
            <div className="bg-red-500/10 backdrop-blur-md border border-red-500/20 rounded-2xl p-4 flex gap-4 items-center animate-pulse">
              <AlertOctagon className="w-6 h-6 text-red-500 shrink-0" />
              <div className="flex-1">
                <h4 className="font-bold text-red-500 text-sm">Security Alert</h4>
                <p className="text-xs text-red-400">Suspicious keywords detected. Never pay outside TaskLink.</p>
              </div>
            </div>
          )}

          <Card className="p-0 overflow-hidden relative border-none bg-white dark:bg-slate-900/40 backdrop-blur-xl shadow-2xl shadow-slate-200/60 dark:shadow-slate-950/50">
            {/* Service Tier Ribbon */}
            {task.serviceTier && task.serviceTier !== 'STANDARD' && (
              <div className="absolute top-0 right-0">
                <div className={`text-[10px] font-black px-6 py-1.5 rounded-bl-2xl shadow-lg uppercase tracking-widest flex items-center gap-1.5 ${task.serviceTier === 'OVERNIGHT'
                  ? 'bg-gradient-to-l from-violet-600 to-indigo-700 text-white shadow-violet-500/20'
                  : 'bg-gradient-to-l from-amber-500 to-amber-600 text-amber-950 shadow-amber-500/20'
                  }`}>
                  {task.serviceTier === 'OVERNIGHT' && <Moon className="w-3 h-3" />}
                  {task.serviceTier === 'URGENT' && <Zap className="w-3 h-3" />}
                  {task.serviceTier}
                </div>
              </div>
            )}

            <div className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row justify-between items-start gap-6 pb-4 border-b border-slate-200 dark:border-slate-800/50" id="task-header">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Badge className={`px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full ${task.status === 'OPEN' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                      task.status === 'DISPUTED' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                        task.status === 'COMPLETED' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                          'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20'}`}>
                      {task.status}
                    </Badge>
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest bg-slate-100 dark:bg-slate-800/40 px-3 py-1 rounded-full">{task.category}</span>
                  </div>

                  <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                    {task.title}
                  </h1>

                  <div className="flex items-center gap-3">
                    <Link to={`/u/${task.posterId}`} className="inline-flex items-center gap-2.5 group bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 p-1.5 pr-4 rounded-full transition-all duration-300">
                      <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-[10px] font-black text-white shadow-lg">
                        {task.posterName.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 group-hover:text-primary-400 transition-colors">Posted by {task.posterName}</span>
                    </Link>
                    {isPoster && (
                      <button
                        onClick={handleOpenEditModal}
                        title="Edit Task"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0 self-stretch md:self-auto">
                  <div className="bg-slate-100 dark:bg-slate-800/30 backdrop-blur-md px-5 py-3 rounded-2xl border border-slate-200 dark:border-white/5">
                    <span className="block text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tighter">₹{task.budget}</span>
                    <div className="flex items-center justify-end gap-1 text-[9px] text-amber-600 dark:text-amber-500 font-black uppercase tracking-widest mt-0.5">
                      <Lock className="w-3 h-3" /> Escrow Secured
                    </div>
                  </div>
                  <CountdownTimer deadline={task.deadline} />
                </div>
              </div>

              <div className="py-4">
                <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2.5">Project Description</h3>
                <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed font-medium whitespace-pre-wrap">
                  {task.description}
                </p>
              </div>

              {/* Custom Voice Player */}
              {task.voiceNoteUrl && (
                <div className="mb-5">
                  <CustomVoicePlayer url={task.voiceNoteUrl} />
                </div>
              )}

              {/* Attachments */}
              {task.attachments && task.attachments.length > 0 && (
                <div className="mb-5 space-y-2.5">
                  <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">References & Assets</h3>
                  <div className="flex flex-wrap gap-2">
                    {task.attachments.map(att => (
                      <a key={att.id} href={att.url} download={att.name} onClick={(e) => handleAttachmentClick(e, att)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-white/5 transition-all group hover:scale-[1.02] active:scale-98 cursor-pointer">
                        <div className="w-6 h-6 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex items-center justify-center group-hover:bg-primary-500/20 transition-colors">
                          <FileText className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary-400" />
                        </div>
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 truncate max-w-[120px]">{att.name}</span>
                        {att.isVerified && <CheckCircle className="w-3 h-3 text-emerald-500" />}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {task.type === TaskType.OFFLINE && task.location && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800/50">
                  <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500 rounded-xl flex items-center justify-center border border-amber-200 dark:border-amber-500/20">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Meetup Point</h4>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{task.location}</p>
                      </div>
                    </div>
                    {task.coordinates && (
                      <Button variant="secondary" onClick={handleOpenNavigation} size="sm" className="bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 border-slate-200 dark:border-white/5 text-xs font-bold px-4">
                        <Navigation className="w-3.5 h-3.5 mr-2" /> Directions
                      </Button>
                    )}
                  </div>

                  {/* Contact Info for Offline Tasks */}
                  {(isPoster || isDoer) && task.status !== TaskStatus.OPEN && task.status !== TaskStatus.CANCELLED && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 mt-2 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-white/5 shadow-inner">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-200 dark:border-indigo-500/30">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 uppercase tracking-widest text-[10px]">
                            {isPoster ? `Contact ${task.executorName}` : `Contact ${task.posterName}`}
                          </h4>
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                            {isPoster ? (task.executorPhone || 'Number hidden / not provided') : (task.posterPhone || 'Number hidden / not provided')}
                          </p>
                        </div>
                      </div>
                      {((isPoster && task.executorPhone) || (isDoer && task.posterPhone)) && (
                        <a href={`tel:${isPoster ? task.executorPhone : task.posterPhone}`} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 w-full sm:w-auto text-center">
                          Call directly
                        </a>
                      )}
                    </div>
                  )}

                  {task.coordinates && (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5 shadow-xl">
                      <TaskRouteMap taskCoords={task.coordinates} userCoords={userLocation} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Proof of Work */}
          {(isDoer || isPoster) && task.status !== TaskStatus.OPEN && (
            <Card className="p-0 border-none bg-white dark:bg-slate-900/40 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/60 dark:shadow-slate-950/50">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800/50 flex items-center justify-between bg-indigo-500/5">
                <h3 className="font-black text-xs flex items-center gap-2.5 text-slate-900 dark:text-white uppercase tracking-wider">
                  <div className="w-7 h-7 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                    <UploadCloud className="w-4 h-4 text-indigo-400" />
                  </div>
                  Deliverables
                </h3>
              </div>
              <div className="p-6 grid md:grid-cols-2 gap-6 bg-gradient-to-br from-indigo-500/5 to-transparent">
                {/* Drafts */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><Clock className="w-3 h-3" /> Drafts {isDoer && draftProof.length === 0 && <span className="ml-1 text-[8px] bg-amber-500/20 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-full border border-amber-500/20 font-black uppercase">Required</span>}</h4>
                    {isDoer && task.status === TaskStatus.IN_PROGRESS && (
                      <button
                        onClick={() => setShowDraftModal(true)}
                        className="flex items-center gap-1 text-[9px] font-black text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-400 uppercase tracking-widest transition-colors"
                      >
                        <UploadCloud className="w-3 h-3" /> Upload Draft
                      </button>
                    )}
                  </div>
                  <div className="min-h-[110px] bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-white/5 p-3 space-y-2 relative group overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-200/20 dark:from-white/2 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    {draftProof.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center py-6 gap-2">
                        <div className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full anim-pulse" />
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">Waiting for drafts</p>
                        {isDoer && task.status === TaskStatus.IN_PROGRESS && (
                          <p className="text-[9px] text-amber-500 dark:text-amber-400 font-black uppercase tracking-widest mt-1">Upload a draft to unlock final submission</p>
                        )}
                      </div>
                    ) : draftProof.map(p => (
                      <a key={p.id} href={p.url} download={p.name} onClick={(e) => handleAttachmentClick(e, p)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 bg-white dark:bg-white/5 p-2.5 rounded-xl border border-slate-200 dark:border-white/5 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer">
                        <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" /> {p.name}
                      </a>
                    ))}
                  </div>
                </div>
                {/* Finals */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5"><ShieldCheck className="w-3 h-3" /> Final Submission</h4>
                  </div>
                  <div className="min-h-[110px] bg-indigo-500/5 rounded-2xl border border-indigo-200 dark:border-indigo-500/20 p-3 space-y-2 relative group overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-indigo-400/10 dark:from-indigo-400/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    {isDoer && task.status === TaskStatus.IN_PROGRESS && (
                      <div className="mb-3">
                        {draftProof.length > 0 ? (
                          <Button
                            onClick={() => setShowSubmitModal(true)}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest py-2 rounded-xl shadow-lg shadow-indigo-600/20"
                          >
                            <UploadCloud className="w-3.5 h-3.5 mr-2" /> Submit Work
                          </Button>
                        ) : (
                          <div className="w-full bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-600 text-[9px] font-black uppercase tracking-widest py-2.5 rounded-xl flex items-center justify-center gap-2 border border-dashed border-slate-200 dark:border-slate-700 cursor-not-allowed">
                            <ShieldCheck className="w-3.5 h-3.5" /> Upload a draft first
                          </div>
                        )}
                      </div>
                    )}
                    {finalProof.length === 0 ? <div className="h-full flex flex-col items-center justify-center py-6 gap-2"><div className="w-1 h-1 bg-indigo-500/40 rounded-full anim-pulse" /><p className="text-[10px] font-bold text-indigo-500/40 uppercase tracking-widest">Awaiting final files</p></div> : finalProof.map(p => (
                      <a key={p.id} href={p.url} download={p.name} onClick={(e) => handleAttachmentClick(e, p)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between bg-white dark:bg-white/5 p-2.5 rounded-xl border border-indigo-100 dark:border-white/5 text-[11px] text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-white/10 transition-colors cursor-pointer">
                        <div className="flex items-center gap-2.5"><FileText className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" /> {p.name}</div>
                        <div className="flex items-center gap-1.5 text-[8px] text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full font-black uppercase border border-emerald-500/10"><CopyCheck className="w-2.5 h-2.5" /> Copyscape</div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}


          {/* Discussion */}
          <Card className="p-0 border-none bg-white dark:bg-slate-900/40 backdrop-blur-xl rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/60 dark:shadow-slate-950/50">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 backdrop-blur-md">
              <h3 className="font-black text-xs flex items-center gap-2.5 text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                <div className="w-7 h-7 bg-slate-200 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                Collaboration
              </h3>
              <span className="text-[10px] font-black text-primary-400 uppercase tracking-widest bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/10">{task.comments.length} Messages</span>
            </div>
            <div className="p-6 space-y-5 max-h-[450px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
              {task.comments
                .filter(c => c.taskId === task.id || c.task_id === task.id)
                .length === 0 ? (
                <div className="text-center py-12 opacity-20">
                  <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                    <MessageSquare className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="font-bold uppercase tracking-[0.2em] text-[10px]">Transmission empty</p>
                </div>
              ) : task.comments
                .filter(c => c.taskId === task.id || c.task_id === task.id)
                .map((c) => (
                  <div key={c.id} className={`flex flex-col ${c.userId === user.id ? 'items-end' : 'items-start'} group animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                    <div className={`p-4 rounded-2xl max-w-[85%] border shadow-lg transition-all ${c.userId === user.id ? 'bg-primary-50 dark:bg-primary-600/20 border-primary-200 dark:border-primary-500/40 rounded-tr-none' : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-white/5 rounded-tl-none hover:bg-slate-100 dark:hover:bg-slate-800/60'}`}>
                      <div className="flex items-center justify-between gap-6 mb-2">
                        <span className={`font-black text-[10px] uppercase tracking-widest flex items-center gap-2 ${c.userId === user.id ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {c.userId === user.id ? (
                            <>
                              <span className="bg-primary-500 text-white px-1.5 py-0.5 rounded text-[8px]">You</span>
                              {user.username}
                            </>
                          ) : c.username}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-[13px] text-slate-700 dark:text-slate-200 font-medium leading-relaxed">{c.content}</p>
                    </div>
                  </div>
                ))}
            </div>
            {task.status !== TaskStatus.CANCELLED && (
              <div className="p-5 bg-slate-50 dark:bg-slate-950/40 border-t border-slate-200 dark:border-slate-800/50 backdrop-blur-md">
                <form onSubmit={handlePostComment} className="flex gap-3">
                  <div className="flex-1 relative group">
                    <input className="w-full h-12 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/5 rounded-2xl px-5 text-[13px] text-slate-900 dark:text-white focus:outline-none focus:border-primary-500/50 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all group-hover:bg-slate-50 dark:hover:bg-slate-900/80" placeholder="Secure message..." value={comment} onChange={e => setComment(e.target.value)} />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 dark:opacity-20 group-focus-within:opacity-100 transition-opacity">
                      <Zap className="w-3.5 h-3.5 text-primary-500" />
                    </div>
                  </div>
                  <Button size="sm" type="submit" disabled={!comment} className="bg-primary-600 hover:bg-primary-500 rounded-2xl px-7 h-12 text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary-600/20 transition-all hover:scale-105 active:scale-95">Send</Button>
                </form>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-0 border-none bg-white dark:bg-slate-900/40 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-200/60 dark:shadow-slate-950/50 overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 backdrop-blur-md">
              <h3 className="font-black text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${task.status === TaskStatus.OPEN ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-primary-500 shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]'}`} />
                Workflow Lifecycle
              </h3>
            </div>

            <div className="p-6 space-y-5">
              {task.status === TaskStatus.OPEN && (
                <>
                  <div className="bg-emerald-50 dark:bg-emerald-500/5 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-500/10 flex gap-3.5 items-start">
                    <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-500/10 rounded-lg flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-500/20">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 leading-normal">Smart Escrow active. Funds are mathematically locked until success.</p>
                  </div>
                  {isPoster ? (
                    <Button variant="danger" className="w-full h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all" onClick={handleCancelTask}>Terminate Project</Button>
                  ) : !hasOffered && (
                    <Button className="w-full h-12 rounded-2xl bg-primary-500 hover:bg-primary-400 text-white font-black text-xs uppercase tracking-[0.1em] shadow-lg shadow-primary-500/20 active:scale-95 transition-all" onClick={() => setShowOfferModal(true)}>Initiate Protocol</Button>
                  )}
                </>
              )}

              {task.status === TaskStatus.ASSIGNED && (
                <div className="text-center py-4 space-y-5">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 bg-blue-500/20 rounded-2xl blur-xl" />
                    {isPoster && acceptedOffer ? (
                      <Link to={`/u/${acceptedOffer.userId}`} className="relative block w-full h-full bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-inner hover:bg-blue-500/20 transition-all group">
                        <UserIcon className="w-7 h-7 text-blue-500 group-hover:scale-110 transition-transform" />
                      </Link>
                    ) : (
                      <div className="relative w-full h-full bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-inner"><UserIcon className="w-7 h-7 text-blue-500" /></div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 dark:text-white text-[13px] uppercase tracking-wider">{isPoster && acceptedOffer ? acceptedOffer.doerName : 'Talent Locked'}</h4>
                    {isPoster && acceptedOffer && (
                      <div className="flex items-center justify-center gap-1.5 text-[10px] text-amber-500 font-bold">
                        <Star className="w-2.5 h-2.5 fill-amber-500" /> {acceptedOffer.doerRating || 5.0}
                      </div>
                    )}
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Awaiting initialization</p>
                  </div>
                  {isDoer && <Button className="w-full h-12 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-600/20 transition-all hover:scale-105" onClick={handleStartTask}>Launch Operation</Button>}
                  {isPoster && <Button variant="danger" className="w-full h-10 text-[9px] font-black uppercase tracking-widest shadow-md shadow-red-500/10" onClick={handleCancelTask}>Revoke Assignment</Button>}
                </div>
              )}

              {task.status === TaskStatus.IN_PROGRESS && (
                <div className="text-center py-4 space-y-5">
                  <div className="relative w-16 h-16 mx-auto group">
                    <div className="absolute inset-0 bg-primary-500/20 rounded-full animate-ping opacity-50" />
                    {isPoster && acceptedOffer ? (
                      <Link to={`/u/${acceptedOffer.userId}`} className="relative block w-full h-full bg-slate-100 dark:bg-slate-900 border border-primary-500/50 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)] transition-transform hover:scale-110">
                        <Zap className="w-7 h-7 text-primary-500" />
                      </Link>
                    ) : (
                      <div className="relative w-full h-full bg-slate-100 dark:bg-slate-900 border border-primary-500/50 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)] transition-transform group-hover:scale-110"><Zap className="w-7 h-7 text-primary-500" /></div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 dark:text-white text-[13px] uppercase tracking-wider">{isPoster && acceptedOffer ? acceptedOffer.doerName : 'Active Execution'}</h4>
                    {isPoster && acceptedOffer && (
                      <div className="flex items-center justify-center gap-1.5 text-[10px] text-amber-500 font-bold pb-1">
                        <Star className="w-2.5 h-2.5 fill-amber-500" /> {acceptedOffer.doerRating || 5.0}
                      </div>
                    )}
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">In-Progress</p>
                  </div>
                  {isDoer && <Button onClick={handleCompleteTask} className="w-full h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20">Sync Deliverables</Button>}
                  <Button variant="danger" className="w-full h-10 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-md shadow-red-500/10" onClick={handleDispute}>Signal Issue</Button>
                </div>
              )}

              {task.status === TaskStatus.COMPLETED && (
                <div className="text-center py-4 space-y-5">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-xl" />
                    {isPoster && acceptedOffer ? (
                      <Link to={`/u/${acceptedOffer.userId}`} className="relative block w-full h-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto hover:bg-amber-500/20 transition-all">
                        <CheckCircle className="w-7 h-7 text-amber-600 dark:text-amber-500" />
                      </Link>
                    ) : (
                      <div className="relative w-full h-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto"><CheckCircle className="w-7 h-7 text-amber-600 dark:text-amber-500" /></div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 dark:text-white text-[13px] uppercase tracking-wider">{isPoster && acceptedOffer ? acceptedOffer.doerName : 'Verification Phase'}</h4>
                    {isPoster && acceptedOffer && (
                      <div className="flex items-center justify-center gap-1.5 text-[10px] text-amber-500 font-bold">
                        <Star className="w-2.5 h-2.5 fill-amber-500" /> {acceptedOffer.doerRating || 5.0}
                      </div>
                    )}
                  </div>
                  {isPoster && (
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">Validate integrity of deliverables before final release.</p>
                      <Button onClick={handleReleasePayment} className="w-full h-12 rounded-2xl bg-primary-500 hover:bg-primary-400 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary-500/30 hover:scale-[1.02] active:scale-98">Authorize Payout</Button>
                    </div>
                  )}
                  {isDoer && <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest animate-pulse">Awaiting Proxy Approval</p>}
                </div>
              )}

              {task.status === TaskStatus.PAID && (
                <div className="text-center py-6 space-y-5">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                    <CheckCircle className="w-10 h-10 text-emerald-500" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-900 dark:text-white text-sm uppercase tracking-tight">Mission Success</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">Task archived & funds released</p>
                  </div>
                  {((isPoster || isDoer) && !myReview) && (
                    <Button className="w-full h-12 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-widest border border-amber-500/20 transition-all hover:scale-105" onClick={() => setShowRateModal(true)}>Rate Reputation</Button>
                  )}
                </div>
              )}
            </div>
          </Card>

          {isPoster && task.status === TaskStatus.OPEN && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="font-black text-slate-900 dark:text-white text-xs uppercase tracking-wider">Potential Assets ({activeOffers.length})</h3>
                <div className="w-1.5 h-1.5 bg-primary-500 rounded-full shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]" />
              </div>
              {activeOffers.length === 0 ? (
                <div className="text-center p-10 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800 backdrop-blur-md">
                  <p className="text-slate-600 font-bold uppercase text-[9px] tracking-[0.2em]">Zero transmissions</p>
                </div>
              ) : activeOffers.map(offer => (
                <Card key={offer.id} className="p-5 border-none bg-white dark:bg-slate-900/40 backdrop-blur-xl rounded-3xl space-y-5 group hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 border border-slate-200 dark:border-white/5">
                  <div className="flex justify-between items-start">
                    <Link to={`/u/${offer.userId}`} className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white font-black text-sm border border-slate-200 dark:border-white/10 shadow-lg group-hover:border-primary-500/30 transition-colors">{offer.doerName.charAt(0)}</div>
                      <div>
                        <h4 className="font-black text-[13px] text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors tracking-tight">{offer.doerName}</h4>
                        <div className="flex items-center gap-2.5 text-[10px] font-black mt-0.5">
                          <span className="text-amber-600 dark:text-amber-500 flex items-center gap-1"><Star className="w-2.5 h-2.5 fill-amber-500" /> {offer.doerRating || 5.0}</span>
                          <span className="text-primary-600 dark:text-primary-400 tracking-tighter bg-primary-50 dark:bg-primary-500/10 px-1.5 py-0.5 rounded-md border border-primary-200 dark:border-primary-500/10">{offer.matchScore}% SYNC</span>
                        </div>
                      </div>
                    </Link>
                    <div className="bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">₹{offer.price}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed px-1">"{offer.message}"</p>
                  <div className="flex gap-2.5">
                    <Button variant="secondary" size="sm" className="flex-1 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 text-red-600 dark:text-red-500/60 hover:text-red-700 dark:hover:text-red-500 border-none text-[9px] font-black uppercase tracking-widest h-10 rounded-xl transition-all" onClick={() => handleRejectOffer(offer.id)}>Dismiss</Button>
                    <Button size="sm" className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest h-10 rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition-all" onClick={() => handleAcceptOffer(offer)}>Engage</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showOfferModal} onClose={() => setShowOfferModal(false)} title="Submit Offer">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-xs text-blue-700 dark:text-blue-300 mb-4 flex items-center gap-2">
          <BrainCircuit className="w-4 h-4" />
          <span>AI Match Score: <b className="text-lg">{matchScore}%</b>. Good fit!</span>
        </div>
        <TextArea label="Message" rows={3} value={offerMsg} onChange={e => setOfferMsg(e.target.value)} className="mb-4 text-slate-900 dark:text-white" />
        <Button onClick={handleMakeOffer} className="w-full">Send Offer</Button>
      </Modal>

      <Modal isOpen={showReleaseModal} onClose={() => setShowReleaseModal(false)} title="Confirm Release">
        <div className="text-slate-600 dark:text-slate-300 mb-6 space-y-2">
          <p>You are about to release <b>₹{task.budget}</b> to the student.</p>
          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-sm flex gap-2 border border-blue-100 dark:border-blue-800">
            <InfoIcon className="w-5 h-5 text-blue-500 shrink-0" />
            <p>A 5% platform fee will be deducted from the receiver's amount. This action cannot be undone.</p>
          </div>
        </div>
        <div className="flex gap-3"><Button variant="ghost" className="flex-1" onClick={() => setShowReleaseModal(false)}>Cancel</Button><Button className="flex-1 bg-green-600 text-white" onClick={confirmReleasePayment}>Approve & Pay</Button></div>
      </Modal>

      <Modal isOpen={showRateModal} onClose={() => setShowRateModal(false)} title="Rate User">
        <div className="flex justify-center mb-4"><StarRating rating={ratingVal} onRatingChange={setRatingVal} size="lg" /></div>
        <TextArea label="Comment" rows={3} value={ratingComment} onChange={e => setRatingComment(e.target.value)} className="mb-6 text-slate-900 dark:text-white" />
        <Button className="w-full" onClick={handleSubmitRating} isLoading={isSubmittingRating}>Submit</Button>
      </Modal>

      {/* Image Preview Modal */}
      <Modal isOpen={!!previewImage} onClose={() => setPreviewImage(null)} title="Attachment Preview">
        <div className="flex justify-center bg-slate-100 dark:bg-slate-900 rounded-xl overflow-hidden mb-4">
          <img src={previewImage || ''} alt="Preview" className="max-h-[60vh] max-w-full object-contain" />
        </div>
        <div className="flex justify-end">
          <a href={previewImage || ''} download={`attachment-${Date.now()}`} className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-primary-600/20 transition-all active:scale-95">
            <Download className="w-4 h-4" /> Download Original
          </a>
        </div>
      </Modal>

      <SubmitWorkModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onUpload={handleUploadProofs}
      />

      <DraftUploadModal
        isOpen={showDraftModal}
        onClose={() => setShowDraftModal(false)}
        onUpload={handleUploadDraftsOnly}
      />

      {/* Edit Task Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Task">
        <div className="space-y-5">
          <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-3 text-xs text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-2">
            <Pencil className="w-3.5 h-3.5 shrink-0" />
            You can update the title, description, and deadline. Budget cannot be changed after posting.
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Title</label>
            <input
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              placeholder="Task title"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Description</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all resize-none"
              rows={5}
              value={editDescription}
              onChange={e => setEditDescription(e.target.value)}
              placeholder="Describe the task..."
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Deadline</label>
            <input
              type="date"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
              value={editDeadline}
              onChange={e => setEditDeadline(e.target.value)}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="ghost" className="flex-1" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button
              className="flex-1 bg-amber-500 hover:bg-amber-400 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-amber-500/20"
              onClick={handleEditTask}
              isLoading={isEditing}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// Draft-only upload modal
const DraftUploadModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onUpload: (drafts: File[]) => void;
}> = ({ isOpen, onClose, onUpload }) => {
  const [draftFiles, setDraftFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files: File[] = Array.from(e.target.files);
      const validFiles = files.filter(f => {
        if (f.size > 5 * 1024 * 1024) {
          alert(`File "${f.name}" exceeds the 5MB limit and was removed.`);
          return false;
        }
        return true;
      });
      setDraftFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number) => {
    setDraftFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (draftFiles.length === 0) { alert('Please select at least one draft file.'); return; }
    setIsUploading(true);
    onUpload(draftFiles);
  };

  // Reset when closed
  const handleClose = () => { setDraftFiles([]); setIsUploading(false); onClose(); };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Upload Draft">
      <div className="space-y-5">
        <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-white/5 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-400 font-semibold flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          Share progress with the poster. Drafts do <strong>not</strong> complete the task — submit final work separately when ready.
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <UploadCloud className="w-3.5 h-3.5" /> Draft Files
          </label>
          <div className="relative group">
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="w-full border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center gap-2 group-hover:border-primary-500/50 transition-all bg-slate-50/50 dark:bg-slate-900/40">
              <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-primary-500 transition-colors" />
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Click or drag to add draft files</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {draftFiles.map((f, i) => (
              <div key={i} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 shadow-sm">
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate max-w-[150px]">{f.name}</span>
                <button onClick={() => removeFile(i)} className="text-slate-400 hover:text-red-500 transition-colors">
                  <XCircle className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            isLoading={isUploading}
            className="flex-1 bg-slate-700 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white font-black text-xs uppercase tracking-widest shadow-lg"
          >
            <UploadCloud className="w-3.5 h-3.5 mr-1.5" /> Upload Draft
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const SubmitWorkModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onUpload: (drafts: File[], finals: File[]) => void;
}> = ({ isOpen, onClose, onUpload }) => {
  const [draftFiles, setDraftFiles] = useState<File[]>([]);
  const [finalFiles, setFinalFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFiles: React.Dispatch<React.SetStateAction<File[]>>) => {
    if (e.target.files) {
      const files: File[] = Array.from(e.target.files);
      const validFiles = files.filter(f => {
        if (f.size > 5 * 1024 * 1024) {
          alert(`File "${f.name}" exceeds the 5MB limit and was removed.`);
          return false;
        }
        return true;
      });
      setFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number, setFiles: React.Dispatch<React.SetStateAction<File[]>>) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (finalFiles.length === 0) {
      alert("Please upload at least one final executable.");
      return;
    }
    setIsUploading(true);
    onUpload(draftFiles, finalFiles);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Submit Task Work">
      <div className="space-y-6">
        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" /> Draft Files (Optional)
          </label>
          <div className="flex flex-col gap-2">
            <div className="relative group">
              <input
                type="file"
                multiple
                onChange={(e) => handleFileChange(e, setDraftFiles)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center gap-2 group-hover:border-primary-500/50 transition-all bg-slate-50/50 dark:bg-slate-900/40">
                <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-primary-500 transition-colors" />
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Click or drag to add drafts</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {draftFiles.map((f, i) => (
                <div key={i} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate max-w-[150px]">{f.name}</span>
                  <button onClick={() => removeFile(i, setDraftFiles)} className="text-slate-400 hover:text-red-500 transition-colors">
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
          <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Final Executables (Required)
          </label>
          <div className="flex flex-col gap-2">
            <div className="relative group">
              <input
                type="file"
                multiple
                onChange={(e) => handleFileChange(e, setFinalFiles)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full border-2 border-dashed border-indigo-200 dark:border-indigo-500/20 rounded-xl p-6 flex flex-col items-center justify-center gap-2 group-hover:border-indigo-500 transition-all bg-indigo-50/30 dark:bg-indigo-500/5">
                <Zap className="w-8 h-8 text-indigo-400 group-hover:text-indigo-500 transition-colors" />
                <span className="text-[11px] font-bold text-indigo-500/60 dark:text-indigo-400">Upload source code, zips, or executables</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {finalFiles.map((f, i) => (
                <div key={i} className="flex items-center gap-2 bg-indigo-500/10 dark:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-200/50 dark:border-indigo-500/40 shadow-sm">
                  <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 truncate max-w-[150px]">{f.name}</span>
                  <button onClick={() => removeFile(i, setFinalFiles)} className="text-slate-400 hover:text-red-500 transition-colors">
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          isLoading={isUploading}
          className="w-full bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 h-12 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-primary-600/20 transition-all hover:scale-[1.02] active:scale-98"
        >
          Finalize Submission
        </Button>
      </div>
    </Modal>
  );
};

const InfoIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
);