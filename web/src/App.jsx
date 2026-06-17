import React, {useState, useEffect} from 'react'
import * as api from './services/api'
import * as db from './services/indexedDb'
import LoginPage from './pages/LoginPage'
import HouseholdPage from './pages/HouseholdPage'
import TodayPage from './pages/TodayPage'
import UploadPage from './pages/UploadPage'
import SettingsPage from './pages/SettingsPage'

function BigButton({children, onClick, variant='primary'}){
  const classes = {
    primary: 'w-full py-4 px-3 bg-blue-600 text-white text-lg rounded-lg font-semibold',
    secondary: 'w-full py-3 px-3 bg-gray-300 text-gray-800 text-base rounded-lg',
    danger: 'w-full py-3 px-3 bg-red-600 text-white text-base rounded-lg'
  }
  return <button onClick={onClick} className={classes[variant] || classes.primary}>{children}</button>
}

function NavBar({user, onLogout}){
  return (
    <div className="bg-gray-900 text-white p-3 mb-4 flex justify-between items-center">
      <h1 className="text-xl font-bold">Life Admin</h1>
      {user && <button onClick={onLogout} className="text-sm bg-red-600 px-3 py-1 rounded">Log out</button>}
    </div>
  )
}

export default function App(){
  const [user, setUser] = useState(null);
  const [currentHousehold, setCurrentHousehold] = useState(null);
  const [view, setView] = useState('today');
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(()=>{
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const init = async ()=>{
      const token = localStorage.getItem('token');
      if(token) {
        try {
          const stored = await db.getUser(1);
          if(stored) {
            setUser(stored);
            const households = await db.listHouseholds();
            if(households.length > 0) setCurrentHousehold(households[0]);
            if(navigator.onLine) {
              api.syncQueue().catch(console.error);
            }
          }
        } catch(e) {
          console.error(e);
        }
      }
      setLoading(false);
    };
    init();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if(loading) return <div className="p-4 text-center">Loading...</div>;

  if(!user) {
    return <LoginPage onLogin={(u)=>{ setUser(u); setView('today'); }} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar user={user} onLogout={()=>{ localStorage.removeItem('token'); setUser(null); setCurrentHousehold(null); setView('today'); }} />
      <div className={`max-w-md mx-auto p-4 ${!isOnline ? 'border-t-4 border-yellow-500' : ''}`}>
        {!isOnline && <div className="mb-3 p-2 bg-yellow-100 text-yellow-800 rounded text-sm">⚠ Offline mode - changes will sync later</div>}
        
        <nav className="grid grid-cols-3 gap-2 mb-4">
          <button onClick={()=>setView('today')} className={`py-3 rounded font-semibold ${view==='today'?'bg-blue-600 text-white':'bg-gray-200'}`}>Today</button>
          <button onClick={()=>setView('upload')} className={`py-3 rounded font-semibold ${view==='upload'?'bg-blue-600 text-white':'bg-gray-200'}`}>Upload</button>
          <button onClick={()=>setView('settings')} className={`py-3 rounded font-semibold ${view==='settings'?'bg-blue-600 text-white':'bg-gray-200'}`}>Settings</button>
        </nav>

        {view==='today' && <TodayPage user={user} household={currentHousehold} onSelectHousehold={setCurrentHousehold} />}
        {view==='upload' && <UploadPage user={user} household={currentHousehold} />}
        {view==='settings' && <SettingsPage user={user} households={currentHousehold ? [currentHousehold] : []} onHouseholdCreate={(h)=>{ setCurrentHousehold(h); setView('today'); }} />}
      </div>
    </div>
  );
}

export { BigButton };
