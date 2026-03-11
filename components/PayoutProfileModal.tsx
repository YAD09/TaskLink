import React, { useState } from 'react';
import { Modal, Button, Input } from './UI';
import { CreditCard, Smartphone } from 'lucide-react';

interface PayoutProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (profile: PayoutProfile) => void;
    currentProfile?: PayoutProfile;
}

export interface PayoutProfile {
    type: 'UPI' | 'BANK';
    upi_id?: string;
    account_number?: string;
    ifsc_code?: string;
    account_holder_name?: string;
}

export const PayoutProfileModal: React.FC<PayoutProfileModalProps> = ({
    isOpen,
    onClose,
    onSave,
    currentProfile
}) => {
    const [type, setType] = useState<'UPI' | 'BANK'>(currentProfile?.type || 'UPI');
    const [upiId, setUpiId] = useState(currentProfile?.upi_id || '');
    const [accountNumber, setAccountNumber] = useState(currentProfile?.account_number || '');
    const [ifscCode, setIfscCode] = useState(currentProfile?.ifsc_code || '');
    const [accountHolderName, setAccountHolderName] = useState(currentProfile?.account_holder_name || '');

    const handleSave = () => {
        if (type === 'UPI') {
            if (!upiId || upiId.includes('@')) {
                onSave({ type: 'UPI', upi_id: upiId });
            } else {
                alert('Please enter a valid UPI ID (e.g., user@paytm)');
                return;
            }
        } else {
            if (accountNumber && ifscCode && accountHolderName) {
                onSave({
                    type: 'BANK',
                    account_number: accountNumber,
                    ifsc_code: ifscCode,
                    account_holder_name: accountHolderName
                });
            } else {
                alert('Please fill all bank details');
                return;
            }
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Setup Payout Profile">
            <div className="space-y-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-sm text-blue-700 dark:text-blue-300">
                    <p>This is where you'll receive your earnings. Your details are encrypted and secure.</p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => setType('UPI')}
                        className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${type === 'UPI'
                                ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                    >
                        <Smartphone className="w-6 h-6" />
                        <span className="font-bold text-sm">UPI</span>
                    </button>
                    <button
                        onClick={() => setType('BANK')}
                        className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${type === 'BANK'
                                ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                    >
                        <CreditCard className="w-6 h-6" />
                        <span className="font-bold text-sm">Bank Account</span>
                    </button>
                </div>

                {type === 'UPI' ? (
                    <div>
                        <Input
                            label="UPI ID"
                            placeholder="yourname@paytm"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                        />
                    </div>
                ) : (
                    <div className="space-y-3">
                        <Input
                            label="Account Holder Name"
                            placeholder="As per bank records"
                            value={accountHolderName}
                            onChange={(e) => setAccountHolderName(e.target.value)}
                        />
                        <Input
                            label="Account Number"
                            placeholder="1234567890"
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                        />
                        <Input
                            label="IFSC Code"
                            placeholder="SBIN0001234"
                            value={ifscCode}
                            onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                        />
                    </div>
                )}

                <Button className="w-full" onClick={handleSave}>
                    Save Payout Profile
                </Button>
            </div>
        </Modal>
    );
};
