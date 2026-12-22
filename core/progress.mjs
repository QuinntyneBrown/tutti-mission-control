export function transition(current, next) {
  if (current === 'Claimed' && (next === 'Running' || next === 'Failed')) {
    return next
  }

  if (current === 'Running' && (next === 'Running' || next === 'Succeeded' || next === 'Failed')) {
    return next
  }

  throw new Error('Invalid progress transition')
}
