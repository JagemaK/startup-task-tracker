'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { Trash2, LogOut } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
  created_at: string;
  project_category: string;
  user_id: string;
}

interface TaskManagerProps {
  userId: string;
}

export default function TaskManager({ userId }: TaskManagerProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Work');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .insert({ 
          title: newTaskTitle.trim(), 
          is_completed: false, 
          user_id: userId,
          project_category: newTaskCategory
        });

      if (error) throw error;
      setNewTaskTitle('');
      fetchTasks();
    } catch (error) {
      console.error('Error adding task:', error);
    }
  }

  async function toggleTaskCompletion(task: Task) {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ is_completed: !task.is_completed })
        .eq('id', task.id);

      if (error) throw error;
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  }

  async function deleteTask(taskId: number) {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  }

  async function handleLogout() {
    try {
      await supabase.auth.signOut();
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  }

  function getCategoryColor(category: string) {
    switch (category.toLowerCase()) {
      case 'work':
        return 'bg-blue-600 text-white';
      case 'personal':
        return 'bg-purple-600 text-white';
      case 'urgent':
        return 'bg-red-600 text-white';
      case 'meeting':
        return 'bg-green-600 text-white';
      case 'planning':
        return 'bg-amber-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-end mb-6">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-400 rounded-xl text-gray-900 font-semibold hover:bg-gray-50 hover:border-gray-500 transition-all shadow-md"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Task Tracker
          </h1>
          <p className="mt-3 text-lg text-gray-700">Stay organized and productive</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-300 p-8 mb-6">
          <form onSubmit={addTask} className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 px-5 py-4 text-base text-gray-900 border-2 border-gray-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all placeholder-gray-500"
              />
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                className="px-5 py-4 text-base text-gray-900 border-2 border-gray-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-600 transition-all bg-white"
              >
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Urgent">Urgent</option>
                <option value="Meeting">Meeting</option>
                <option value="Planning">Planning</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={!newTaskTitle.trim()}
              className="w-full px-8 py-4 bg-blue-700 text-white font-semibold text-lg rounded-xl hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              Add Task
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-300 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-700 text-lg font-semibold">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-700 text-lg font-medium">No tasks yet. Add your first task above!</p>
            </div>
          ) : (
            <div className="divide-y-2 divide-gray-200">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-4 p-6 hover:bg-gray-50 transition-colors"
                >
                  <button
                    onClick={() => toggleTaskCompletion(task)}
                    className={`flex-shrink-0 w-8 h-8 rounded-full border-3 flex items-center justify-center transition-colors ${
                      task.is_completed
                        ? 'bg-green-600 border-green-600 text-white'
                        : 'border-gray-400 hover:border-blue-600'
                    }`}
                  >
                    {task.is_completed && (
                      <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                  <div className="flex-1">
                    <span
                      className={`text-lg text-gray-900 ${
                        task.is_completed ? 'line-through text-gray-500' : ''
                      } font-medium`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <span
                    className={`px-4 py-2 text-sm font-bold rounded-full ${getCategoryColor(task.project_category)}`}
                  >
                    {task.project_category}
                  </span>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="flex-shrink-0 p-3 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-6 h-6" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
