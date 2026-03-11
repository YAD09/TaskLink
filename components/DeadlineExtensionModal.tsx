
import React, { useState } from 'react';
import { Task } from '../types';
import { Button } from './UI';
import { Calendar, AlertTriangle, X, Clock } from 'lucide-react';

interface DeadlineExtensionModalProps {
    task: Task;
    onExtend: (taskId: string, newDeadline: string) => Promise<void>;
    onCancel: (taskId: string) => Promise<void>;
    onClose: () => void;
}

export const DeadlineExtensionModal: React.FC<DeadlineExtensionModalProps> = ({ task, onExtend, onCancel, onClose }) => {
    const [newDeadline, setNewDeadline] = useState('');
    const [loading, setLoading] = useState(false);
    const [action, setAction] = useState<'extend' | 'cancel' | null>(null);

    const today = new Date();
    today.setDate(today.getDate() + 1);
    const minDate = today.toISOString().split('T')[0];

    const handleExtend = async () => {
        if (!newDeadline) return;
        setLoading(true);
        setAction('extend');
        try {
            await onExtend(task.id, newDeadline);
            onClose();
        } catch (e) {
            alert('Failed to extend deadline. Please try again.');
        } finally {
            setLoading(false);
            setAction(null);
        }
    };

    const handleCancelTask = async () => {
        if (!confirm('Are you sure you want to cancel this task? Funds will be refunded to your wallet.')) return;
        setLoading(true);
        setAction('cancel');
        try {
            await onCancel(task.id);
            onClose();
        } catch (e) {
            alert('Failed to cancel task. Please try again.');
        } finally {
            setLoading(false);
            setAction(null);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-5 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/20 rounded-xl">
                                <Clock className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold">Deadline Expired</h2>
                                <p className="text-sm text-white/80">No one has taken this task yet</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                    {/* Task Info */}
                    <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
                        <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-1">{task.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                Was due: {new Date(task.deadline).toLocaleDateString()}
                            </span>
                            <span className="font-semibold text-green-600 dark:text-green-400">₹{task.budget}</span>
                        </div>
                    </div>

                    {/* Warning */}
                    <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                        <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                        <p className="text-sm text-amber-800 dark:text-amber-300">
                            Would you like to extend the deadline to give more time for someone to take this task, or cancel it and get a refund?
                        </p>
                    </div>

                    {/* Date Picker */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            New Deadline
                        </label>
                        <input
                            type="date"
                            value={newDeadline}
                            onChange={(e) => setNewDeadline(e.target.value)}
                            min={minDate}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <Button
                            onClick={handleExtend}
                            disabled={!newDeadline || loading}
                            className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 disabled:opacity-50"
                        >
                            {loading && action === 'extend' ? 'Extending...' : '📅 Extend Deadline'}
                        </Button>
                        <Button
                            onClick={handleCancelTask}
                            disabled={loading}
                            variant="outline"
                            className="flex-1 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            {loading && action === 'cancel' ? 'Cancelling...' : '❌ Cancel Task'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
