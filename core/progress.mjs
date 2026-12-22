export function transition(current, next) {
  if (current === 'Claimed' && ['Running', 'Failed'].includes(next)) return next
  if (current === 'Running' && ['Running', 'Succeeded', 'Failed'].includes(next)) return next
  throw Error('Invalid transition')
}
