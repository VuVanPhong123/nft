// app/demo/page.tsx - ĐÃ SỬA
'use client';

import React, { useState } from 'react';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { LocalStorageService } from '../../src/services/localStorageService';
import { useAuth } from '../../src/contexts/AuthContext';
import { useLotteryContract } from '../../src/hooks/useLotteryContract';
import { WalletService } from '../../src/services/walletService';

export default function DemoControlPanel() {
    const [loading, setLoading] = useState(false);
    const { currentUser, login, logout, refreshWallets } = useAuth(); // THÊM refreshWallets vào đây
    const { createLottery } = useLotteryContract();

    const fastForwardTime = (hours: number) => {
        const lotteries = LocalStorageService.getItem<any[]>('lotteries', []);
        const updatedLotteries = lotteries.map(lottery => ({
            ...lottery,
            startTime: lottery.startTime - (hours * 3600),
            endTime: lottery.endTime - (hours * 3600)
        }));
        LocalStorageService.setItem('lotteries', updatedLotteries);
        alert(`Fast-forwarded ${hours} hours!`);
        window.location.reload();
    };

    const createDemoData = async () => {
        setLoading(true);
        try {
            // Tạo demo users với định dạng private key hợp lệ
            const demoUsers = [
                {
                    address: '0xDemoUser1234567890',
                    privateKey: 'demo_user_1_private_key_12345',
                    balance: 10,
                    isOperator: false,
                    createdAt: Date.now()
                },
                {
                    address: '0xDemoUser2345678901',
                    privateKey: 'demo_user_2_private_key_12345',
                    balance: 8,
                    isOperator: false,
                    createdAt: Date.now()
                },
                {
                    address: '0xDemoOperator1234567',
                    privateKey: 'demo_operator_private_key_12345',
                    balance: 15,
                    isOperator: true,
                    createdAt: Date.now()
                }
            ];

            // Lưu wallets vào localStorage
            LocalStorageService.setItem('wallets', demoUsers);

            // Tạo currentUser mặc định (operator)
            LocalStorageService.setItem('currentUser', demoUsers[2]);

            // Tạo demo lotteries
            const currentTime = Math.floor(Date.now() / 1000);
            const demoLotteries = [
                {
                    id: 'demo_lottery_1',
                    operator: '0xDemoOperator1234567',
                    ticketPrice: 0.01,
                    deposit: 0.5,
                    feePercent: 5,
                    status: 'open',
                    startTime: currentTime - 3600,
                    endTime: currentTime + 86400,
                    totalTickets: 45,
                    prizePool: 0.9275,
                    winner: null,
                    name: 'Weekend Mega Draw',
                    description: 'Demo lottery for testing'
                },
                {
                    id: 'demo_lottery_2',
                    operator: '0xDemoOperator1234567',
                    ticketPrice: 0.02,
                    deposit: 1,
                    feePercent: 3,
                    status: 'upcoming',
                    startTime: currentTime + 3600,
                    endTime: currentTime + 172800,
                    totalTickets: 0,
                    prizePool: 1,
                    winner: null,
                    name: 'Premium Lottery',
                    description: 'Upcoming demo lottery'
                }
            ];
            LocalStorageService.setItem('lotteries', demoLotteries);

            // Tạo demo tickets
            const demoTickets = [
                {
                    tokenId: 1001,
                    lotteryId: 'demo_lottery_1',
                    owner: '0xDemoUser1234567890',
                    purchaseDate: currentTime - 1800,
                    status: 'active',
                    claimed: false
                },
                {
                    tokenId: 1002,
                    lotteryId: 'demo_lottery_1',
                    owner: '0xDemoUser2345678901',
                    purchaseDate: currentTime - 1200,
                    status: 'active',
                    claimed: false
                }
            ];
            LocalStorageService.setItem('tickets', demoTickets);

            // Refresh wallets data trong AuthContext
            if (refreshWallets) {
                refreshWallets();
            }

            // Đăng nhập tự động với operator
            const success = login('demo_operator_private_key_12345');

            if (success) {
                alert('Demo data created successfully! Auto-logged in as Operator.');
            } else {
                alert('Demo data created! But auto-login failed. Please use Quick Login buttons.');
            }

        } catch (error) {
            alert('Error creating demo data: ' + error);
        } finally {
            setLoading(false);
        }
    };

    const resetAllData = () => {
        if (confirm('Are you sure you want to reset ALL data? This cannot be undone.')) {
            LocalStorageService.resetData();
            logout();
            alert('All data has been reset!');
            window.location.reload();
        }
    };

    const exportData = () => {
        const data = {
            wallets: LocalStorageService.getItem('wallets', []),
            lotteries: LocalStorageService.getItem('lotteries', []),
            tickets: LocalStorageService.getItem('tickets', []),
            currentUser: LocalStorageService.getItem('currentUser', null),
            transactions: LocalStorageService.getItem('transactions', [])
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'nft-lottery-backup.json';
        link.click();
    };

    const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target?.result as string);

                // Import từng phần dữ liệu
                if (data.wallets) LocalStorageService.setItem('wallets', data.wallets);
                if (data.lotteries) LocalStorageService.setItem('lotteries', data.lotteries);
                if (data.tickets) LocalStorageService.setItem('tickets', data.tickets);
                if (data.currentUser) LocalStorageService.setItem('currentUser', data.currentUser);
                if (data.transactions) LocalStorageService.setItem('transactions', data.transactions);

                alert('Data imported successfully!');
                window.location.reload();
            } catch (error) {
                alert('Error importing data: Invalid file format');
            }
        };
        reader.readAsText(file);
    };

    const quickLogin = (privateKey: string) => {
        const success = login(privateKey);
        if (success) {
            alert('Logged in successfully!');
            window.location.href = '/';
        } else {
            alert('Login failed. Please create demo data first.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-gray-900">Demo Control Panel</h1>
                    <p className="text-gray-600 mt-2">
                        Manage your demo environment and testing scenarios
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Quick Login */}
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">Quick Login</h3>
                        <div className="space-y-3">
                            <Button
                                variant="primary"
                                className="w-full"
                                onClick={() => quickLogin('demo_operator_private_key_12345')}
                            >
                                Login as Operator
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => quickLogin('demo_user_1_private_key_12345')}
                            >
                                Login as User 1
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => quickLogin('demo_user_2_private_key_12345')}
                            >
                                Login as User 2
                            </Button>
                        </div>
                    </Card>

                    {/* Data Management */}
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">Data Management</h3>
                        <div className="space-y-3">
                            <Button
                                variant="primary"
                                className="w-full"
                                onClick={createDemoData}
                                disabled={loading}
                            >
                                {loading ? 'Creating...' : 'Create Demo Data'}
                            </Button>

                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={exportData}
                            >
                                Export All Data
                            </Button>

                            <div>
                                <input
                                    type="file"
                                    accept=".json"
                                    onChange={importData}
                                    className="hidden"
                                    id="import-file"
                                />
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => document.getElementById('import-file')?.click()}
                                >
                                    Import Data
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Time Management */}
                    <Card className="p-6">
                        <h3 className="text-lg font-semibold mb-4">Time Management</h3>
                        <div className="space-y-3">
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => fastForwardTime(1)}
                            >
                                Fast Forward 1 Hour
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => fastForwardTime(24)}
                            >
                                Fast Forward 1 Day
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => fastForwardTime(168)}
                            >
                                Fast Forward 1 Week
                            </Button>
                        </div>
                    </Card>

                    {/* System Controls */}
                    <Card className="p-6 md:col-span-2 lg:col-span-3">
                        <h3 className="text-lg font-semibold mb-4">System Controls</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Button
                                variant="secondary"
                                className="w-full"
                                onClick={() => window.location.reload()}
                            >
                                Refresh Application
                            </Button>

                            <Button
                                variant="danger"
                                className="w-full"
                                onClick={resetAllData}
                            >
                                Reset All Data
                            </Button>

                            {currentUser ? (
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => logout()}
                                >
                                    Logout Current User
                                </Button>
                            ) : (
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => window.location.href = '/auth/login'}
                                >
                                    Go to Login
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => window.location.href = '/'}
                            >
                                Go to Home
                            </Button>
                        </div>
                    </Card>

                    {/* Current System Status */}
                    <Card className="p-6 md:col-span-2 lg:col-span-3">
                        <h3 className="text-lg font-semibold mb-4">System Status</h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                            <div>
                                <span className="text-gray-600">Current User:</span>
                                <div className="font-mono text-xs mt-1">
                                    {currentUser ? `${currentUser.address} (${currentUser.isOperator ? 'Operator' : 'User'})` : 'Not logged in'}
                                </div>
                            </div>
                            <div>
                                <span className="text-gray-600">Wallets:</span>
                                <div className="font-semibold mt-1">
                                    {LocalStorageService.getItem('wallets', []).length} registered
                                </div>
                            </div>
                            <div>
                                <span className="text-gray-600">Lotteries:</span>
                                <div className="font-semibold mt-1">
                                    {LocalStorageService.getItem('lotteries', []).length} active
                                </div>
                            </div>
                            <div>
                                <span className="text-gray-600">Tickets:</span>
                                <div className="font-semibold mt-1">
                                    {LocalStorageService.getItem('tickets', []).length} total
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Demo Instructions */}
                <Card className="p-6 mt-6">
                    <h3 className="text-lg font-semibold mb-4">Demo Instructions</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>1. Click "Create Demo Data" to set up the demo environment</p>
                        <p>2. Use "Quick Login" buttons to switch between accounts</p>
                        <p>3. Operator can create lotteries and draw winners</p>
                        <p>4. Users can buy tickets and claim prizes</p>
                        <p>5. Use time controls to fast-forward lottery timelines</p>
                    </div>
                </Card>
            </div>
        </div>
    );
}