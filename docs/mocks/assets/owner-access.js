// Keep the offline example inside the access boundary. Never send or store field contents.
(() => {
  const form = document.querySelector('.access__form')
  if (!form) return
  // This script runs before mock.js sets the gallery preview to inert.
  if (window !== window.top && new URLSearchParams(location.search).get('preview') === '1') document.body.inert = true
  const field = form.querySelector('#owner-password')
  const toggle = form.querySelector('[aria-controls="owner-password"]')
  const summary = form.querySelector('.access__error')
  const inline = form.querySelector('#access-error')
  const caps = form.querySelector('#access-caps')
  const submit = form.querySelector('[type=submit]')
  function reveal(on) {
    field.type = on ? 'text' : 'password'
    toggle.textContent = on ? 'Hide' : 'Show'
    toggle.setAttribute('aria-label', toggle.textContent + ' password')
  }
  function invalid(message) {
    field.setAttribute('aria-invalid', String(!!message))
    summary.hidden = inline.hidden = !message
    inline.textContent = message
    summary.querySelector('a').textContent = 'Enter the owner password'
    if (message) summary.focus()
  }
  toggle.addEventListener('click', () => reveal(field.type === 'password'))
  window.addEventListener('blur', () => reveal(false))
  document.addEventListener('visibilitychange', () => reveal(false))
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && field.type !== 'password') {
      reveal(false)
      field.focus()
    }
  })
  field.addEventListener('keyup', event => { caps.hidden = !event.getModifierState('CapsLock') })
  field.addEventListener('blur', () => { caps.hidden = true })
  field.addEventListener('input', () => invalid(''))
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (submit.disabled) return
    if (!field.value.trim()) return invalid('Enter the owner password.')
    reveal(false)
    field.value = ''
    form.setAttribute('aria-busy', 'true')
    submit.setAttribute('aria-busy', 'true')
    field.disabled = toggle.disabled = submit.disabled = true
    submit.textContent = 'Signing in…'
    form.querySelector('[role=status].sr-only').textContent = 'Signing in. Please wait.'
    setTimeout(() => form.dispatchEvent(new CustomEvent('sample-access', { bubbles: true })), 500)
  })
  window.addEventListener('pagehide', () => { reveal(false); field.value = '' })
  if (!summary.hidden) summary.focus({preventScroll: true})
  else if (!field.disabled) field.focus({preventScroll: true})
})()
