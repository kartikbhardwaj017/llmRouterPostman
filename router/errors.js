export class UnknownModelError extends Error {
  constructor(modelName) {
    super(`Model '${modelName}' is not present in the config`);
    this.name = 'UnknownModelError';
    this.modelName = modelName;
  }
}

export class InvalidRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InvalidRequestError';
  }
}

export class ModelCallError extends Error {
  constructor(modelName, reason) {
    super(`Model '${modelName}' failed: ${reason}`);
    this.name = 'ModelCallError';
    this.modelName = modelName;
  }
}

export class AllModelsFailedError extends Error {
  constructor(errors) {
    super(`All models failed: ${errors.map((error) => error.message).join('; ')}`);
    this.name = 'AllModelsFailedError';
    this.errors = errors;
  }
}
