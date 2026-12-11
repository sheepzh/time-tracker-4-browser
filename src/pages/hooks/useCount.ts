
type CountDownOptions = {
    countdown: number
    onComplete?: NoArgCallback
    onTick?: ArgCallback<number>
}

export const useCountDown = (option: CountDownOptions): NoArgCallback => {
    const { countdown, onComplete, onTick } = option

    const start = Date.now()
    let left = countdown * 1000

    const timer = setInterval(() => {
        left = Math.max(start + countdown * 1000 - Date.now(), 0)
        onTick?.(left)
        if (!left) {
            onComplete?.()
            clearInterval(timer)
        }
    }, 100)

    return () => clearInterval(timer)
}