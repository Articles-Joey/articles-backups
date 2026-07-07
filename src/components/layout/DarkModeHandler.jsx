import { useSiteStore } from "@/components/stores/useSiteStore";
import { useEffect } from "react";

export default function DarkModeHandler() {

    const darkMode = useSiteStore((state) => state.darkMode);

    useEffect(() => {
        if (darkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    }, [darkMode]);

}