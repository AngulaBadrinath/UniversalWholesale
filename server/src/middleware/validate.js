import { AppError } from "../utils/AppError.js";

export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
        path: issue.path,
        received: issue.data,
        expected: issue.expected,
      }));
      return next(new AppError("Validation failed", 400, details));
    }
    req[source] = result.data;
    next();
  };
}

export function validateParams(schema) {
  return validate(schema, "params");
}

export function validateQuery(schema) {
  return validate(schema, "query");
}
