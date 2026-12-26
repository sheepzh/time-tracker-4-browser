import { t } from '@app/locale'
import { Check, Close, Edit, Loading, Picture } from '@element-plus/icons-vue'
import { Icon, Img, Input, Typo, type ImgProps } from '@pages/ui'
import { Popover } from '@pages/ui/Popover'
import { ElButton } from 'element-plus'
import { computed, defineComponent, ref, shallowRef } from 'vue'

type EditableImgProps = Pick<ImgProps, 'src' | 'onError'> & {
    onSave: ArgCallback<string | undefined>
}

type ImgSetupProps = Pick<EditableImgProps, 'onSave'> & {
    initial: string
    onClose: NoArgCallback
}

type SetupState = 'empty' | 'invalid' | 'checking' | 'failed' | 'ready'

const STATE_HINTS: Partial<Record<SetupState, string>> = {
    invalid: 'INVALID URL',
    failed: 'FAILED TO LOAD'
}

const ImgSetup = defineComponent<ImgSetupProps>(props => {
    const url = ref(props.initial)
    const src = computed(() => url.value.trim())
    const result = shallowRef<{ src: string; ok: boolean }>()

    const state = computed<SetupState>(() => {
        const val = src.value
        if (!val) return 'empty'
        try {
            new URL(val)
        } catch {
            return 'invalid'
        }
        if (result.value?.src !== val) return 'checking'
        return result.value.ok ? 'ready' : 'failed'
    })

    const disabled = computed(() => state.value !== 'empty' && state.value !== 'ready')
    const handleSave = () => !disabled.value && props.onSave(src.value || undefined)

    return () => (
        <div class='flex flex-col gap-2.5'>
            <div
                class={[
                    'flex items-center justify-center h-30 p-2 border border-solid rounded transition-all box-border',
                    state.value === 'empty' && 'border-line-lighter bg-surface',
                    state.value === 'checking' && 'border-line bg-fill-light',
                    state.value === 'ready' && 'border-success bg-success-bg',
                    (state.value === 'failed' || state.value === 'invalid') && 'border-danger bg-danger-bg',
                ]}
            >
                <Icon v-show={state.value === 'empty'} class='text-4xl text-info'>
                    <Picture />
                </Icon>
                <Icon v-show={state.value === 'checking'} class='animate-rotating text-4xl text-primary'>
                    <Loading />
                </Icon>
                <Typo v-show={!!STATE_HINTS[state.value]} class='text-sm text-danger'>
                    {STATE_HINTS[state.value]}
                </Typo>
                {/* Keep the <img> mounted while hidden, so its load/error events keep driving the state */}
                <div v-show={state.value === 'ready'}>
                    <Img
                        src={src.value}
                        onLoad={() => result.value = { src: src.value, ok: true }}
                        onError={() => result.value = { src: src.value, ok: false }}
                        size={80}
                        class='object-contain'
                    />
                </div>
            </div>
            <Input
                modelValue={url.value}
                onChange={val => url.value = val}
                size="small"
                clearable
                placeholder="e.g. https://example.com/image.png"
            />
            <div class='flex justify-end gap-1'>
                <ElButton icon={Close} size="small" onClick={props.onClose}>
                    {t(msg => msg.button.cancel)}
                </ElButton>
                <ElButton icon={Check} size="small" onClick={handleSave} disabled={disabled.value}>
                    {t(msg => msg.button.save)}
                </ElButton>
            </div>
        </div>
    )
}, { props: ['initial', 'onSave', 'onClose'] })

export default defineComponent<EditableImgProps>(props => {
    const visible = ref(false)
    const hide = () => visible.value = false
    const handleSave = (url: string | undefined) => {
        props.onSave(url)
        hide()
    }

    return () => (
        <div class='flex items-center gap-0.5'>
            <Img src={props.src} onError={props.onError} size={12} />
            <Popover
                visible={visible.value}
                onChange={val => visible.value = val}
                placement="top"
                panelClass='w-70'
                v-slots={{
                    reference: () => <Icon class='cursor-pointer'><Edit /></Icon>,
                    default: () => <ImgSetup initial={props.src ?? ''} onSave={handleSave} onClose={hide} />
                }}
            />
        </div>
    )
}, { props: ['src', 'onError', 'onSave'] })