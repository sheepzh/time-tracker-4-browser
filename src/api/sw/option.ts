import { sendMsg2Runtime } from "@api/sw/common"

export const getOption = () => sendMsg2Runtime('option.get')

export const setOption = (option: Partial<tt4b.option.AllOption>) => sendMsg2Runtime('option.set', option)

export const getWeekStartDay = () => sendMsg2Runtime('option.weekStartDay')
