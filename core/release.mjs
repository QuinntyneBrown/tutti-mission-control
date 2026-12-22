export function initialStatus(type) {
  if (type === 'issue') return 'Backlog'
  if (type === 'job' || type === 'workflow') return 'Ready'
  throw new Error('Expected type to be issue, job, or workflow')
}

export function release(status) {
  if (status !== 'Backlog') {
    throw new Error('Only Backlog issues can be released')
  }
  return 'Ready'
}
