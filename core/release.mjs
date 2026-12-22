export function initialStatus(type) {
  if (type === 'issue') return 'Backlog'
  if (type === 'job' || type === 'workflow') return 'Ready'
  throw Error('Invalid type')
}
export function release(status) {
  if (status !== 'Backlog') throw Error('Only saved ideas can be released')
  return 'Ready'
}
