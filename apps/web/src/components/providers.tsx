'use client'

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from "@/stores/auth";

export function Providers({children}:{children: React.ReactNode}){
    //userState(()=> ...) de chi tao QueryClient mot lan
    // neu khong thi moi lan render lai se mat sach cache
    const [client] = useState(
        () => new QueryClient({
            defaultOptions: {
                queries :{
                    staleTime: 30_000, // 30 giay coi du lieu la moi
                    retry: false, // 401 da duoc api() xu ly loi 4xx thu lai cung vo ich
                    refetchOnWindowFocus: false,
                },
            },
        }),
    );

    useEffect(()=>{
        return useAuthStore.subscribe((state, prev)=>{
            const before = prev.user?.id ?? null;
            const after = state.user?.id ?? null;
            if (before && before !== after){
                for(const key of [['likedIds'], ['playlists'], ['library']]){
                    client.removeQueries({queryKey: key});
                }
            }
        });
    }, [client]);

    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}