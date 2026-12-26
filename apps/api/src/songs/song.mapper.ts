import { Prisma } from "../generated/prisma/client";

//Moi bai  hat tra ve kem nghe si, album. the loai: 'select' chi lay dung cot can lay
export const songInclude = {
    artist: {
        select: {
            id: true,
            name: true
        }
    },
    album: {
        select: {
            id: true,
            title: true,
            coverUrl: true
        }
    },
    genres: {
        select: {
            genre :{
                select: {
                    id: true,
                    name: true,
                    slug: true
                },
            },
        },
    },
} satisfies Prisma.SongInclude;


export type SongWithRelations = Prisma.SongGetPayload<{include: typeof songInclude}>

// lam phang genres: [{genre: {...}}] thanh [{...}]
export const toDto = ({ genres, ...song}:SongWithRelations) => ({
    ...song,
    genres: genres.map((g) => g.genre),
});