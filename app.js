const express = require('express');
const Joi = require('joi');

const createTodoSchema = Joi.object({
  task: Joi.string().min(3).required(),
  completed: Joi.boolean(),
});

const updateTodoSchema = Joi.object({
  task: Joi.string().min(3),
  completed: Joi.boolean(),
}).min(1);

const app = express();
app.use(express.json()); // Parse JSON bodies

app.use((req, res, next) => {
  console.log(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`
  );
  next();
});

let todos = [
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Build CRUD API', completed: false },
];

// GET All – Read
app.get('/todos', (req, res) => {
  res.status(200).json(todos); // Send array as JSON
});

// PATCH Update – Partial
app.patch('/todos/:id', (req, res, next) => {
  try {
    const { error } = updateTodoSchema.validate(req.body);

    if (error) {
      const err = new Error(error.details[0].message);
      err.status = 400;
      throw err;
    }

    const todo = todos.find(
      (t) => t.id === parseInt(req.params.id)
    );

    if (!todo) {
      const err = new Error('Todo not found');
      err.status = 404;
      throw err;
    }

    Object.assign(todo, req.body);

    res.status(200).json(todo);
  } catch (err) {
    next(err);
  }
});

// DELETE Remove
app.delete('/todos/:id', (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;

    todos = todos.filter((t) => t.id !== id);

    if (todos.length === initialLength) {
      const err = new Error('Todo not found');
      err.status = 404;
      throw err;
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// GET Completed - Custom Read
app.get('/todos/completed', (req, res) => {
  const completed = todos.filter((t) => t.completed);
  res.json(completed); // Custom Read!
});

// GET Active
app.get('/todos/active', (req, res) => {
  const active = todos.filter((t) => !t.completed);
  res.json(active);
});

// GET Single - Read by ID
app.get('/todos/:id', (req, res, next) => {
  try {
    const todo = todos.find(
      (t) => t.id === parseInt(req.params.id)
    );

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
app.post('/todos', (req, res, next) => {
  try {
    const { error } = createTodoSchema.validate(req.body);

    if (error) {
      const err = new Error(error.details[0].message);
      err.status = 400;
      throw err;
    }

    const newTodo = {
      id: todos.length + 1,
      task: req.body.task,
      completed: false,
    };

    todos.push(newTodo);

    res.status(201).json(newTodo);
  } catch (err) {
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.status || 500).json({
    error: err.message || 'Server error!',
  });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
