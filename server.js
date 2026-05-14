const { createServer } = require("http");
const { parse } = require("url");
const path = require("path");
const { ApiRouter } = require("./backend/src/http/ApiRouter");
const { createContainer } = require("./backend/src/container");
const { sendJson, sendStatic } = require("./backend/src/http/responses");

const port = Number(process.env.PORT || 3000);
const publicDir = __dirname;
const container = createContainer();
const apiRouter = new ApiRouter(container);

const server = createServer(async (req, res) => {
  try {
    const { pathname } = parse(req.url, true);

    if (pathname.startsWith("/api")) {
      await apiRouter.handle(req, res);
      return;
    }

    await sendStatic(req, res, publicDir, pathname === "/" ? "/index.html" : pathname);
  } catch (error) {
    console.error(error);
    sendJson(res, 500, { error: "Unexpected server error" });
  }
});

server.listen(port, () => {
  console.log(`BookHub prototype running at http://localhost:${port}`);
  console.log(`Database file: ${path.relative(process.cwd(), container.database.filePath)}`);
});
