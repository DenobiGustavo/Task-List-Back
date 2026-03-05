import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = resolve(__dirname, 'tasks.json')

class Database {
  constructor() {
    this.tasks = []
    this.load()
  }

  load() {
    try {
      const data = fs.readFileSync(DB_PATH, 'utf-8')
      this.tasks = JSON.parse(data)
    } catch {
      this.tasks = []
    }
  }

  save() {
    fs.writeFileSync(DB_PATH, JSON.stringify(this.tasks, null, 2))
  }

  insert(task) {
    this.tasks.push(task)
    this.save()
  }

  update(id, data) {
    const taskIndex = this.tasks.findIndex(t => t.id === id)
    if (taskIndex === -1) return null
    this.tasks[taskIndex] = { ...this.tasks[taskIndex], ...data }
    this.save()
    return this.tasks[taskIndex]
  }

  delete(id) {
    const taskIndex = this.tasks.findIndex(t => t.id === id)
    if (taskIndex === -1) return false
    this.tasks.splice(taskIndex, 1)
    this.save()
    return true
  }

  select(filters = {}) {
    return this.tasks.filter(task =>
      Object.entries(filters).every(([k, v]) =>
        task[k]?.toLowerCase().includes(v.toLowerCase())
      )
    )
  }
}

export const database = new Database()
