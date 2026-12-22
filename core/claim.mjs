export function eligible(issue, machine) {
  if (issue.status !== 'Ready' || (issue.assignedTo !== null && issue.assignedTo !== machine.id))
    return false
  return issue.type === 'workflow'
    ? machine.workflows.some((w) => w.key === issue.workflowKey)
    : machine.jobs
}
