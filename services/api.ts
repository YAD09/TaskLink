
import { supabase } from './supabase';
import { User, Task, TaskStatus, Notification, Transaction, UserRole, Offer, Comment, Review, VerificationStatus } from '../types';

// Helper to mask PII
const sanitizeContent = (text: string): string => {
    const phoneRegex = /(\+\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}/g;
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    return text.replace(phoneRegex, '[PHONE HIDDEN]').replace(emailRegex, '[EMAIL HIDDEN]');
};

// Helper to safely extract error message
export const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    if (typeof error === 'object' && error !== null) {
        if ('message' in error) return String((error as any).message);
        if ('error_description' in error) return String((error as any).error_description);
        if ('details' in error) return String((error as any).details);
        if ('code' in error) return `Database Error: ${(error as any).code} - ${(error as any).message}`;
    }
    return 'An unexpected error occurred';
};

const mapUser = (row: any): User => {
    if (!row) return null as any;
    return {
        ...row,
        balance: Number(row.balance || 0),
        escrowBalance: Number(row.escrow_balance || 0),
        rating: Number(row.rating || 0),
        verified: row.verification_status === 'VERIFIED',
        verificationStatus: (row.verification_status as VerificationStatus) || VerificationStatus.NONE,
        verificationDocUrl: row.verification_doc_url,
        avatarUrl: row.avatar_url,
        reviewsCount: row.reviews_count || 0,
        tasksCompleted: row.tasks_completed || 0,
        bio: row.bio,
        heardAboutUs: row.heard_about_us,
        availability: row.availability || 'ONLINE',
        phone: row.phone_number,
        createdAt: row.created_at || new Date().toISOString()
    };
};

const _createProfile = async (id: string, email: string, meta: any): Promise<User> => {
    // First check if user already exists by ID
    const { data: existing } = await supabase.from('users').select('*').eq('id', id).single();
    if (existing) return mapUser(existing);

    // Check if a user with this email already exists (for OAuth account merging)
    const { data: existingByEmail } = await supabase.from('users').select('*').eq('email', email).single();
    if (existingByEmail) {
        // Link the OAuth account to the existing user account
        // Update the existing user's ID to match the new OAuth ID
        console.log(`Merging OAuth account with existing email: ${email}`);

        // We can't change the ID, so we'll delete the old record and create a new one with merged data
        const mergedUser = {
            id, // Use new OAuth ID
            email: existingByEmail.email,
            name: existingByEmail.name,
            username: existingByEmail.username,
            college: existingByEmail.college,
            role: existingByEmail.role,
            avatar_url: existingByEmail.avatar_url,
            balance: existingByEmail.balance,
            escrow_balance: existingByEmail.escrow_balance,
            rating: existingByEmail.rating,
            verification_status: existingByEmail.verification_status,
            verification_doc_url: existingByEmail.verification_doc_url,
            reviews_count: existingByEmail.reviews_count,
            tasks_completed: existingByEmail.tasks_completed,
            phone_number: existingByEmail.phone_number
        };

        // Insert new record with OAuth ID
        await supabase.from('users').insert(mergedUser);

        // Note: Old user record remains but won't be accessible via OAuth
        // In production, you'd want to migrate all related data (tasks, transactions, etc.)

        return mapUser(mergedUser);
    }

    // Generate Anonymous Profile for completely new users
    const randomId = Math.floor(1000 + Math.random() * 9000);
    const anonymousName = `Anonymous User ${randomId}`;
    const anonymousAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${randomId}`;

    const newUser = {
        id,
        email,
        name: anonymousName,
        username: `user_${randomId}`,
        college: 'Not specified',
        role: 'STUDENT',
        avatar_url: anonymousAvatar,
        // Explicitly set these to null so profile completion check works
        bio: null,
        heard_about_us: null,
        phone_number: null
    };

    try {
        const { error } = await supabase.from('users').insert(newUser);
        if (error) {
            console.warn("Initial profile creation failed, trying minimal insert...", error.message);
            const minimalUser = { id, email, name: newUser.name, username: newUser.username };
            const { error: minError } = await supabase.from('users').insert(minimalUser);
            if (minError) throw minError;
        }
    } catch (e) {
        console.error("Critical error creating profile:", e);
        throw e;
    }

    try {
        await API.notifications.send(id, "Welcome to TaskLink!", "Start browsing tasks or post one today.", "SUCCESS");
    } catch (e) { }

    return mapUser({
        ...newUser,
        verification_status: 'NONE',
        reviews_count: 0,
        tasks_completed: 0,
        balance: 0,
        escrow_balance: 0,
        rating: 5.0
    });
};

export const API = {
    auth: {
        getCurrentUser: async (): Promise<User | null> => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return null;
            try {
                const { data: profile } = await supabase.from('users').select('*').eq('id', session.user.id).single();
                if (profile) return mapUser(profile);
            } catch (e) { console.warn("Error fetching profile", e); }
            return await _createProfile(session.user.id, session.user.email!, session.user.user_metadata);
        },

        login: async (email: string, password: string): Promise<User> => {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            const { data: profile } = await supabase.from('users').select('*').eq('id', data.user.id).single();
            if (profile) return mapUser(profile);
            return await _createProfile(data.user.id, data.user.email!, data.user.user_metadata);
        },

        register: async (userData: Partial<User> & { password: string }): Promise<any> => {
            const { data, error } = await supabase.auth.signUp({
                email: userData.email!,
                password: userData.password,
                options: {
                    data: {
                        name: userData.name,
                        username: `TaskUser#${Math.floor(1000 + Math.random() * 9000)}`,
                        college: userData.college,
                        phone_number: userData.phone
                    }
                }
            });
            if (error) throw error;
            if (data.session) return await _createProfile(data.user!.id, data.user!.email!, data.user!.user_metadata);
            return { requiresOtp: true };
        },

        verifySignup: async (email: string, token: string, pendingUser: Partial<User>): Promise<User> => {
            const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'signup' });
            if (error) throw error;
            if (data.user) {
                const { data: profile } = await supabase.from('users').select('*').eq('id', data.user.id).single();
                if (profile) return mapUser(profile);
                return await _createProfile(data.user.id, data.user.email!, { name: pendingUser.name, college: pendingUser.college, phone_number: pendingUser.phone });
            }
            throw new Error("Verification successful but user session missing.");
        },

        googleLogin: async (): Promise<void> => {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: window.location.origin
                }
            });
            if (error) throw error;
        },

        githubLogin: async (): Promise<void> => {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'github',
                options: {
                    redirectTo: window.location.origin
                }
            });
            if (error) throw error;
        },

        updateProfile: async (user: User): Promise<User> => {
            await supabase.from('users').update({
                name: user.name,
                email: user.email,
                college: user.college,
                avatar_url: user.avatarUrl,
                bio: user.bio,
                heard_about_us: user.heardAboutUs,
                availability: user.availability,
                phone_number: user.phone
            }).eq('id', user.id);
            return user;
        },

        submitVerification: async (userId: string, docUrl: string): Promise<User> => {
            await supabase.from('users').update({ verification_doc_url: docUrl, verification_status: 'PENDING' }).eq('id', userId);
            const user = await API.auth.getCurrentUser();
            return { ...user!, verificationDocUrl: docUrl, verificationStatus: VerificationStatus.PENDING };
        },

        logout: async () => { await supabase.auth.signOut(); }
    },

    users: {
        get: async (userId: string): Promise<User | null> => {
            const { data } = await supabase.from('users').select('*').eq('id', userId).single();
            if (!data) return null;
            // Privacy: Mask email and use Username as Name for public viewing
            const user = mapUser(data);
            return {
                ...user,
                name: user.username, // Hide Real Name, show Username
                email: "", // Hide Email
                college: user.college === 'Not specified' ? '' : user.college // Keep college if public?
            };
        },
        getReviews: async (userId: string) => {
            // Attempt to join with reviewer info. If FK is missing or fails, we gracefully degrade.
            try {
                const { data } = await supabase
                    .from('reviews')
                    .select('*, reviewer:reviewer_id(name, avatar_url)')
                    .eq('reviewee_id', userId)
                    .order('created_at', { ascending: false });

                return (data || []).map((r: any) => ({
                    id: r.id,
                    rating: r.rating,
                    comment: r.comment,
                    createdAt: r.created_at,
                    reviewerId: r.reviewer_id,
                    reviewerName: r.reviewer?.name || 'Unknown User',
                    reviewerAvatar: r.reviewer?.avatar_url
                }));
            } catch (e) {
                // Fallback simple fetch
                const { data } = await supabase.from('reviews').select('*').eq('reviewee_id', userId);
                return (data || []).map((r: any) => ({
                    id: r.id,
                    rating: r.rating,
                    comment: r.comment,
                    createdAt: r.created_at,
                    reviewerId: r.reviewer_id,
                    reviewerName: 'User',
                    reviewerAvatar: null
                }));
            }
        },
        reportUser: async (targetUserId: string, reason: string) => {
            const reporter = await API.auth.getCurrentUser();
            if (!reporter) throw new Error("Must be logged in to report");

            console.log(`User ${reporter.id} reported user ${targetUserId} for: ${reason}`);

            // Log to reports table if it exists
            const { error } = await supabase.from('reports').insert({
                reporter_id: reporter.id,
                reported_id: targetUserId,
                reason: reason,
                status: 'PENDING'
            });

            if (error) {
                console.warn("Reports table not found or error occurred, report logged to console.", error.message);
            }
        }
    },

    tasks: {
        getById: async (taskId: string): Promise<Task | null> => {
            const { data, error } = await supabase
                .from('tasks')
                .select('*, attachments(*), offers(*), comments(*), poster:poster_id(phone_number), executor:executor_id(username, phone_number)')
                .eq('id', taskId)
                .single();

            if (error || !data) return null;

            const t = data;
            return {
                ...t,
                posterId: t.poster_id,
                executorId: t.executor_id,
                executorName: t.executor?.username,
                executorPhone: t.executor?.phone_number,
                posterName: t.poster_name || 'User',
                posterPhone: t.poster?.phone_number,
                budget: Number(t.budget || 0),
                createdAt: t.created_at,
                serviceTier: t.service_tier || 'STANDARD',
                voiceNoteUrl: t.voice_note_url,
                plagiarismScore: t.plagiarism_score,
                proofs: t.proofs || {},
                offers: (t.offers || []).map((o: any) => ({
                    id: o.id,
                    taskId: o.task_id,
                    userId: o.user_id,
                    doerName: o.doer_name,
                    doerRating: o.doer_rating,
                    message: o.message,
                    price: o.price,
                    status: o.status,
                    createdAt: o.created_at
                })).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
                comments: (t.comments || []).map((c: any) => ({
                    ...c,
                    taskId: c.task_id,
                    userId: c.user_id,
                    createdAt: c.created_at
                })),
                tags: t.tags || [],
                attachments: t.attachments || [],
                reviews: []
            };
        },

        list: async (page: number = 1, limit: number = 20): Promise<Task[]> => {
            // Optimized: Fetch ONLY task data, no joins
            // Calculate range for pagination
            const from = (page - 1) * limit;
            const to = from + limit - 1;

            const { data, error } = await supabase
                .from('tasks')
                .select('*, executor:executor_id(username), offers(*)')
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) return [];

            const tasks = (data || []).map((t: any) => ({
                ...t,
                posterId: t.poster_id,
                executorId: t.executor_id,
                executorName: t.executor?.username,
                posterName: t.poster_name || 'User',
                budget: Number(t.budget || 0),
                createdAt: t.created_at,
                serviceTier: t.service_tier || 'STANDARD',
                voiceNoteUrl: t.voice_note_url,
                plagiarismScore: t.plagiarism_score,
                proofs: t.proofs || {},
                offers: (t.offers || []).map((o: any) => ({
                    id: o.id,
                    taskId: o.task_id,
                    userId: o.user_id,
                    doerName: o.doer_name,
                    doerRating: o.doer_rating,
                    message: o.message,
                    price: o.price,
                    status: o.status,
                    createdAt: o.created_at,
                    matchScore: o.match_score
                })),
                comments: [], // Empty for list view optimization
                tags: t.tags || [],
                attachments: [], // Empty for list view optimization
                reviews: []
            }));

            // Custom Sort: OVERNIGHT (3) > URGENT (2) > STANDARD (1)
            const tierWeight = { 'OVERNIGHT': 3, 'URGENT': 2, 'STANDARD': 1 };

            return tasks.sort((a: any, b: any) => {
                const weightA = tierWeight[a.serviceTier as keyof typeof tierWeight] || 1;
                const weightB = tierWeight[b.serviceTier as keyof typeof tierWeight] || 1;
                if (weightA !== weightB) return weightB - weightA; // Higher weight first
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // Then date
            });
        },

        create: async (task: Task, user: User): Promise<Task> => {
            if (user.balance < task.budget) throw new Error('Insufficient funds. Please add money to your wallet.');

            // 1. Create Task
            const { data: taskData, error: taskError } = await supabase.from('tasks').insert({
                poster_id: user.id,
                poster_name: user.username, // Use Username for anonymity
                title: task.title,
                description: task.description,
                category: task.category,
                budget: task.budget,
                deadline: task.deadline,
                status: 'OPEN',
                type: task.type,
                location: task.location,
                coordinates: task.coordinates,
                tags: task.tags,
                service_tier: task.serviceTier,
                voice_note_url: task.voiceNoteUrl
            }).select().single();
            if (taskError) throw taskError;

            // 2. Add Attachments
            if (task.attachments && task.attachments.length > 0) {
                await supabase.from('attachments').insert(task.attachments.map(att => ({
                    task_id: taskData.id,
                    name: att.name,
                    url: att.url,
                    type: att.type
                })));
            }

            // 3. Deduct Balance (Move to Escrow)
            await supabase.from('users').update({
                balance: user.balance - task.budget,
                escrow_balance: user.escrowBalance + task.budget
            }).eq('id', user.id);

            await API.wallet.addTransaction({
                userId: user.id,
                type: 'ESCROW_LOCK',
                amount: task.budget,
                description: `Escrow Lock: ${task.title}`
            });

            return { ...task, id: taskData.id };
        },

        update: async (updatedTask: Task, user: User): Promise<Task> => {
            const { data: currentTask } = await supabase.from('tasks').select('status, poster_id').eq('id', updatedTask.id).single();

            // --- LOGIC: ACCEPT TASK / OFFER ---
            // Transitions OPEN -> ASSIGNED
            if (updatedTask.status === 'ASSIGNED' && currentTask?.status === 'OPEN' && updatedTask.executorId) {
                // Find the accepted offer to get its ID
                const acceptedOffer = updatedTask.offers.find(o => o.userId === updatedTask.executorId && o.status === 'ACCEPTED');

                if (acceptedOffer) {
                    // Use Atomic RPC
                    const { data, error } = await supabase.rpc('accept_task_offer', {
                        p_task_id: updatedTask.id,
                        p_offer_id: acceptedOffer.id
                    });

                    if (error) throw error;
                    if (data && !data.success) throw new Error(data.error);
                } else {
                    // Fallback for legacy/edge cases (though UI should prevent this)
                    // If we can't find the specific offer ID easily from the passed object, 
                    // we might need to rely on the old method or query it. 
                    // But typically updatedTask from UI has the offers.
                    // For safety, let's keep the manual update IF we can't find the offer ID, 
                    // OR just throw an error.
                    throw new Error("Cannot identify which offer to accept.");
                }

                // 4. Notify Executor
                await API.notifications.send(updatedTask.executorId, "Offer Accepted! 🎉", `Your offer for "${updatedTask.title}" was accepted. Please start work.`, "SUCCESS", `/tasks/${updatedTask.id}`);

                return updatedTask;
            }

            // --- LOGIC: REJECT TASK / OFFER ---
            // If task status implies rejection or specific offers are rejected while task remains OPEN
            if (updatedTask.status === currentTask?.status) {
                for (const offer of updatedTask.offers) {
                    if (offer.status === 'REJECTED') {
                        await supabase.from('offers').update({ status: 'REJECTED' }).eq('id', offer.id);
                    }
                }
                return updatedTask;
            }

            // --- SECURE PAYOUT INTERCEPT ---
            if (currentTask && currentTask.status !== 'PAID' && updatedTask.status === 'PAID') {
                await API.admin.payoutExecutor(updatedTask);
                return updatedTask; // RPC handles the task status update and wallet balances securely
            }

            // --- GENERAL STATUS UPDATE (IN_PROGRESS, COMPLETED) ---
            const { data, error } = await supabase.from('tasks').update({
                status: updatedTask.status,
                executor_id: updatedTask.executorId,
                service_tier: updatedTask.serviceTier,
                proofs: updatedTask.proofs, // This line is key
                plagiarism_score: updatedTask.plagiarismScore,
                voice_note_url: updatedTask.voiceNoteUrl
            })
                .eq('id', updatedTask.id)
                .select();

            if (error) {
                console.error("Update Task Error:", error);
                throw error;
            }

            if (!data || data.length === 0) {
                console.warn("Update Task Success but NO rows updated. RLS might be blocking it.", { taskId: updatedTask.id, userId: user.id });
                throw new Error("Task update failed: You may not have permission to update this task.");
            }

            // Notifications & Payouts
            if (currentTask && updatedTask.status === 'IN_PROGRESS') {
                await API.notifications.send(updatedTask.posterId, "Work Started 🚀", `Executor started "${updatedTask.title}".`, "INFO", `/tasks/${updatedTask.id}`);
            }
            if (currentTask && updatedTask.status === 'COMPLETED') {
                await API.notifications.send(updatedTask.posterId, "Task Completed ✅", `Please review and release payment for "${updatedTask.title}".`, "SUCCESS", `/tasks/${updatedTask.id}`);
            }

            return updatedTask;
        },

        cancel: async (taskId: string, user: User): Promise<Task> => {
            // --- LOGIC: CANCEL AND REFUND ---
            // 1. Get Task details to verify amount
            const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).single();
            if (!task) throw new Error("Task not found");
            // Block cancellation for any terminal or disputed status
            if (task.status === 'CANCELLED') throw new Error("Task is already cancelled");
            if (task.status === 'PAID') throw new Error("Cannot cancel — payment already released");
            if (task.status === 'COMPLETED') throw new Error("Cannot cancel completed tasks");
            if (task.status === 'DISPUTED') throw new Error("Cannot cancel — task is under dispute");

            // 2. Update Status to CANCELLED
            const { error } = await supabase.from('tasks').update({ status: 'CANCELLED' }).eq('id', taskId);
            if (error) throw error;

            // 3. Process Refund to Poster with 3% Commission Deduction
            const { data: poster, error: fetchError } = await supabase.from('users').select('*').eq('id', task.poster_id).single();
            if (fetchError) throw fetchError;

            const fullBudget = Number(task.budget);
            const commission = fullBudget * 0.03;
            const refundAmount = fullBudget - commission;
            // Safety: clamp refund so escrow never goes below 0
            const currentEscrow = Number(poster.escrow_balance);
            const safeRefund = Math.min(refundAmount, currentEscrow);
            if (safeRefund <= 0) {
                console.warn(`Skipping refund for task ${taskId}: escrow already at ${currentEscrow}`);
            }
            const { error: userError } = await supabase.from('users').update({
                balance: Number(poster.balance) + safeRefund,
                escrow_balance: Math.max(0, currentEscrow - fullBudget)
            }).eq('id', task.poster_id);

            if (userError) throw userError;

            // 4. Record Transactions
            if (safeRefund > 0) {
                await API.wallet.addTransaction({
                    userId: task.poster_id,
                    type: 'REFUND',
                    amount: safeRefund,
                    description: `Refund: ${task.title} (after 3% fee)`
                });
            }

            await API.notifications.send(task.poster_id, "Funds Refunded", `₹${safeRefund.toFixed(2)} has been returned to your wallet (3% cancellation fee applied).`, "INFO");

            // 5. Return mapped task
            return {
                ...task,
                id: task.id,
                posterId: task.poster_id,
                executorId: task.executor_id,
                posterName: task.poster_name,
                budget: Number(task.budget),
                createdAt: task.created_at,
                status: TaskStatus.CANCELLED,
                serviceTier: task.service_tier,
                voiceNoteUrl: task.voice_note_url,
                offers: [],
                comments: [],
                tags: task.tags || []
            } as any;
        },

        addOffer: async (offer: Offer) => {
            const { data: task } = await supabase.from('tasks').select('poster_id').eq('id', offer.taskId).single();
            if (task) {
                const { data, error } = await supabase.from('offers').insert({
                    task_id: offer.taskId,
                    user_id: offer.userId,
                    doer_name: offer.doerName,
                    doer_rating: offer.doerRating,
                    message: offer.message,
                    price: offer.price,
                    status: 'PENDING'
                }).select().single();
                if (error) throw error;
                await API.notifications.send(task.poster_id, "New Offer", `${offer.doerName} sent an offer for ₹${offer.price}`, "INFO");
                return data;
            }
            throw new Error("Task not found");
        },

        addComment: async (comment: Comment) => {
            const { data, error } = await supabase.from('comments').insert({
                task_id: comment.taskId,
                user_id: comment.userId,
                username: comment.username,
                content: sanitizeContent(comment.content)
            }).select().single();

            if (error) {
                console.error("Add comment failed", error);
                throw error;
            }
            return {
                ...comment,
                id: data.id,
                createdAt: data.created_at
            };
        },

        submitReview: async (taskId: string, review: Omit<Review, 'id' | 'createdAt'>): Promise<{ task: Task; updatedUser: Pick<User, 'id' | 'rating' | 'reviewsCount'> | null }> => {
            await supabase.from('reviews').insert({
                task_id: taskId,
                reviewer_id: review.reviewerId,
                reviewee_id: review.revieweeId,
                rating: review.rating,
                comment: review.comment
            });

            // Recalculate Average Rating
            const { data: reviews } = await supabase.from('reviews').select('rating').eq('reviewee_id', review.revieweeId);
            if (reviews && reviews.length > 0) {
                const total = reviews.reduce((acc, r) => acc + r.rating, 0);
                const avg = total / reviews.length;
                await supabase.from('users').update({ rating: avg, reviews_count: reviews.length }).eq('id', review.revieweeId);
            }

            // Notify reviewee
            await API.notifications.send(review.revieweeId, "New Review", `You received a ${review.rating}-star rating!`, "SUCCESS");

            // Fetch the updated task
            const updatedTask = await API.tasks.getById(taskId);
            if (!updatedTask) throw new Error("Task not found after review");

            // Also fetch the fresh reviewee's public-safe stats so the caller can update UI state immediately.
            // We only expose non-sensitive fields (rating, reviewsCount) — no balance, email, or real name.
            const { data: revieweeRow } = await supabase.from('users').select('id, rating, reviews_count').eq('id', review.revieweeId).single();
            const updatedUser = revieweeRow
                ? { id: revieweeRow.id, rating: Number(revieweeRow.rating || 0), reviewsCount: revieweeRow.reviews_count || 0 } as Pick<User, 'id' | 'rating' | 'reviewsCount'>
                : null;

            return { task: updatedTask, updatedUser };
        },

        editTask: async (taskId: string, updates: { title: string; description: string; deadline: string }, executorId?: string): Promise<void> => {
            const { error } = await supabase.from('tasks').update({
                title: updates.title,
                description: updates.description,
                deadline: updates.deadline,
            }).eq('id', taskId);
            if (error) throw error;

            // Notify executor if task is assigned
            if (executorId) {
                await API.notifications.send(
                    executorId,
                    'Task Updated ✏️',
                    `The task "${updates.title}" has been edited by the poster. Please review the updated details.`,
                    'WARNING',
                    `/tasks/${taskId}`
                );
            }
        },

        // Check for expired tasks (past deadline, still OPEN, no executor)
        checkExpiredTasks: async (userId: string): Promise<void> => {
            const now = new Date().toISOString();
            const { data: expiredTasks } = await supabase
                .from('tasks')
                .select('id, title, deadline')
                .eq('poster_id', userId)
                .eq('status', 'OPEN')
                .is('executor_id', null)
                .lt('deadline', now);

            if (!expiredTasks || expiredTasks.length === 0) return;

            // Check which tasks already have a deadline-expired notification to avoid duplicates
            for (const task of expiredTasks) {
                const { data: existingNotif } = await supabase
                    .from('notifications')
                    .select('id')
                    .eq('user_id', userId)
                    .eq('title', 'Deadline Expired ⏰')
                    .like('message', `%${task.id}%`)
                    .maybeSingle();

                if (!existingNotif) {
                    await API.notifications.send(
                        userId,
                        'Deadline Expired ⏰',
                        `Your task "${task.title}" has passed its deadline and no one has taken it. Would you like to extend? [task:${task.id}]`,
                        'WARNING',
                        `/tasks/${task.id}`
                    );
                }
            }
        },

        // Extend deadline for an expired task
        extendDeadline: async (taskId: string, newDeadline: string): Promise<void> => {
            const { error } = await supabase
                .from('tasks')
                .update({ deadline: newDeadline })
                .eq('id', taskId);
            if (error) throw error;

            const { data: task } = await supabase
                .from('tasks')
                .select('poster_id, title')
                .eq('id', taskId)
                .single();

            if (task) {
                await API.notifications.send(
                    task.poster_id,
                    'Deadline Extended ✅',
                    `Your task "${task.title}" deadline has been extended to ${new Date(newDeadline).toLocaleDateString()}.`,
                    'SUCCESS',
                    `/tasks/${taskId}`
                );

            }
        },

        // Revoke OVERNIGHT tasks if deadline passed
        checkOvernightExpiry: async (userId: string): Promise<void> => {
            const now = new Date().toISOString();
            // Find Active Overnight Tasks that are expired
            const { data: expiredOvernight } = await supabase
                .from('tasks')
                .select('id, title, executor_id')
                .eq('poster_id', userId)
                .eq('service_tier', 'OVERNIGHT')
                .in('status', ['ASSIGNED', 'IN_PROGRESS'])
                .lt('deadline', now);

            if (!expiredOvernight || expiredOvernight.length === 0) return;

            for (const task of expiredOvernight) {
                // 1. Revoke (Unassign)
                const { error } = await supabase
                    .from('tasks')
                    .update({
                        status: 'OPEN',
                        executor_id: null
                    })
                    .eq('id', task.id);

                if (!error) {
                    // 2. Notify Poster
                    await API.notifications.send(
                        userId,
                        'Overnight Task Revoked 🌙',
                        `The deadline for "${task.title}" has passed. The task has been revoked from the executor and is now OPEN.`,
                        'WARNING',
                        `/tasks/${task.id}`
                    );

                    // 3. Notify Executor (Optional but polite)
                    if (task.executor_id) {
                        await API.notifications.send(
                            task.executor_id,
                            'Task Revoked ⏰',
                            `You missed the overnight deadline for "${task.title}". The task has been unassigned.`,
                            'ERROR',
                            `/tasks/${task.id}`
                        );
                    }
                }
            }
        },
    },

    wallet: {
        getTransactions: async (userId: string): Promise<Transaction[]> => {
            const { data } = await supabase.from('transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false });
            return (data || []).map((t: any) => ({
                id: t.id,
                userId: t.user_id,
                type: t.type,
                amount: Number(t.amount || 0),
                date: t.created_at,
                description: t.description,
                status: t.status
            }));
        },

        addTransaction: async (tx: Partial<Transaction>) => {
            const { error } = await supabase.from('transactions').insert({
                user_id: tx.userId,
                type: tx.type,
                amount: tx.amount,
                description: tx.description,
                status: tx.status || 'SUCCESS'
            });
            if (error) {
                console.error("Transaction failed:", error);
                throw error;
            }
        },

        addFunds: async (user: User, amount: number, method: string): Promise<User> => {
            try {
                // 1. Create order on backend
                const response = await fetch('http://localhost:5000/api/wallet/topup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount, currency: 'INR' })
                });
                const order = await response.json();

                if (!order.id) throw new Error("Failed to create Razorpay order");

                // 2. Open Razorpay Checkout
                return new Promise((resolve, reject) => {
                    const options = {
                        key: 'rzp_test_RycOZpKplMZ1ri', // Using the key provided by user
                        amount: order.amount,
                        currency: order.currency,
                        name: "TaskLink Wallet",
                        description: "Add Funds to Wallet",
                        order_id: order.id,
                        handler: async function (response: any) {
                            // 3. Verify on backend
                            const verifyRes = await fetch('http://localhost:5000/api/wallet/verify', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(response)
                            });
                            const verifyData = await verifyRes.json();

                            if (verifyData.status === 'success') {
                                // 4. Update Supabase balance
                                const newBalance = user.balance + amount;
                                await supabase.from('users').update({ balance: newBalance }).eq('id', user.id);
                                await API.wallet.addTransaction({
                                    userId: user.id,
                                    type: 'DEPOSIT',
                                    amount,
                                    description: `Added via Razorpay (${response.razorpay_payment_id})`
                                });
                                resolve({ ...user, balance: newBalance });
                            } else {
                                reject(new Error("Payment verification failed"));
                            }
                        },
                        modal: {
                            ondismiss: function () {
                                reject(new Error("Payment cancelled"));
                            }
                        },
                        prefill: {
                            name: user.name,
                            email: user.email,
                        },
                        theme: {
                            color: "#0ea5e9"
                        }
                    };

                    const rzp = new (window as any).Razorpay(options);
                    rzp.open();
                });
            } catch (error) {
                console.error("Payment error:", error);
                throw error;
            }
        },

        withdrawFunds: async (user: User, amount: number, method: string, details: string, isInstant: boolean): Promise<User> => {
            if (user.balance < amount) throw new Error("Insufficient funds");

            try {
                // Send withdrawal request to backend
                const response = await fetch('http://localhost:5000/api/wallet/withdraw', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ amount, userId: user.id, destination: details })
                });

                const text = await response.text();
                let result;
                try {
                    result = JSON.parse(text);
                } catch (e) {
                    console.error("Withdrawal API Non-JSON Response:", text.substring(0, 200)); // Log first 200 chars
                    throw new Error("Server returned an invalid response (HTML instead of JSON). Check console.");
                }

                if (result.status === 'initiated') {
                    const newBalance = user.balance - amount;
                    await supabase.from('users').update({ balance: newBalance }).eq('id', user.id);

                    await API.wallet.addTransaction({
                        userId: user.id,
                        type: 'WITHDRAWAL',
                        amount,
                        description: `Withdrawal to ${method}${isInstant ? ' (Instant)' : ''}`,
                        status: 'PENDING'
                    });

                    return { ...user, balance: newBalance };
                } else {
                    throw new Error(result.error || "Withdrawal failed to initiate");
                }
            } catch (error) {
                console.error("Withdrawal error:", error);
                throw error;
            }
        },

        getPayoutProfile: async (userId: string) => {
            const { data } = await supabase
                .from('payout_profiles')
                .select('*')
                .eq('user_id', userId)
                .single();
            return data;
        },

        savePayoutProfile: async (userId: string, profile: any) => {
            const { error } = await supabase
                .from('payout_profiles')
                .upsert({ user_id: userId, ...profile }, { onConflict: 'user_id' });
            if (error) throw error;
        }
    },

    admin: {
        getPendingVerifications: async () => {
            const { data } = await supabase.from('users').select('*').eq('verification_status', 'PENDING');
            return (data || []).map(mapUser);
        },

        verifyUser: async (userId: string, approve: boolean) => {
            await supabase.from('users').update({ verification_status: approve ? 'VERIFIED' : 'REJECTED' }).eq('id', userId);
            await API.notifications.send(userId, "Verification Update", approve ? "Identity Verified" : "Verification Rejected", approve ? "SUCCESS" : "ERROR");
        },

        getDisputedTasks: async () => {
            const { data } = await supabase.from('tasks').select('*, offers(*)').eq('status', 'DISPUTED');
            return (data || []).map((t: any) => ({ ...t, budget: Number(t.budget), offers: t.offers || [], posterName: t.poster_name || 'User' }));
        },

        resolveDispute: async (taskId: string, decision: 'REFUND_POSTER' | 'PAY_EXECUTOR') => {
            const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).single();
            if (!task) return;

            const status = decision === 'REFUND_POSTER' ? 'CANCELLED' : 'PAID';
            await supabase.from('tasks').update({ status }).eq('id', taskId);

            if (decision === 'REFUND_POSTER') {
                const { data: poster } = await supabase.from('users').select('*').eq('id', task.poster_id).single();
                await supabase.from('users').update({
                    balance: Number(poster.balance) + Number(task.budget),
                    escrow_balance: Number(poster.escrow_balance) - Number(task.budget)
                }).eq('id', task.poster_id);

                await API.wallet.addTransaction({
                    userId: task.poster_id,
                    type: 'DISPUTE_RESOLUTION',
                    amount: Number(task.budget),
                    description: `Dispute Refund: ${task.title}`
                });
            } else {
                await API.admin.payoutExecutor({ ...task, budget: Number(task.budget), posterId: task.poster_id, executorId: task.executor_id });
            }
        },

        payoutExecutor: async (task: Task) => {
            // Note: Mathematical payout logic like calculating commission and balance
            // is now securely handled within Supabase via the process_task_payout RPC.
            // This guarantees atomicity and bypasses strict RLS update rules.
            const { data, error } = await supabase.rpc('process_task_payout', {
                p_task_id: task.id
            });

            if (error) {
                console.error("Payout RPC Error:", error);
                throw error;
            }

            if (data && !data.success) {
                console.warn("Payout RPC Failed:", data.error);
                throw new Error(data.error);
            }

            // Commission calculation for logging transaction client-side.
            const commissionRate = 0.05;
            const commission = task.budget * commissionRate;
            const payout = task.budget - commission;

            // Note: The SQL RPC `process_task_payout` automatically logs the transactions
            // for both the poster (expense) and the executor (income) directly in Postgres!
            // No client-side `API.wallet.addTransaction` needed here.

            await API.notifications.send(task.executorId!, "Payment Received", `₹${payout} added to wallet (5% platform fee deducted).`, "SUCCESS");
        }
    },

    notifications: {
        fetchReal: async (userId: string): Promise<Notification[]> => {
            const { data } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false });
            return (data || []).map((n: any) => ({
                id: n.id,
                userId: n.user_id,
                type: n.type,
                title: n.title,
                message: n.message,
                link: n.link,
                isRead: n.is_read,
                createdAt: n.created_at
            }));
        },
        markAllRead: async (userId: string) => { await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId); },
        markAsRead: async (notifId: string) => { await supabase.from('notifications').update({ is_read: true }).eq('id', notifId); },
        send: async (userId: string, title: string, message: string, type: string, link?: string) => {
            await supabase.from('notifications').insert({ user_id: userId, title, message, type, link });
        }
    },



};
