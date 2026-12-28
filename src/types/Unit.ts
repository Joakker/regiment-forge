export type BaseSize = readonly [width: number, depth: number]

export const commandRoles = [
    { key: 'champion', label: 'Champion', image: 'championImage' },
    { key: 'musician', label: 'Musician', image: 'musicianImage' },
    { key: 'banner', label: 'Standard bearer', image: 'bannerImage' },
] as const

export type CommandRole = typeof commandRoles[number]

export function tokenStats(unit: Unit, role?: CommandRole) {
    const custom = role && unit.commandStats?.[role.key];
    return custom?.trim() ? custom : unit.stats;
}

export interface Unit {
    papercraft?: boolean;
    figureHeight?: number;
    backImage?: string | null;
    commandStats?: Partial<Record<CommandRole['key'], string>>;
    command?: Partial<Record<CommandRole['key'], boolean>>;
    id: number;
    name: string;
    baseSize: BaseSize;
    customBase?: boolean;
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




