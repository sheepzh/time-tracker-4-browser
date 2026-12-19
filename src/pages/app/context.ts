import { listAllCategories } from "@api/sw/cate"
import { useProvide, useProvider, useRequest } from "@hooks"
import { toMap } from '@util/array'
import { CATE_NOT_SET_ID } from '@util/site'
import { reactive } from "vue"
import { t } from './locale'

interface CategoryInstance {
    all: tt4b.site.Cate[]
    nameMap: Record<number, string>
    refresh(): void
}

type AppContextValue = {
    category: Readonly<CategoryInstance>
}

const NAMESPACE = '_'

export const initAppContext = () => {
    const { refresh: refreshCategories } = useRequest(listAllCategories, {
        onSuccess: categories => {
            category.all = categories.toSorted((a, b) => a.name.localeCompare(b.name))
            const map = toMap(categories, c => c.id, c => c.name)
            map[CATE_NOT_SET_ID] = t(msg => msg.shared.cate.notSet)
            category.nameMap = map
        }
    })
    const category = reactive<CategoryInstance>({
        all: [],
        nameMap: {},
        refresh: refreshCategories,
    })
    useProvide<AppContextValue>(NAMESPACE, { category })
}

export const useCategory = () => useProvider<AppContextValue, "category">(NAMESPACE, "category").category