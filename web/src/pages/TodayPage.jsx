import React, {useState, useEffect} from 'react'
import * as api from '../services/api'
import * as db from '../services/indexedDb'

export default function TodayPage({user, household}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (!household) return;
      setLoading(true);
      try {
        const t = await api.fetchTasks(household.id);
        setTasks(t || []);
      } catch(e) {
        console.error(e);
      }
      setLoading(false);
    }
    load();
  }, [household]);

  const upcoming = tasks.filter(t => !t.completed).sort((a, b) => {
    const daysA = a.due_date ? Math.ceil((new Date(a.due_date) - new Date()) / (1000*60*60*24)) : Infinity;
    const daysB = b.due_date ? Math.ceil((new Date(b.due_date) - new Date()) / (1000*60*60*24)) : Infinity;
    return daysA - daysB;
  });

  const overdue = upcoming.filter(t => {
    const days = t.due_date ? Math.ceil((new Date(t.due_date) - new Date()) / (1000*60*60*24)) : Infinity;
    return days < 0;
  });

  const dueToday = upcoming.filter(t => {
    const days = t.due_date ? Math.ceil((new Date(t.due_date) - new Date()) / (1000*60*60*24)) : Infinity;
    return days === 0;
  });

  const dueThisWeek = upcoming.filter(t => {
    const days = t.due_date ? Math.ceil((new Date(t.due_date) - new Date()) / (1000*60*60*24)) : Infinity;
    return days > 0 && days <= 7;
  });

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">What to do today?</h2>

      {!household && (
        <div className="p-4 bg-blue-100 text-blue-800 rounded text-center">
          <p className="font-semibold">No household selected</p>
          <p className="text-sm">Go to Settings to create or join a household</p>
        </div>
      )}

      {household && (
        <>
          {overdue.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-red-600 mb-2">⚠ Overdue ({overdue.length})</h3>
              <div className="space-y-2">
                {overdue.map(t => (
                  <TaskCard key={t.id} task={t} overdue={true} />
                ))}
              </div>
            </div>
          )}

          {dueToday.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-orange-600 mb-2">⏰ Due Today ({dueToday.length})</h3>
              <div className="space-y-2">
                {dueToday.map(t => (
                  <TaskCard key={t.id} task={t} />
                ))}
              </div>
            </div>
          )}

          {dueThisWeek.length > 0 && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-blue-600 mb-2">📅 This Week ({dueThisWeek.length})</h3>
              <div className="space-y-2">
                {dueThisWeek.map(t => (
                  <TaskCard key={t.id} task={t} />
                ))}
              </div>
            </div>
          )}

          {upcoming.length === 0 && (
            <div className="p-4 bg-green-100 text-green-800 rounded text-center">
              <p className="text-lg font-semibold">✅ All caught up!</p>
              <p className="text-sm">Upload documents or add tasks to get started</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TaskCard({task, overdue}) {
  const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date';
  const priority = task.priority_score || 0;
  let priorityColor = 'gray';
  if (priority > 80) priorityColor = 'red';
  else if (priority > 50) priorityColor = 'orange';
  else if (priority > 20) priorityColor = 'blue';

  return (
    <div className={`p-3 rounded-lg border-l-4 border-${priorityColor}-500 bg-white shadow-sm`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h4 className="font-semibold text-lg">{task.title}</h4>
          {task.description && <p className="text-sm text-gray-600">{task.description}</p>}
          <p className="text-xs text-gray-500 mt-1">Due: {dueDate}</p>
        </div>
        {task.amount && <div className="text-sm font-semibold text-gray-700">${task.amount}</div>}
      </div>
    </div>
  );
}
