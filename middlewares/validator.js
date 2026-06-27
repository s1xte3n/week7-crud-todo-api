const Joi = require('joi');

const createSchema = Joi.object({
  task: Joi.string().min(3).max(100).required(),
  completed: Joi.boolean().default(false),
});

const updateSchema = Joi.object({
  task: Joi.string().min(3).max(100),
  completed: Joi.boolean(),
}).min(1);

const validateTodo = (req, res, next) => {
  const schema = req.method === 'POST' ? createSchema : updateSchema;

  const { error } = schema.validate(req.body);

  if (error) {
    return res.status(400).json({
      error: error.details[0].message,
    });
  }

  next();
};

module.exports = validateTodo;
