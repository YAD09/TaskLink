
import React, { useState, useRef } from 'react';
import { User, VerificationStatus, AvailabilityStatus } from '../types';
import { Card, Button, Input, Badge } from '../components/UI';
import { Camera, CheckCircle, Shield, Mail, School, User as UserIcon, Upload, AlertCircle, Clock, Download, Briefcase, Plus, Image as ImageIcon, Phone } from 'lucide-react';
import { API } from '../services/api';

interface ProfileProps {
  user: User;
  onUpdateProfile: (updatedUser: User) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdateProfile }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [college, setCollege] = useState(user.college);
  const [phone, setPhone] = useState(user.phone || "");
  const [avatarPreview, setAvatarPreview] = useState(user.avatarUrl);
  const [bio, setBio] = useState(user.bio || "Student at " + user.college);
  const [availability, setAvailability] = useState<AvailabilityStatus>(user.availability || AvailabilityStatus.ONLINE);

  // Portfolio Removed


  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size is too large. Please select an image under 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  /* Removed handlePortfolioUpload */

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const updatedUser = {
        ...user,
        name,
        email,
        college,
        phone,
        avatarUrl: avatarPreview,
        availability,
        bio
      };
      onUpdateProfile(updatedUser);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update failed:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Identity Card */}
        <div className="space-y-6">
          <Card className="p-6 flex flex-col items-center text-center shadow-xl shadow-slate-200/50 dark:shadow-none">
            <div
              className="relative mb-4 group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <img
                src={avatarPreview || user.avatarUrl}
                alt={user.name}
                className="w-32 h-32 rounded-full object-cover border-4 border-slate-50 dark:border-slate-800 shadow-md bg-slate-200 dark:bg-slate-700"
              />
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                <Camera className="w-8 h-8 text-white" />
              </div>
              <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">{user.username}</p>

            {user.verified && (
              <Badge color="green">
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Verified Student
                </span>
              </Badge>
            )}

            <div className="w-full grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-xl font-black text-primary-600 dark:text-primary-400">{user.rating}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-tighter">Avg Rating</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">{user.tasksCompleted}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-tighter">Tasks Done</p>
              </div>
            </div>
          </Card>

        </div>

        {/* Right Column: Edit Form */}
        <div className="md:col-span-2 space-y-6">
          <Card className="p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Edit Details</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">Availability Status</label>
                <div className="grid grid-cols-3 gap-3">
                  {[AvailabilityStatus.ONLINE, AvailabilityStatus.BUSY, AvailabilityStatus.URGENT_ONLY].map((stat) => (
                    <button
                      key={stat}
                      type="button"
                      onClick={() => setAvailability(stat)}
                      className={`p-2 rounded-lg text-xs font-bold border-2 transition-all capitalize ${availability === stat ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}
                    >
                      {stat.toLowerCase().replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  icon={<UserIcon className="w-4 h-4" />}
                />
                <div className="opacity-70">
                  <Input
                    label="Username"
                    value={user.username}
                    readOnly
                    disabled
                    className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Username cannot be changed.</p>
                </div>
              </div>

              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
              />

              <Input
                label="College / University"
                value={college}
                onChange={e => setCollege(e.target.value)}
                icon={<School className="w-4 h-4" />}
              />

              <Input
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                icon={<Phone className="w-4 h-4" />}
                placeholder="e.g. +91 9876543210"
              />

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Bio</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900 transition-colors outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
                  rows={4}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <Button type="button" variant="ghost">Cancel</Button>
                <Button type="submit" isLoading={isLoading}>Save Changes</Button>
              </div>
            </form>
          </Card>

          {/* Portfolio Builder */}
          {/* Portfolio Removed as per request */}
        </div>
      </div>
    </div >
  );
};
