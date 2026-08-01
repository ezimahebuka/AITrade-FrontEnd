type Client = {
  id: number;
  write: (chunk: string) => void;
};

const clients: Client[] = [];
let nextId = 1;

export function registerClient(write: (chunk: string) => void) {
  const id = nextId++;
  clients.push({ id, write });
  return id;
}

export function unregisterClient(id: number) {
  const idx = clients.findIndex((c) => c.id === id);
  if (idx !== -1) clients.splice(idx, 1);
}

export function broadcastEvent(eventName: string, data: unknown) {
  const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  clients.forEach((c) => {
    try {
      c.write(payload);
    } catch (e) {
      // ignore write errors
    }
  });
}

export function clientCount() {
  return clients.length;
}

export default null;
