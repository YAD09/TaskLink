
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import { Button, Card, Input, TextArea } from '../components/UI';
import { User as UserIcon, School, CheckCircle, Phone } from 'lucide-react';
import { API, getErrorMessage } from '../services/api';

interface CompleteProfileProps {
    user: User;
    onUpdateUser: (user: User) => void;
}

export const CompleteProfile: React.FC<CompleteProfileProps> = ({ user, onUpdateUser }) => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    // Form State
    const [name, setName] = useState(user.name || '');
    const [college, setCollege] = useState(user.college || '');
    const [phone, setPhone] = useState(user.phone || '');
    const [bio, setBio] = useState('');

    const handleSubmit = async () => {
        if (!name || !college || !bio) return;
        setIsLoading(true);
        try {
            // Update Profile
            const updatedUser: User = {
                ...user,
                name,
                college,
                phone,
                bio,
            };

            await API.auth.updateProfile(updatedUser);
            onUpdateUser(updatedUser);

            // Redirect
            navigate('/dashboard');

        } catch (e) {
            alert("Error updating profile: " + getErrorMessage(e));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg p-8 relative overflow-hidden">
                {/* Visual Header Decoration */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 to-indigo-500" />

                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Complete Your Profile</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Just a few more details to get started.</p>
                </div>

                <div className="space-y-6">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-3 text-primary-600 dark:text-primary-400">
                            <UserIcon className="w-8 h-8" />
                        </div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-200">Personal Details</h3>
                    </div>

                    <div className="space-y-4">
                        <Input
                            label="Full Name"
                            placeholder="e.g. John Doe"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            icon={<UserIcon className="w-4 h-4" />}
                        />
                        <Input
                            label="College / University"
                            placeholder="e.g. Stanford University"
                            value={college}
                            onChange={e => setCollege(e.target.value)}
                            icon={<School className="w-4 h-4" />}
                        />
                        <Input
                            label="Phone Number"
                            placeholder="e.g. +91 9876543210"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            icon={<Phone className="w-4 h-4" />}
                            type="tel"
                        />
                        <TextArea
                            label="Bio"
                            placeholder="Tell others about your skills and interests (e.g. I am a CS student skilled in React and Python...)"
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            rows={4}
                        />
                    </div>

                    <Button
                        className="w-full mt-6 h-12 text-lg font-bold"
                        onClick={handleSubmit}
                        isLoading={isLoading}
                        disabled={!name || !college || !phone || !bio}
                    >
                        <CheckCircle className="w-5 h-5 mr-2" /> Complete Profile
                    </Button>
                </div>
            </Card>
        </div>
    );
};
