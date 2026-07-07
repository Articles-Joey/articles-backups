import useSWR from 'swr';

const fetcher = (url) => fetch(url).then(res => res.json());

export function useBackupTemplates() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/templates/list',
    fetcher,
    {
      dedupingInterval: 1000 * 60,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  );

  return {
    templates: data?.templates ?? [],
    isLoading,
    isError: !!error,
    mutate,
  };
}