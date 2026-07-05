import { useNavigate } from "react-router";

import ScheduleSwitch from "@/components/ScheduleSwitch";
import StatsGrid from "@/components/StatsGrid";

export default function HomePage() {

    console.log(
        '👋 React Component',
    );

    const navigate = useNavigate();

    return (
        <div className="page home-page p-4">

            <h1 className="text-2xl font-bold">Welcome Home!</h1>
            <p className="">The page that holds it all.</p>

            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                <a
                    href=""
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('/firstPage');
                    }}
                >
                    First Page
                </a>
                <a
                    href=""
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('/secondPage');
                    }}
                >
                    Second Page
                </a>
            </div>

            <ScheduleSwitch />

            <StatsGrid />

        </div>
    );
}