
import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './login';
import Home from './pages/Home';
import IDcart from './pages/IDcart';
import Profile from './pages/Profile';

const STORAGE_KEY = 'tunduk-user';

const DEFAULT_USER = {
  name: 'Акбар',
  surname: 'Крашов',
  phone: '',
  middleName: '',
  sex: 'Э / M',
  citizenship: '',
  ethnicity: '',
  birthDate: '',
  authority: 'СӨМ 211011',
  issueDate: '',
  personalNumber: '',
  documentNumber: '',
  expiryDate: '',
  address: '',
};

function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      return {
        ...DEFAULT_USER,
        ...saved,
      };
    }
  } catch {
    // Используем значения по умолчанию
  }

  return DEFAULT_USER;
}

function App() {
  const [user, setUser] = useState(loadUser);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Не удалось сохранить данные
    }
  }, [user]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/home" element={<Home user={user} />} />

        <Route
          path="/IDcart"
          element={<IDcart user={user} />}
        />

        <Route
          path="/profile"
          element={<Profile user={user} setUser={setUser} />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
