export const baseGroups = {
  Square: [[20,20], [25,25], [30,30], [40,40], [50,50]],
  Cavalry: [[25,50], [30,60], [40,60]],
  'Epic scale': [[20,40], [40,20]],
} as const
export const presets = Object.values(baseGroups).flat()
