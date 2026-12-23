// Editorial copy for the nine viewing guides. Keep the actual readings in script.md.
export const briefs = {
  '01': {
    audience: 'Product owners and the team deciding what to build first',
    question: 'Two jobs are running. Which one just failed?',
    hook: 'One job fails as another starts. The count never moves.',
    learn: [
      'Identify the blind spot in a flat total.',
      'Name the five changes an owner could use to check a reading and act on it.'
    ],
    answer:
      'B failed while C started. D continued. The line stays at two because the changes occurred at the same instant.',
    check: [
      'Where should a jump to a fault land?',
      'Reveal the actual failed event and the other report at that instant.'
    ],
    caution:
      'The flat line comes from a controlled replay. It demonstrates a risk. Its frequency on live boards is unknown.',
    links: [
      ['Five changes', 'changes.md'],
      ['Replay the tie', 'examples.html#fault'],
      ['Research method', 'run.md']
    ],
    art: 'priorities'
  },
  '02': {
    audience: 'People building or reading a Live tile',
    question: 'Which zero came from a measurement?',
    hook: 'A current timestamp lends its credibility to an old count.',
    learn: [
      'Separate a reported zero from a missing metric.',
      'Apply the source age rule before adding counts and preserve late samples in observation order.'
    ],
    answer:
      'The fresh source measured zero active jobs. Neither source measured waiting jobs. The board should name the missing measurement.',
    check: [
      'What changes after 120 seconds?',
      'A source qualifies at the boundary. One second later it is stale. The underlying job could still be running.'
    ],
    caution:
      'A quiet state stream can be healthy. Check contact independently and apply an age policy appropriate to the metric.',
    links: [
      ['Two-source test', 'tutti.md'],
      ['Coverage experiment', 'examples.html#coverage'],
      ['State and sample charts', 'charts.md']
    ],
    art: 'time'
  },
  '03': {
    audience: 'People designing Review and investigating failures',
    question: 'What did Jump to fault leave off screen?',
    hook: 'The clock hits the right second. The failed row lands 220 pixels below the panel.',
    learn: [
      'Distinguish a selected event from a selected time.',
      'Separate impact time, announcement time and the moment a record became available.'
    ],
    answer:
      'The failed row sits below the initial desktop view even though the playhead has found the correct time.',
    check: [
      'Can two events share the playhead?',
      'Keep the clock fixed while choosing either record. A later success does not erase the failed attempt.'
    ],
    caution:
      'Sequence preserves delivery order. It cannot establish cause or elapsed time between equal observation timestamps.',
    links: [
      ['Replay test', 'tutti.md'],
      ['Tie at 55 seconds', 'examples.html#fault'],
      ['Impact and updates', 'charts.md#5-separate-the-incident-from-the-update']
    ],
    art: 'time'
  },
  '04': {
    audience: 'Operators diagnosing delays and people considering another machine',
    question: 'How much of a 405-second wait was spent in the queue?',
    hook: 'A six-minute delay looks like a capacity problem until the waiting clock splits.',
    learn: [
      'Read blocked and queued time on a common scale.',
      'Recognize which evidence a claim about potential time savings still needs.'
    ],
    answer:
      'The first 285 seconds were blocked. The final 120 were queued. At five minutes only 15 seconds had been spent in the queue.',
    check: [
      'What survives a missing queue event?',
      'The first block and the start still establish the total. The individual durations remain unknown.'
    ],
    caution:
      'A matching scheduler report can establish a shortage at one instant. The time a faster machine might save requires further evidence.',
    links: [
      ['Wait experiment', 'examples.html#wait'],
      ['Live table', 'tutti.md'],
      ['Phase and dependency diagrams', 'charts.md']
    ],
    art: 'jobs'
  },
  '05': {
    audience: 'Owners reviewing the Factory grid and teams implementing refresh',
    question: 'Did the failed review recover under the pointer?',
    hook: 'A pointer stays still. Square 91 changes from a failed review to a successful test.',
    learn: [
      'Keep a dated sample stable during inspection.',
      'Interpret counts drawn from the latest hundred jobs and from all finished work.'
    ],
    answer: 'A new arrival shifted the failed review to position 90. The job now at 91 is a different entry.',
    check: [
      'How can five and nine both be right?',
      'Five failures are in the recent hundred. Nine are in all 124 finished jobs. Filter the chosen sample after selecting it.'
    ],
    caution:
      'Two entries can have identical public details. Keep a held sample within the authorized session and clear it when access ends.',
    links: [
      ['Stationary pointer', 'tutti.md#what-changes-under-a-stationary-pointer'],
      ['Count definitions', 'charts.md#watch-the-denominator'],
      ['Inspection proposal', 'changes.md']
    ],
    art: 'jobs'
  },
  '06': {
    audience: 'Operators deciding whether to dispatch a job',
    question: 'Can the idle computer take this job?',
    hook: 'An idle processor belongs to a paused machine. A busy peer reports room for work.',
    learn: [
      'Separate configured slots, accepting slots and known openings.',
      'Keep an expired source distinct from the user choosing another report.'
    ],
    answer:
      'The idle machine is paused. A peer reports an opening. Eligibility and the actual executor still need checking.',
    check: [
      'Where did the failed review go?',
      'The selected report expired. The dashboard kept the filter but changed the ledger. The failure came back with the original report.'
    ],
    caution:
      'A missing free count prevents an exact fleet total. Adding reports from different sources could count the same machines twice.',
    links: [
      ['Capacity measures', 'charts.md#capacity-is-a-separate-question'],
      ['Source expiry', 'tutti.md#did-a-failure-disappear-when-a-source-expired'],
      ['Recommended states', 'changes.md']
    ],
    art: 'capacity'
  },
  '07': {
    audience: 'Chart designers and owners comparing performance',
    question: 'What disappears when four readings become one average?',
    hook: 'The mean is five. So is the last value. The peak was nine.',
    learn: [
      'Recover extremes with a range and the final observation.',
      'Compare like tasks, define the cohort and keep missing jobs visible.'
    ],
    answer:
      'The mean hides a peak of nine. A range restores the extremes but cannot recover the order of the two middle readings.',
    check: [
      'Why did the average move from 3.8 to 18.2 seconds?',
      'The second group contains more reviews. The duration of each task type stayed fixed.'
    ],
    caution:
      'Five observed waits describe only five of seven jobs. A pending job and a missing start require different treatment.',
    links: [
      ['Peak experiment', 'examples.html#peak'],
      ['Measured waits and cohorts', 'charts.md'],
      ['Owner tasks', 'evaluation.md']
    ],
    art: 'analysis'
  },
  '08': {
    audience: 'People auditing the research and planning distributed work',
    question: 'Did all three machines work together for the entire hour?',
    hook: 'All 355 checks found three busy machines. The intervals tell a more precise story.',
    learn: [
      'Compute busy time from overlapping intervals without counting a machine twice.',
      'Distinguish a full slot, a busy computer and processor use.'
    ],
    answer:
      'The first full hour contained 10.501 seconds with fewer than three busy machines. All of those brief gaps fell between checks.',
    check: [
      'What does 99.81 percent measure?',
      'The share of five configured slots occupied over that hour, including waiting inside a running job.'
    ],
    caution:
      'The full run lasted nearly 78 minutes. The occupancy percentage refers to the first full hour. Six incomplete availability reads cannot establish an outage.',
    links: [
      ['Interval audit', 'run.md'],
      ['Interactive replay', 'replay.html'],
      ['Workflow records', 'workflows/README.md']
    ],
    art: 'study'
  },
  '09': {
    audience: 'Product designers and people planning the owner study',
    question: 'Can the owner make the right decision on a small screen?',
    hook: 'All hundred marks fit. The smallest is under fourteen pixels across.',
    learn: [
      'Check focus, selection and available space across widths.',
      'Score the first deliberate action separately from time and confidence.'
    ],
    answer:
      'The layout trial measures space and access. A matched study with owners is still needed to establish how often they get the decision right.',
    check: [
      'How should task time be compared?',
      'Compare time among correct answers. Keep errors, abandonment, assistance and confident mistakes visible.'
    ],
    caution:
      'All 24 Factory scan cases flagged the grid label. These are software checks. The proposed evaluation has no participant results yet.',
    links: [
      ['Phone layout trial', 'tutti.md#phone-layout-trial'],
      ['Evaluation plan', 'evaluation.md'],
      ['Priority and acceptance checks', 'changes.md']
    ],
    art: 'owner'
  }
}
