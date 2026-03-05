import { database } from './database.js'
import crypto from 'node:crypto'

export const routes = [

  // 🔹 LISTAR
  {
    method: 'GET',
    path: '/tasks',
    handler: (req, res) => {
      const { id, title, description } = req.query

      const filters = {}
      if (title) filters.title = title
      if (description) filters.description = description

      // Usa o select do database com filtros nativos
      let tasks = database.select(filters)

      // Filtra por ID separadamente (não é string parcial)
      if (id) {
        tasks = tasks.filter(task => task.id === id)
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(tasks))
    }
  },

  // 🔹 CRIAR
  {
    method: 'POST',
    path: '/tasks',
    handler: (req, res) => {
      const { title, description } = req.body

      if (!title || !description) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Title and description are required' }))
      }

      const task = {
        id: crypto.randomUUID(),
        title,
        description,
        completed_at: null,
        created_at: new Date(),
        updated_at: new Date()
      }

      database.insert(task)

      res.writeHead(201, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(task))
    }
  },

  // 🔹 ATUALIZAR
  {
    method: 'PUT',
    path: '/tasks/:id',
    handler: (req, res) => {
      const { id } = req.params
      const { title, description } = req.body

      if (!title && !description) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Title or description is required' }))
      }

      const updatedTask = database.update(id, {
        ...(title && { title }),
        ...(description && { description }),
        updated_at: new Date()
      })

      if (!updatedTask) {
        res.writeHead(404, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Task not found' }))
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(updatedTask))
    }
  },

  // 🔹 DELETAR
  {
    method: 'DELETE',
    path: '/tasks/:id',
    handler: (req, res) => {
      const { id } = req.params

      const deleted = database.delete(id)

      if (!deleted) {
        res.writeHead(404, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Task not found' }))
      }

      res.writeHead(204)
      return res.end()
    }
  },

  // 🔹 MARCAR COMO CONCLUÍDA (toggle)
  {
    method: 'PATCH',
    path: '/tasks/:id/complete',
    handler: (req, res) => {
      const { id } = req.params

      const tasks = database.select()
      const task = tasks.find(task => task.id === id)

      if (!task) {
        res.writeHead(404, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Task not found' }))
      }

      const updatedTask = database.update(id, {
        completed_at: task.completed_at ? null : new Date(),
        updated_at: new Date()
      })

      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(updatedTask))
    }
  }
]
