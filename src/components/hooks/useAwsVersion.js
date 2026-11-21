import { fetchJson } from "@/lib/api";
import useSWRImmutable from "swr/immutable";

const fetcher = (url) => fetchJson(url);

export default function useAwsVersion() {
    const { data, error, isLoading } = useSWRImmutable(
        "/api/aws/version",
        fetcher,
    );
    return {
        version: data?.version,
        isLoading,
        isError: error,
    };
}
