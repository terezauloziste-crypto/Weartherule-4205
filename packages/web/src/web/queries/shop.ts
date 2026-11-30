import { useMutation, useQuery } from '@tanstack/react-query';
import { orpc } from '../lib/api';

export const useShop = (enabled: boolean) => useQuery(orpc.shop.availability.queryOptions({ enabled, staleTime: 60000 }));
export const useCheckout = () => useMutation(orpc.shop.checkout.mutationOptions());
export const useOrder = (id: string, claim: string) => useQuery(orpc.shop.status.queryOptions({ input: { id, claim }, enabled: !!id && !!claim, retry: false, refetchInterval: q => q.state.data?.status === 'pending' ? 4000 : false }));
