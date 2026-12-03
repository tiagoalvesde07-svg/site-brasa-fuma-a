import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppSplashScreen } from './components/AppSplashScreen';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { CartProvider } from './context/CartContext';
import { StoreProvider } from './context/StoreContext';
import { HomePage } from './pages/HomePage';
import { InstallAppPage } from './pages/InstallAppPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <CartProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/instalar-app" element={<InstallAppPage />} />
            <Route path="/admin" element={<AdminLoginPage />} />
            <Route path="/admin/painel" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AppSplashScreen />
          <PwaInstallBanner />
        </CartProvider>
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
