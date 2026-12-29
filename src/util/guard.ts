import {
    createArrayGuard, createObjectGuard, createOptionalGuard, createRecordGuard, createStringUnionGuard,
    isInt, isUnknown, type TypeGuard,
} from 'typescript-guard'

export const isRecord = createRecordGuard<unknown>(isUnknown)

function createTupleGuard<T, const L extends number>(
    itemGuard: TypeGuard<T>,
    length: L,
): TypeGuard<Tuple<T, L>> {
    return (unk: unknown): unk is Tuple<T, L> => Array.isArray(unk) && unk.length === length && unk.every(itemGuard)
}

export const isVector2 = createTupleGuard(isInt, 2)

export const isSiteType = createStringUnionGuard<tt4b.site.Type>('merged', 'normal', 'virtual')

export const isPageQuery = createObjectGuard<tt4b.common.PageQuery>({ num: isInt, size: isInt })

export const isTimeFormat = createStringUnionGuard<tt4b.ui.TimeFormat>('default', 'hour', 'minute', 'second')

export const isOptionalIntArray = createOptionalGuard(createArrayGuard(isInt))
