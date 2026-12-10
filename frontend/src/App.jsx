// Nabda React Multi-Role Application (JavaScript Only)
import React from "react";
import { BrowserRouter } from "react-router-dom";
import { PlatformProvider } from "./context/PlatformContext";
import { AuthProvider } from "./context/AuthContext";
import { NabdaProvider } from "./context/NabdaContext";
import { AppRoutes } from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <PlatformProvider>
        <AuthProvider>
          <NabdaProvider>
            <AppRoutes />
          </NabdaProvider>
        </AuthProvider>
      </PlatformProvider>
    </BrowserRouter>
  );
}
