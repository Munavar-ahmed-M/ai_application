export function initializeSSE(res) {
  const controller = new AbortController();

  res.set({
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });

  res.on("close", () => {
    if (!res.writableFinished) {
      controller.abort();
    }
  });

  res.flushHeaders();

  function send(event, data) {
    if (controller.signal.aborted || res.writableEnded || res.destroyed) {
      return;
    }

    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  return {
    send,
    signal: controller.signal,
  };
}
