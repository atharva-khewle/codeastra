import React from 'react';
import { motion } from 'framer-motion';

const ActivityCalendar = ({ data }) => {
  // Generate days for the current month
  const getDaysInMonth = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  };

  const days = getDaysInMonth();
  const currentDay = new Date().getDate();

  // Get day name (Mon, Tue, etc.) for a given day number
  const getDayName = (day) => {
    const date = new Date();
    date.setDate(day);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Get activity level for a given day (0-3)
  const getActivityLevel = (day) => {
    const activityData = data?.find(d => d.day === day);
    return activityData ? activityData.level : 0;
  };

  // Get color based on activity level
  const getActivityColor = (level) => {
    switch (level) {
      case 0: return 'bg-secondary-100';
      case 1: return 'bg-primary-200';
      case 2: return 'bg-primary-400';
      case 3: return 'bg-primary-600';
      default: return 'bg-secondary-100';
    }
  };

  return (
    <motion.div 
      className="bg-white rounded-lg p-6 shadow-md border border-secondary-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-secondary-800">Activity Calendar</h2>
        <div className="flex space-x-2">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-sm bg-secondary-100 mr-1"></div>
            <span className="text-xs text-secondary-600">None</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-sm bg-primary-200 mr-1"></div>
            <span className="text-xs text-secondary-600">Low</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-sm bg-primary-400 mr-1"></div>
            <span className="text-xs text-secondary-600">Medium</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-sm bg-primary-600 mr-1"></div>
            <span className="text-xs text-secondary-600">High</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-max">
          <div className="grid grid-cols-7 gap-2 mb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
              <div key={i} className="text-xs text-center text-secondary-500 font-medium">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => (
              <motion.div 
                key={day}
                className={`
                  aspect-square flex items-center justify-center rounded-md cursor-pointer
                  ${getActivityColor(getActivityLevel(day))}
                  ${currentDay === day ? 'ring-2 ring-primary-500' : ''}
                `}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className={`text-xs font-medium ${currentDay === day ? 'text-primary-800' : 'text-secondary-700'}`}>
                  {day}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-secondary-200">
        <h3 className="text-sm font-medium text-secondary-800 mb-2">Recent Activity</h3>
        <div className="space-y-2">
          {[
            { day: currentDay - 1, action: 'Applied to Google Summer Internship' },
            { day: currentDay - 2, action: 'Updated resume and cover letter' },
            { day: currentDay - 4, action: 'Completed Microsoft coding assessment' }
          ].map((activity, i) => (
            <div key={i} className="flex items-start">
              <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 mr-2"></div>
              <div>
                <p className="text-sm text-secondary-800">{activity.action}</p>
                <p className="text-xs text-secondary-500">{new Date().getMonth() + 1}/{activity.day}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default ActivityCalendar;
