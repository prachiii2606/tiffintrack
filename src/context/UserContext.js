import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = (role, data) => {
    const name = data.name || (role === 'vendor' ? 'Vendor User' : 'Student User');
    setUser({
      role,
      name,
      email: data.email || '',
      college: data.college || '',
      businessName: data.businessName || name,
      avatar: name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
    });
  };

  const logout = () => setUser(null);

  const updateUser = (data) => setUser(u => ({ ...u, ...data }));

  return (
    <UserContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}