import { BIRTHDAY, StatDay } from '@util/day'
import alarmManager from "./alarm-manager"
import { batchDeletePeriods } from "./service/period-service"

const PERIOD_ALARM_NAME = 'period-cleaner-alarm'
const START_DAY: tt4b.period.Key = { year: BIRTHDAY.y, month: BIRTHDAY.m, date: BIRTHDAY.d, order: 0 }
const KEEP_RANGE_DAYS = 366

const cleanPeriodData = async () => {
    const endDate = StatDay.ofLabel(new Date()).addDays(-KEEP_RANGE_DAYS)
    await batchDeletePeriods(START_DAY, endDate.toPeriodKey(0))
}

export default function initDataCleaner() {
    alarmManager.setWhen(
        PERIOD_ALARM_NAME,
        () => StatDay.ofLabel(new Date()).next().startTime(0),
        cleanPeriodData,
    )
}