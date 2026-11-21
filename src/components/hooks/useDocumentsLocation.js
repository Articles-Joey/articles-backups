import { fetchJson } from "@/lib/api";
import useSWR from "swr";

const fetcher = (url) => fetchJson(url);

export function useDocumentsLocation() {
    const { data, error, isLoading, mutate } = useSWR(
        "/api/documents-location",
        fetcher,
        {
            dedupingInterval: 1000 * 60,
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
        },
    );

    return {
        data: data?.path ?? null,
        isLoading,
        isError: !!error,
        mutate,
    };
}
