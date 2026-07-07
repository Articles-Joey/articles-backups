import { Link, useLocation, useNavigate } from "react-router";

import classNames from "classnames";

import { Box } from "@mui/material";

import BedtimeIcon from '@mui/icons-material/Bedtime';
import SunnyIcon from '@mui/icons-material/Sunny';

import '@/styles/components/navbar.scss';

import logo from '../../logo-small.png';

import { useSiteStore } from "../stores/useSiteStore";

export default function Navbar() {

    const darkMode = useSiteStore((state) => state.darkMode);
    const toggleDarkMode = useSiteStore((state) => state.toggleDarkMode);

    const navigate = useNavigate();
    const location = useLocation();
    const pathname = location.pathname;

    return (
        <nav className="nav mb-4">

            <div
                className="brand"
                onClick={(e) => {
                    e.preventDefault();
                    navigate('/');
                }}
                style={{ cursor: 'pointer' }}
            >
                <img src={logo} alt="Logo" style={{ height: 50, marginRight: 8, verticalAlign: 'middle' }} />
                Backups | Articles Media
            </div>

            <Box
                onClick={() => {
                    toggleDarkMode()
                }}
                sx={{
                    cursor: 'pointer',
                    position: 'absolute',
                    left: '50%',
                    // top: 0
                }}
            >
                {darkMode ? <BedtimeIcon sx={{ color: 'white' }} /> : <SunnyIcon sx={{ color: 'white' }} />}
            </Box>

            <div 
                className={`links`}
            >

                {[
                    {
                        name: 'Status',
                        url: '/'
                    },
                    {
                        name: 'Schedule',
                        url: '/schedule'
                    },
                    {
                        name: 'Backups',
                        url: '/backups'
                    },
                    {
                        name: 'Settings',
                        url: '/settings'
                    }
                ].map(obj => {
                    return (
                        <Link
                            key={obj.name}
                            className={
                                classNames(
                                    `link`,
                                    {
                                        "active": pathname == obj.url
                                    }
                                )
                            }
                            to={obj.url}
                        >
                            {obj.name}
                        </Link>
                    )
                })}

            </div>

            {/* <div>

                {location.pathname !== '/settings' && <a
                    href="/"
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('/settings');
                    }}
                >
                    <i className="fas fa-cog"></i>
                </a>}


                {location.pathname !== '/' && <a
                    href="/"
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('/');
                    }}
                >
                    <i className="fas fa-home"></i>
                </a>}

            </div> */}

        </nav>
    );
}