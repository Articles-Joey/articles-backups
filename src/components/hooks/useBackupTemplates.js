import { fetchJson } from "@/lib/api";
import useSWR from "swr";

const fetcher = (url) => fetchJson(url);

export function useBackupTemplates() {
    const { data, error, isLoading, mutate } = useSWR(
        "/api/templates/list",
        fetcher,
    );

    return {
        templates: data?.templates ?? [],
        isLoading,
        isError: !!error,
        mutate,
    };
}
