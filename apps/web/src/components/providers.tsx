'use client'

import { useState } from "react";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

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

    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}