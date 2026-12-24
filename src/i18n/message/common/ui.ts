import resource from './ui-resource.json'

export type UiMessage = {
    date: {
        startDate: string
        endDate: string
    }
    nSelected: string
    noData: string
}

const uiMessages = resource satisfies Messages<UiMessage>

export default uiMessages