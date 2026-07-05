import { useNavigate } from "react-router";
import { useState, useEffect } from "react";

import '../styles/pages/settings.scss';

export default function SettingsPage() {

    const [isAutoStart, setIsAutoStart] = useState(false);
    
    useEffect(() => {
        if (window.electronAPI) {
            window.electronAPI.getAutostartSettings().then(setIsAutoStart);
        }
    }, []);

    const toggleAutoStart = async (enable) => {
        if (window.electronAPI) {
            const newState = await window.electronAPI.setAutostartSettings(enable);
            setIsAutoStart(newState);
        }
    };

    // console.log(
    //     '👋 React Component',
    // );

    const navigate = useNavigate();

    return (
        <div className="settings-page page p-4">

            <h1 className="text-2xl font-bold">Settings Page</h1>
            <p className="">The page that controls it all.</p>

            <div>API Test</div>

            <button
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
                style={{
                    marginBottom: '1rem'
                }}
                onClick={() => {
                    fetch('http://localhost:3000/api/test')
                        .then(response => response.json())
                        .then(data => {
                            alert(`API Response: ${JSON.stringify(data)}`);
                        })
                        .catch(error => {
                            alert(`API Error: ${error}`);
                        });
                }}
            >
                Test API
            </button>

            <button
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
                style={{
                    marginBottom: '1rem'
                }}
                onClick={() => {
                    fetch('http://localhost:3000/api/backup-test')
                        .then(response => response.json())
                        .then(data => {
                            alert(`API Response: ${JSON.stringify(data)}`);
                        })
                        .catch(error => {
                            alert(`API Error: ${error}`);
                        });
                }}
            >
                Test Folder
            </button>

            <div>Autostart Service</div>
            <div className="mb-2 text-sm text-gray-600">
                Current Status: {isAutoStart ? 'Enabled' : 'Disabled'}
            </div>

            <button
                className={`mt-4 px-4 py-2 text-white rounded mr-2 ${!isAutoStart ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600'}`}
                onClick={() => toggleAutoStart(false)}
                disabled={!isAutoStart}
            >
                Disable
            </button>
            <button
                className={`mt-4 px-4 py-2 text-white rounded ${isAutoStart ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'}`}
                onClick={() => toggleAutoStart(true)}
                disabled={isAutoStart}
            >
                Enable
            </button>

        </div>
    );
}