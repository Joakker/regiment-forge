export type BaseSize = readonly [width: number, depth: number]

export interface Unit {
    id: number;
    name: string;
    baseSize: BaseSize;
    quantity: number;

    soldierImage: string | null;
    championImage: string | null;
    musicianImage: string | null;
    bannerImage: string | null;

    showName: boolean;
    showStats: boolean;
    showCutLines: boolean;

    stats: string;
}
