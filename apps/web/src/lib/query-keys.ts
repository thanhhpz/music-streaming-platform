// Moi khoa cache dat o day de khong go sai chuoi o nhieu noi
export const qk = {
    likedIds : ['likedIds'] as const,
    playlistsMine: ['playlists', 'mine'] as const, // cung la tien to cua playlstsMinePage
    playlistsMinePage: (page: number) => ['playlists', 'mine', 'page', page] as const,
    //gom id nguoi xem, chu va khach lay du lieu khac nhau
    playlistDetail: (id: string, viewer: string) => ['playlists', 'detail', id, viewer] as const,
    libraryLikes: (page: number) => ['library', 'likes', page] as const,
    libraryHistory: (page: number) => ['library', 'history', page] as const,
    search: (q: string, type: string, page: number) => ['search', q, type, page] as const,
};