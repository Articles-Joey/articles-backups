// import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router';

import HomePage from './pages/HomePage';
import FirstPage from './pages/FirstPage';
import SecondPage from './pages/SecondPage';
import SettingsPage from './pages/SettingsPage';

import './styles/app.scss';
import Navbar from './components/Navbar';

// const container = document.getElementById('root');
// const root = createRoot(container);
const root = createRoot(document.body);

root.render(<App />);

export default function App() {

    // const navigate = useNavigate();

    // console.log(
    //     '👋 React Component',
    // );

    return (
        <div className="p-4">

            <HashRouter>

                <Navbar />

                <Routes>
                    <Route path="/" exact element={<HomePage />} />
                    <Route path="/firstPage" element={<FirstPage />} />
                    <Route path="/secondPage" element={<SecondPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                </Routes>

            </HashRouter>

        </div>
    );
}

