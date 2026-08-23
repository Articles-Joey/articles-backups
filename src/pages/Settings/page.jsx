import { useNavigate } from "react-router";
import { useState, useEffect } from "react";

import useAwsVersion from "@/components/hooks/useAwsVersion";
import { useSiteStore } from "@/components/stores/useSiteStore";

import '@/styles/pages/settings.scss';
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Box, TextField } from "@mui/material";

import { useInstallLocation } from "@/components/hooks/useInstallLocation";
import { useDocumentsLocation } from "@/components/hooks/useDocumentsLocation";

export default function SettingsPage() {

    const [isAutoStart, setIsAutoStart] = useState(false);

    const brandingDisabled = useSiteStore((state) => state.brandingDisabled);
    const toggleBranding = useSiteStore((state) => state.toggleBranding);
    const awsUploadLocation = useSiteStore((state) => state.awsUploadLocation);
    const setAwsUploadLocation = useSiteStore((state) => state.setAwsUploadLocation);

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

    const [tab, setTab] = useState(0);
    const tabList = [
        { label: "General" },
        { label: "Locations" },
        { label: "Cloud Providers" },
        { label: "About" },
    ];
    useEffect(() => {
        if (!tab) {
            setTab("General");
        }
    }, [tab]);

    const navigate = useNavigate();

    const {
        version: awsVersion,
        isLoading: awsVersionLoading
    } = useAwsVersion();

    const {
        data: documentsLocation
    } = useDocumentsLocation();

    const {
        data: installLocation,
    } = useInstallLocation();

    // Example: add more provider connection logic as needed
    const cloudProviders = [
        { name: 'Articles Media: FS', connected: false },
        { name: 'AWS: S3', connected: awsVersion },
        { name: 'Cloudflare: R2', connected: false },
    ];

    return (
        <div className="page settings-page">

            <div className="sidebar">

                <h1 className="text-2xl font-bold">
                    Settings
                </h1>

                <div className="tab-list">
                    {tabList.map((item, index) => (
                        <Button
                            key={index}
                            className={`tab-item ${tab === item.label ? 'active' : ''}`}
                            onClick={() => setTab(item.label)}
                        >
                            {item.label}
                        </Button>
                    ))}
                </div>

            </div>

            <div className="content">

                {tab === "General" &&
                    <div>

                        <div
                            style={{
                                marginBottom: '2rem'
                            }}
                        >

                            <div>API Test</div>

                            <Button
                                className=""
                                variant="outlined"
                                size="small"
                                onClick={() => {
                                    fetch('/api/test')
                                        .then(response => response.json())
                                        .then(data => {
                                            alert(`API Response: ${JSON.stringify(data)}`);
                                        })
                                        .catch(error => {
                                            alert(`API Error: ${error}`);
                                        });
                                }}
                            >
                                Test Express API
                            </Button>

                            <Button
                                className=""
                                variant="outlined"
                                size="small"
                                onClick={async () => {
                                    const data = await window.electronAPI.fetchSystemData("optional_request_payload");
                                    console.log(
                                        "System Data from Electron:",
                                        JSON.parse(data)
                                    );
                                }}
                            >
                                Test Electron API
                            </Button>

                            <Button
                                className=""
                                variant="outlined"
                                size="small"
                                onClick={() => {
                                    fetch('/api/backup-test')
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
                            </Button>

                        </div>

                        <div
                            style={{
                                marginBottom: '2rem'
                            }}
                        >
                            <div>Autostart Service</div>
                            <div className="mb-2 text-sm text-gray-600">
                                Current Status: {isAutoStart ? 'Enabled' : 'Disabled'}
                            </div>

                            <Button
                                className={`mt-4 px-4 py-2 text-white rounded mr-2 ${!isAutoStart ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600'}`}
                                onClick={() => toggleAutoStart(false)}
                                disabled={!isAutoStart}
                                variant="outlined"
                                size="small"
                            >
                                Disable
                            </Button>
                            <Button
                                className={`mt-4 px-4 py-2 text-white rounded ${isAutoStart ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'}`}
                                onClick={() => toggleAutoStart(true)}
                                disabled={isAutoStart}
                                variant="outlined"
                                size="small"
                            >
                                Enable
                            </Button>
                        </div>

                        <div className="">
                            <div>Disable Branding</div>
                            <div className="mb-2 text-sm text-gray-600">
                                Current Status: {brandingDisabled ? 'Enabled' : 'Disabled'}
                            </div>

                            <Button
                                className={``}
                                onClick={() => {
                                    toggleBranding(false)
                                }}
                                variant="outlined"
                                size="small"
                            // disabled={!brandingDisabled}
                            >
                                Toggle Branding
                            </Button>
                            {/* <Button
                                className={`mt-4 px-4 py-2 text-white rounded ${brandingDisabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'}`}
                                onClick={() => {
                                    toggleBranding(true)
                                }}
                                variant="outlined"
                                size="small"
                            // disabled={isBrandingDisabled}
                            >
                                Enable
                            </Button> */}
                        </div>

                    </div>
                }

                {tab === "Locations" &&
                    <div>

                        <div className="mb-4">
                            <h2 className="text-xl font-bold mb-2">Locations</h2>
                            <p className="text-gray-700">
                                Locations setup to save backups and templates. You can change these locations to your preferred directories.
                            </p>
                        </div>

                        <hr
                            style={{
                                marginBottom: "1rem"
                            }}
                        />

                        <div className="mb-4">

                            <div style={{
                                marginBottom: "1rem"
                            }}>
                                Install Location: {installLocation}
                            </div>

                            <div>
                                Default Location: {documentsLocation}
                            </div>

                        </div>
                    </div>
                }

                {tab === "Cloud Providers" &&
                    <>
                        <Typography sx={{ mb: 2 }}>Supported Cloud Backup Providers</Typography>
                        <div>
                            {cloudProviders.map(provider_obj => (
                                <Box key={provider_obj.name} sx={{ mb: 1 }}>
                                    <Typography sx={{ mb: 0 }}>{provider_obj.name}</Typography>
                                    <Typography sx={{ mb: 0, fontSize: '0.7rem', color: provider_obj.connected ? 'success.main' : 'error.main' }}>
                                        {provider_obj.connected ? 'Connected' : 'Not connected'}
                                    </Typography>
                                    <Button variant="contained" size="small" color="primary" onClick={() => { }} sx={{ mb: 2 }} disabled={provider_obj.connected}>
                                        {provider_obj.connected ? 'Connected' : 'Connect'}
                                    </Button>
                                    {provider_obj.name === 'AWS: S3' && (
                                        <>
                                            <Typography sx={{ mb: 0, fontSize: '0.7rem', color: provider_obj.connected ? 'success.main' : 'error.main' }}>
                                                {awsVersion}
                                            </Typography>
                                            <Box sx={{ mt: 1 }}>
                                                <TextField label="AWS Upload Location (S3 URI)" size="small" fullWidth value={awsUploadLocation} onChange={e => setAwsUploadLocation(e.target.value)} sx={{ mb: 1 }} />
                                            </Box>
                                        </>
                                    )}
                                </Box>
                            ))}
                        </div>
                    </>
                }

                {tab === "About" &&
                    <div>
                        <div className="mb-4">
                            <h2 className="text-xl font-bold mb-2">About This Application</h2>
                            <p className="text-gray-700">
                                This application is designed to manage backups and templates efficiently. It provides a user-friendly interface for configuring settings, managing storage locations, and integrating with cloud providers.
                            </p>
                        </div>

                        <div className="mb-4">
                            <h2 className="text-xl font-bold mb-2">Credits</h2>
                            <p className="text-gray-700" style={{ marginBottom: '0rem' }}>
                                Developed by Articles Joey.
                            </p>
                            <p className="text-gray-700">
                                Published by Articles Media.
                            </p>
                            <a
                                href="https://github.com/Articles-Joey/articles-backups"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Button
                                    variant="outlined"
                                    sx={{ m: 1, mt: 0 }}
                                >
                                    Visit GitHub Repo
                                </Button>
                            </a>
                            <a
                                href={`https://articles.media?utm_source=articles-backups&utm_medium=about_page`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Button
                                    variant="outlined"
                                    sx={{ m: 1, mt: 0 }}
                                >
                                    Visit Articles Media
                                </Button>
                            </a>
                        </div>
                    </div>
                }

            </div>

        </div>
    );
}