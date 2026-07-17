import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import TabButton from "./components/TabButton";
import AutomaticTab from "./components/AutomaticTab";
import ManualTab from "./components/ManualTab";
import Login from "./components/Login";
import Register from "./components/Register";
import { LanguageProvider, useLanguage } from "./contexts/LanguageContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { API_BASE_URL } from "./utils/api";

function AppContent() {
  const [activeTab, setActiveTab] = useState("auto");
  const { t } = useLanguage();

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState("login"); // "login" or "register"

  // Mock states for header badge
  const [isConnected, setIsConnected] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setIsAuthenticated(true);
      } catch (e) {
        localStorage.removeItem("currentUser");
      }
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem("currentUser", JSON.stringify(userData));
  };

  const handleRegisterSuccess = () => {
    setAuthView("login");
  };

  const handleLogout = async () => {
    try {
      const token = currentUser?.token;
      if (token) {
        await fetch(`${API_BASE_URL}/api/auth/logout/`, {
          method: "POST",
          headers: { Authorization: `Token ${token}` },
        });
      }
    } catch {
      // Client logout still proceeds if API is unreachable
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
  };

  // Show Login or Register if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-dvh bg-slpa-bg dark:bg-slpa-text transition-colors duration-200">
        {authView === "login" ? (
          <Login
            onSwitchToRegister={() => setAuthView("register")}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : (
          <Register
            onSwitchToLogin={() => setAuthView("login")}
            onRegisterSuccess={handleRegisterSuccess}
          />
        )}
        <ToastContainer
          position="top-right"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
        />
      </div>
    );
  }

  // Main authenticated app
  return (
    <div className="flex min-h-dvh flex-col bg-slpa-bg text-slpa-text dark:bg-slpa-text dark:text-slpa-bg transition-colors duration-200">
      <Header
        isConnected={isConnected}
        isDetecting={isDetecting}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Tabs */}
      <div className="mx-auto w-full max-w-[95%] px-3 pt-4 sm:px-6 sm:pt-6">
        <div className="grid w-full grid-cols-2 rounded-md border bg-white p-1 dark:bg-slpa-text dark:border-slpa-border transition-colors duration-200 sm:inline-flex sm:w-auto">
          <TabButton
            active={activeTab === "auto"}
            onClick={() => setActiveTab("auto")}
          >
            {t("automaticTab")}
          </TabButton>
          <TabButton
            active={activeTab === "manual"}
            onClick={() => setActiveTab("manual")}
          >
            {t("manualTab")}
          </TabButton>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[95%] flex-1 px-3 py-4 sm:px-6 sm:py-6">
        {activeTab === "auto" ? (
          <AutomaticTab
            isConnected={isConnected}
            setIsConnected={setIsConnected}
            isDetecting={isDetecting}
            setIsDetecting={setIsDetecting}
          />
        ) : (
          <ManualTab />
        )}
      </main>

      <Footer />
      <ToastContainer
        position="top-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
