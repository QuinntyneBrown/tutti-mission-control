function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isNonemptyString(value) {
  return typeof value === 'string' && value.length > 0
}

export function eligible(issue, machine) {
  try {
    if (!isRecord(issue) || !isRecord(machine)) return false

    const { id, jobs, workflows } = machine
    if (!isNonemptyString(id) || typeof jobs !== 'boolean' || !Array.isArray(workflows)) {
      return false
    }

    const { status, assignedTo, type } = issue
    if (status !== 'Ready' || (assignedTo !== null && assignedTo !== id)) return false
    if (type !== 'job' && type !== 'issue' && type !== 'workflow') return false

    const workflowKey = type === 'workflow' ? issue.workflowKey : undefined
    if (type === 'workflow' && !isNonemptyString(workflowKey)) return false

    // Validate the entire catalog even after finding a match.
    let advertised = false
    for (const entry of workflows) {
      if (!isRecord(entry)) return false
      const { key } = entry
      if (!isNonemptyString(key)) return false
      if (key === workflowKey) advertised = true
    }

    return type === 'workflow' ? advertised : jobs
  } catch {
    // Malformed inputs can throw on property access or iteration.
    return false
  }
}
