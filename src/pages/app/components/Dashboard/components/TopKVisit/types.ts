export type TopKRow = {
    value: number
    percent: number
} & ({
    other: false
    host: string
    alias?: string
} | {
    other: true
    count: number
})