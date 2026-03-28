let ioRef;

export function setIo(io) {
  ioRef = io;
}

export function emitRealtime(event, payload) {
  if (ioRef) ioRef.emit(event, payload);
}
