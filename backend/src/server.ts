import app, { appPort } from "./app";

export function startServer(port = appPort) {
  return app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}

export default app;
