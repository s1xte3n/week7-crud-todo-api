require('dotenv').config();

const express = require('express');
const cors = require('cors');

const logRequest = require('./middlewares/logger');
const validateTodo = require('./middlewares/validator');
const errorHandler = require('./middlewares/errorHandler');

const connectDB = require('./database/db.js');

const Todo = require("./models/todo.models.js");

const app = express();

app.use(express.json()); // Parse JSON bodies

app.use(cors());

connectDB();

app.use(logRequest);

// PATCH Update – Partial
app.patch('/todos/:id', validateTodo, async (req, res, next) => {
  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!todo) {
      const err = new Error('Todo not found');
      err.status = 404;
      throw err;
    }

    res.status(200).json(todo);
  } catch (err) {
    next(err);
  }
});

// DELETE Remove
app.delete('/todos/:id', async (req, res, next) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);

    if (!todo) {
      const err = new Error('Todo not found');
      err.status = 404;
      throw err;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// GET
app.get('/todos', async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === 'true';
    }

    const todos = await Todo.find(filter);

    res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
});

// GET Active
app.get('/todos/active', async (req, res, next) => {
  try {
    const todos = await Todo.find({
      completed: false,
    });

    res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
});

// GET Completed
app.get('/todos/completed', async (req, res, next) => {
  try {
    const todos = await Todo.find({ completed: true });
    res.status(200).json(todos);
  } catch (error) {
    next(error);
  }
});

// GET Single - Read by ID
app.get('/todos/:id', async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      const err = new Error('Todo not found');
      err.status = 404;
      throw err;
    }

    res.json(todo);
  } catch (err) {
    next(err);
  }
});

// POST New (With Valdiation) - Create
app.post('/todos', validateTodo, async (req, res, next) => {
  try {
    const { task, completed } = req.body;

    const todo = await Todo.create({
      task,
      completed
    });

    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
