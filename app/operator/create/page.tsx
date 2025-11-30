import React from 'react';
import { CreateLotteryForm } from '@/src/components/CreateLotteryForm';

const CreateLotteryPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Lottery</h1>
          <p className="text-gray-600 mt-2">
            Set up a new lottery event with custom parameters
          </p>
        </div>
        
        <CreateLotteryForm />
      </div>
    </div>
  );
};

export default CreateLotteryPage;