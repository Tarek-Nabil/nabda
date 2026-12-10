// Nabda Global Application Context (React JavaScript Only)
import React, { createContext, useContext, useState, useEffect } from "react";
import { apiService } from "../services/api";
import { subscribeDataChange } from "../services/storage";

const NabdaContext = createContext(null);

export function NabdaProvider({ children }) {
  const [requests, setRequests] = useState([]);
  const [bookingsModalOpen, setBookingsModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [globalToast, setGlobalToast] = useState(null);

  const refreshRequests = async () => {
    try {
      const data = await apiService.getAllRequests();
      setRequests(data);
    } catch {}
  };

  useEffect(() => {
    refreshRequests();
    const unsub = subscribeDataChange(() => {
      refreshRequests();
    });
    return unsub;
  }, []);

  const showToast = (message, type = "success", sms = null) => {
    setGlobalToast({ message, type, sms });
    setTimeout(() => {
      setGlobalToast((prev) => (prev?.message === message ? null : prev));
    }, 6000);
  };

  return (
    <NabdaContext.Provider
      value={{
        requests,
        refreshRequests,
        bookingsModalOpen,
        setBookingsModalOpen,
        profileModalOpen,
        setProfileModalOpen,
        globalToast,
        setGlobalToast,
        showToast,
      }}
    >
      {children}
    </NabdaContext.Provider>
  );
}

export function useNabda() {
  const context = useContext(NabdaContext);
  if (!context) throw new Error("useNabda must be used within a NabdaProvider");
  return context;
}
