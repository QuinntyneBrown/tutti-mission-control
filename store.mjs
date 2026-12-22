import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes } from 'node:crypto'
import { initialStatus, release } from './core/release.mjs'
import { eligible } from './core/claim.mjs'
import { transition } from './core/progress.mjs'

const digest = (s) => createHash('sha256').update(s).digest('hex')
const random = () => randomBytes(32).toString('base64url')
function check(value, status = 400, publicMessage) {
  if (!value) throw { status, publicMessage }
}
function text(value, max = 160) {
  check(
    typeof value === 'string' && value.trim() && value.length <= max,
    400,
    'Check required fields and lengths.',
  )
  return value.trim()
}
function identity(value) {
  check(typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value))
  return value
}
function catalog(body) {
  const { id, name, workflows, jobs } = body
  check(typeof jobs === 'boolean' && Array.isArray(workflows) && workflows.length <= 100)
  const seen = new Set()
  const list = workflows.map((w) => {
    check(w && Array.isArray(w.inputs) && w.inputs.length <= 128 && !seen.has(w.key))
    seen.add(w.key)
    const names = new Set()
    const inputs = w.inputs.map((field) => {
      check(field && typeof field.required === 'boolean' && !names.has(field.name))
      names.add(field.name)
      return { name: text(field.name, 128), required: field.required }
    })
    return { name: text(w.name, 200), key: identity(w.key), inputs }
  })
  return { id: identity(id), name: text(name), jobs, workflows: list, lastSeen: Date.now() }
}

export function openStore(path) {
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS boards(id INTEGER PRIMARY KEY,name TEXT UNIQUE NOT NULL);
    INSERT OR IGNORE INTO boards VALUES(1,'Home');
    CREATE TABLE IF NOT EXISTS codes(hash TEXT PRIMARY KEY,board INTEGER,expires INTEGER);
    CREATE TABLE IF NOT EXISTS machines(board INTEGER,id TEXT,hash TEXT UNIQUE,data TEXT,PRIMARY KEY(board,id));
    CREATE TABLE IF NOT EXISTS issues(id INTEGER PRIMARY KEY,board INTEGER,status TEXT,request TEXT UNIQUE,holder TEXT,data TEXT);
    CREATE TABLE IF NOT EXISTS submissions(id TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,issue INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS queue ON issues(board,status,id);
  `)
  const run = (sql, ...args) => db.prepare(sql).run(...args)
  const get = (sql, ...args) => db.prepare(sql).get(...args)
  const list = (sql, ...args) =>
    db
      .prepare(sql)
      .all(...args)
      .map((row) => JSON.parse(row.data))
  function atomic(action) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = action()
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  function machines(id) {
    return list('SELECT data FROM machines WHERE board=?', id)
  }
  function board(id) {
    const current = get('SELECT * FROM boards WHERE id=?', id)
    check(current, 404)
    return {
      current,
      boards: db.prepare('SELECT * FROM boards').all(),
      machines: machines(id),
      issues: list('SELECT data FROM issues WHERE board=? ORDER BY id DESC', id),
    }
  }
  function item(id) {
    check(Number.isSafeInteger(id))
    const row = get('SELECT data FROM issues WHERE id=?', id)
    check(row, 404)
    return JSON.parse(row.data)
  }
  function record(issue, status, result = '') {
    issue.history.push({ status, at: Date.now(), result, machine: issue.claimedBy })
    Object.assign(issue, { status, result })
    run('UPDATE issues SET status=?,data=? WHERE id=?', status, JSON.stringify(issue), issue.id)
    return issue
  }
  function create(body) {
    const { type, board, assignedTo = null } = body
    check(['issue', 'job', 'workflow'].includes(type))
    const available = machines(board)
    if (assignedTo !== null) check(available.some((m) => m.id === assignedTo))
    const issue = { board, type, assignedTo, claimedBy: null, history: [] }
    if (type === 'workflow') {
      const w = available
        .filter((m) => !assignedTo || m.id === assignedTo)
        .flatMap((m) => m.workflows)
        .find((w) => w.key === body.workflowKey)
      check(w, 400, 'Workflow unavailable for that assignment.')
      const values = body.values
      check(values && typeof values === 'object' && !Array.isArray(values))
      check(Object.keys(values).every((key) => w.inputs.some((f) => f.name === key)))
      for (const field of w.inputs) {
        if (field.required || Object.hasOwn(values, field.name)) text(values[field.name], 16384)
      }
      Object.assign(issue, { title: w.name, workflowKey: w.key, values })
    } else {
      const prompt = text(body.prompt, 32000)
      const title = type === 'job' ? prompt.split('\n')[0].slice(0, 120) : text(body.title)
      Object.assign(issue, { title, prompt })
    }
    issue.id = run('INSERT INTO issues(board) VALUES(?)', board).lastInsertRowid
    return record(issue, initialStatus(type))
  }

  function owner(action, body) {
    return atomic(() => {
      if (action === 'boards') {
        const name = text(body.name, 80)
        check(!get('SELECT id FROM boards WHERE name=?', name), 409, 'Choose a different board name.')
        return { id: run('INSERT INTO boards(name) VALUES(?)', name).lastInsertRowid }
      }
      if (action === 'release') {
        const issue = item(body.id)
        check(issue.status === 'Backlog', 409)
        if (Object.hasOwn(body, 'assignedTo') && body.assignedTo !== issue.assignedTo) {
          check(
            body.assignedTo === null ||
              machines(issue.board).some((m) => m.id === body.assignedTo && m.jobs),
            400,
            'Choose a machine enabled for prompts on this board.',
          )
          issue.assignedTo = body.assignedTo
        }
        return record(issue, release(issue.status))
      }
      const { board } = body
      check(Number.isSafeInteger(board) && get('SELECT id FROM boards WHERE id=?', board))
      if (action === 'issues') {
        if (body.submission === undefined) return create(body)
        const id = identity(body.submission)
        const fingerprint = digest(JSON.stringify(body))
        const existing = get('SELECT * FROM submissions WHERE id=?', id)
        if (existing) {
          check(
            existing.fingerprint === fingerprint,
            409,
            'The original request was saved. Check the board before starting new work.',
          )
          return item(existing.issue)
        }
        const issue = create(body)
        run('INSERT INTO submissions VALUES(?,?,?)', id, fingerprint, issue.id)
        return issue
      }
      if (action === 'pair') {
        const code = random()
        run('DELETE FROM codes WHERE expires<=? OR board=?', Date.now(), board)
        run('INSERT INTO codes VALUES(?,?,?)', digest(code), board, Date.now() + 600000)
        return { code }
      }
      if (action === 'revoke') {
        check(run('DELETE FROM machines WHERE board=? AND id=?', board, identity(body.id)).changes, 404)
        return { ok: true }
      }
      throw { status: 404 }
    })
  }

  function agent(action, body, token) {
    return atomic(() => {
      if (action === 'enroll') {
        const code = digest(identity(body.code))
        const pair = get('SELECT board FROM codes WHERE hash=? AND expires>?', code, Date.now())
        check(pair, 403)
        const machine = catalog(body)
        check(
          !get('SELECT id FROM machines WHERE board=? AND id=?', pair.board, machine.id),
          409,
          'Already paired.',
        )
        const credential = random()
        run(
          'INSERT INTO machines VALUES(?,?,?,?)',
          pair.board,
          machine.id,
          digest(credential),
          JSON.stringify(machine),
        )
        run('DELETE FROM codes WHERE hash=?', code)
        return { token: credential, board: pair.board }
      }
      const row = token && get('SELECT * FROM machines WHERE hash=?', digest(token))
      check(row, 401)
      const { board, id } = row
      const machine = JSON.parse(row.data)
      if (action === 'advertise') {
        const next = catalog(body)
        check(next.id === id, 403)
        run('UPDATE machines SET data=? WHERE hash=?', JSON.stringify(next), row.hash)
        return { ok: true }
      }
      if (action === 'claim') {
        const request = digest(row.hash + identity(body.request))
        const previous = get('SELECT data FROM issues WHERE request=?', request)
        if (previous) {
          const issue = JSON.parse(previous.data)
          return { issue: ['Claimed', 'Running'].includes(issue.status) ? issue : null }
        }
        const ready = db.prepare("SELECT data FROM issues WHERE board=? AND status='Ready' ORDER BY id")
        let issue
        for (const r of ready.iterate(board)) {
          const candidate = JSON.parse(r.data)
          if (eligible(candidate, machine)) {
            issue = candidate
            break
          }
        }
        if (!issue) return { issue: null }
        run('UPDATE issues SET request=?,holder=? WHERE id=?', request, row.hash, issue.id)
        issue.claimedBy = id
        issue.claimedName = machine.name
        return { issue: record(issue, 'Claimed') }
      }
      if (action === 'report') {
        const issue = item(body.id)
        check(
          issue.board === board &&
            issue.claimedBy === id &&
            get('SELECT holder FROM issues WHERE id=?', issue.id).holder === row.hash,
          403,
        )
        const { status, result = '' } = body
        check(typeof result === 'string' && result.length <= 4096)
        check(['Running', 'Succeeded', 'Failed'].includes(status), 409)
        if (issue.status === status && issue.result === result) return { ok: true }
        try {
          transition(issue.status, status)
        } catch {
          throw { status: 409 }
        }
        if (status === 'Running') check(issue.history.length < 500, 409)
        record(issue, status, result)
        return { ok: true }
      }
      throw { status: 404 }
    })
  }
  return { board, owner, agent, close: () => db.close() }
}
