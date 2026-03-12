import * as Joi from 'joi';

export const AppConfig = () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
});

export const AppConfigSchema = Joi.object({
  PORT: Joi.number().default(3000),
});
