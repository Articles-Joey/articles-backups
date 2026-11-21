import { fetchJson } from "@/lib/api";
import useSWR from "swr";

const fetcher = (url) => fetchJson(url);

export function useInstallLocation() {
    const { data, error, isLoading, mutate } = useSWR(
        "/api/install-location",
        fetcher,
    );

    return {
        data: data?.path ?? "",
        isLoading,
        isError: !!error,
        mutate,
    };
}
