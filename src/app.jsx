// import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router';

import HomePage from './pages/Landing/page.jsx';
import FirstPage from './pages/page.jsx';
import SecondPage from './pages/SecondPage';
import SettingsPage from './pages/Settings/page.jsx';
import SchedulePage from './pages/SchedulePage';
import BackupsPage from './pages/Backups/page.jsx';

import './styles/app.scss';

import Navbar from './components/layout/Navbar.jsx';
import TermsOfUse from './components/layout/TermsOfUse.jsx';
import DarkModeHandler from './components/layout/DarkModeHandler.jsx';
import { createTheme, ThemeProvider } from '@mui/material';
import { useSiteStore } from './components/stores/useSiteStore.js';

import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// const container = document.getElementById('root');
// const root = createRoot(container);
const root = createRoot(document.body);

root.render(<App />);

export default function App() {

    const darkMode = useSiteStore((state) => state.darkMode);

    const theme = createTheme({
        palette: {
            primary: {
                main: '#f9edcd', // Replace with your custom primary color
            },
            mode: 'dark',
            color: '#fff',
            // primary: {
            //     main: '#90caf9',
            // },
            background: {
                default: '#121212',
                paper: '#1e1e1e',
            },
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: {
                        '&.Mui-disabled': {
                            backgroundColor: 'rgb(58 58 58 / 42%)', // Set your disabled background color
                            color: '#666666',           // Optional: change disabled text color
                        },
                    },
                },
            },
        },
    });

    const lightTheme = createTheme({
        palette: {
            primary: {
                main: '#000', // Replace with your custom primary color
            },
            mode: 'light',
            color: '#000',
            // primary: {
            //     main: '#90caf9',
            // },
            background: {
                default: '#fff',
                paper: '#f2f2f2',
            },
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: {
                        '&.Mui-disabled': {
                            backgroundColor: 'rgb(58 58 58 / 42%)', // Set your disabled background color
                            color: '#666666',           // Optional: change disabled text color
                        },
                    },
                },
            },
        },
    });

    return (
        <ThemeProvider
            theme={darkMode ? theme : lightTheme}
        >
            <LocalizationProvider dateAdapter={AdapterDateFns}>
                <div className="p-4">

                    <HashRouter>

                        <Navbar />

                        <TermsOfUse />

                        <DarkModeHandler />

                        <Routes>
                            <Route
                                path="/" exact
                                element={<HomePage />}
                            />
                            <Route
                                path="/firstPage"
                                element={<FirstPage />}
                            />
                            <Route
                                path="/secondPage"
                                element={<SecondPage />}
                            />
                            <Route
                                path="/backups"
                                element={<BackupsPage />}
                            />
                            <Route
                                path="/settings"
                                element={<SettingsPage />}
                            />
                            <Route
                                path="/schedule"
                                element={<SchedulePage />}
                            />
                        </Routes>

                    </HashRouter>

                </div>
            </LocalizationProvider>
        </ThemeProvider>
    );
}

