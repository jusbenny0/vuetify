// Components
import { VFileUpload } from '../VFileUpload'
import { VForm } from '@/components/VForm'

// Utilities
import { render, screen } from '@test'
import { nextTick, shallowRef } from 'vue'

const sampleFile = new File(['hello'], 'sample.txt', { type: 'text/plain' })

function selectFile (input: HTMLInputElement, file: File) {
  const dataTransfer = new DataTransfer()
  dataTransfer.items.add(file)
  input.files = dataTransfer.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

describe('VFileUpload', () => {
  it('should disable the file input and ignore changes in a disabled form', async () => {
    const isDisabled = shallowRef(true)
    const onUpdate = vi.fn()
    render(() => (
      <VForm disabled={ isDisabled.value }>
        <VFileUpload id="upload" onUpdate:modelValue={ onUpdate } />
      </VForm>
    ))

    const input = screen.getByCSS('input[type="file"]') as HTMLInputElement
    expect(input).toBeDisabled()

    selectFile(input, sampleFile)
    expect(onUpdate).not.toHaveBeenCalled()

    isDisabled.value = false
    await expect.element(input).not.toBeDisabled()

    selectFile(input, sampleFile)
    await expect.poll(() => onUpdate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'sample.txt' }))
  })

  it.each(['form', 'field'] as const)('should block file input click and changes when readonly via %s', async source => {
    const isReadonly = shallowRef(true)
    const onUpdate = vi.fn()
    render(() => (
      source === 'form' ? (
        <VForm readonly={ isReadonly.value }>
          <VFileUpload id="upload" onUpdate:modelValue={ onUpdate } />
        </VForm>
      ) : (
        <VFileUpload id="upload" readonly={ isReadonly.value } onUpdate:modelValue={ onUpdate } />
      )
    ))

    const input = screen.getByCSS('input[type="file"]') as HTMLInputElement
    expect(input).not.toBeDisabled()

    const blockedClick = new MouseEvent('click', { cancelable: true, bubbles: true })
    input.dispatchEvent(blockedClick)
    expect(blockedClick.defaultPrevented).toBe(true)

    selectFile(input, sampleFile)
    expect(onUpdate).not.toHaveBeenCalled()

    isReadonly.value = false
    await nextTick()
    const allowedClick = new MouseEvent('click', { cancelable: true, bubbles: true })
    input.dispatchEvent(allowedClick)
    expect(allowedClick.defaultPrevented).toBe(false)

    selectFile(input, sampleFile)
    await expect.poll(() => onUpdate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'sample.txt' }))
  })

  it('should allow explicitly enabling the input inside a disabled form', async () => {
    const onUpdate = vi.fn()
    render(() => (
      <VForm disabled>
        <VFileUpload id="upload" disabled={ false } onUpdate:modelValue={ onUpdate } />
      </VForm>
    ))

    const input = screen.getByCSS('input[type="file"]') as HTMLInputElement
    expect(input).not.toBeDisabled()

    selectFile(input, sampleFile)
    await expect.poll(() => onUpdate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ name: 'sample.txt' }))
  })
})
