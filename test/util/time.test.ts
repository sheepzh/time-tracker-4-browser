/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { getStartOfDay } from "@pages/util/time"

describe("date-range helpers", () => {
    test("getStartOfDay floors to midnight in local time", () => {
        const d = new Date(2022, 4, 11, 17, 42, 50, 123)
        expect(getStartOfDay(d)).toBe(new Date(2022, 4, 11).getTime())
    })
})