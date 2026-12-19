const FLAG = 'rateOpen'

export function rateClicked() {
    localStorage.setItem(FLAG, '1')
}