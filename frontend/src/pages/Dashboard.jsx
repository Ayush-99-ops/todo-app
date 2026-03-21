import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Trash2, CheckCircle, Circle, LogOut, Plus } from 'lucide-react';

const Dashboard = ({ setAuth }) => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');

  const getTasks = async () => {
    try {
      const res = await axios.get('/api/tasks', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
      if(err.response?.status === 401 || err.response?.status === 403) logout();
    }
  };

  useEffect(() => {
    getTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if(!newTask.trim()) return;
    try {
      const res = await axios.post('/api/tasks', { title: newTask, completed: false }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks([res.data, ...tasks]);
      setNewTask('');
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTask = async (id) => {
    try {
      const res = await axios.put(`/api/tasks/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks(tasks.map(t => t.id === id ? res.data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setAuth(false);
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = tasks.length - completedCount;
  
  const pieData = [
    { name: 'Completed', value: completedCount },
    { name: 'Pending', value: pendingCount }
  ];
  const COLORS = ['#10B981', '#F59E0B'];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white shadow border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold flex items-center text-indigo-600 gap-2">
              <CheckCircle /> Todo App
            </h1>
            <button onClick={logout} className="flex items-center text-gray-600 hover:text-red-500 font-medium transition-colors">
              <LogOut className="h-5 w-5 mr-1" /> Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={addTask} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center">
              <input
                type="text"
                className="flex-1 rounded-lg border-gray-200 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-3 px-4 border text-lg"
                placeholder="What needs to be done?"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
              />
              <button type="submit" className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 flex items-center font-medium transition-all shadow-md active:scale-95">
                <Plus className="h-5 w-5 mr-2" /> Add
              </button>
            </form>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <ul className="divide-y divide-gray-100">
                {tasks.length === 0 && (
                  <li className="p-8 text-center text-gray-500 flex flex-col items-center">
                    <CheckCircle className="h-12 w-12 text-gray-300 mb-2" />
                    <p>No tasks yet. Add one above to get started!</p>
                  </li>
                )}
                {tasks.map(task => (
                  <li key={task.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                    <div className="flex items-center gap-4">
                      <button onClick={() => toggleTask(task.id)} className={`transition-all active:scale-90 ${task.completed ? 'text-green-500' : 'text-gray-300 hover:text-indigo-500'}`}>
                        {task.completed ? <CheckCircle className="h-7 w-7" /> : <Circle className="h-7 w-7" />}
                      </button>
                      <span className={`text-lg transition-all ${task.completed ? 'text-gray-400 line-through' : 'text-gray-800 font-medium'}`}>
                        {task.title}
                      </span>
                    </div>
                    <button onClick={() => deleteTask(task.id)} className="text-gray-300 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all p-2 rounded-full hover:bg-red-50">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              Task Overview
            </h2>
            <div className="h-64 w-full" style={{ minWidth: 0, minHeight: 0 }}>
              {tasks.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={800}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  Add tasks to see chart
                </div>
              )}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 text-center">
              <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                <p className="text-sm text-green-600 font-semibold mb-1 uppercase tracking-wider">Completed</p>
                <p className="text-3xl font-bold text-green-700">{completedCount}</p>
              </div>
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                <p className="text-sm text-amber-600 font-semibold mb-1 uppercase tracking-wider">Pending</p>
                <p className="text-3xl font-bold text-amber-700">{pendingCount}</p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Dashboard;
