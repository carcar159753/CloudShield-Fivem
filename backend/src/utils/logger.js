export function logInfo(scope, message, data = {}) {
  console.log(JSON.stringify({ level: 'info', scope, message, data, at: new Date().toISOString() }));
}

export function logWarn(scope, message, data = {}) {
  console.warn(JSON.stringify({ level: 'warn', scope, message, data, at: new Date().toISOString() }));
}

export function logError(scope, message, data = {}) {
  console.error(JSON.stringify({ level: 'error', scope, message, data, at: new Date().toISOString() }));
}
