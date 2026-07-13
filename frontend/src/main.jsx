import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, App as AntApp, theme as antdTheme } from 'antd';
import frFR from 'antd/locale/fr_FR';
import 'antd/dist/reset.css';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import './index.css';

dayjs.locale('fr');

// Palette de marque EPCCI (alignee sur tailwind.config.cjs)
const BRAND = '#8a1c30';
const BRAND_LIGHT = '#e06b84';

// Theme sombre unique de l'espace d'administration
const theme = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: BRAND,
    colorInfo: BRAND,
    colorLink: BRAND_LIGHT,
    borderRadius: 10,
    fontFamily: "'Inter', 'Segoe UI', Roboto, Arial, sans-serif",
    fontSize: 14,
    colorBgLayout: '#0a0b0f',
    colorBgContainer: '#14151d',
    colorBgElevated: '#1d1f28',
    colorBorder: '#282a34',
    colorBorderSecondary: '#20222c',
  },
  components: {
    Card: { borderRadiusLG: 20 },
    Button: { controlHeight: 40, fontWeight: 600, primaryShadow: '0 8px 20px -6px rgba(138,28,48,0.6)' },
    Table: {
      headerBg: '#1d1f28',
      headerColor: '#c9cad4',
      borderColor: '#262832',
      rowHoverBg: '#1d1f28',
      headerBorderRadius: 14,
    },
    Segmented: { itemSelectedBg: BRAND, itemSelectedColor: '#ffffff' },
    Steps: { colorPrimary: BRAND },
    Modal: { borderRadiusLG: 20 },
    Input: { borderRadius: 10 },
    Select: { borderRadius: 10 },
    Tag: { borderRadiusSM: 8 },
  },
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ConfigProvider locale={frFR} theme={theme}>
        <AntApp>
          <BrowserRouter>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </ThemeProvider>
  </React.StrictMode>
);
